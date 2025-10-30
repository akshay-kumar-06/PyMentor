import React, { useState, useCallback, useEffect } from 'react';
import { ChatMessage, ChatMessageAuthor, AppMode, Session } from './types';
import { STARTER_PROMPTS } from './constants';
import { generateMentorResponse, generateSearchResponse } from './services/geminiService';
import { fileToGenerativePart } from './utils/fileUtils';
import ChatInterface from './components/ChatInterface';
import Header from './components/Header';
import StarterPrompts from './components/StarterPrompts';
import ModeToggle from './components/ModeToggle';

const createNewSession = (): Session => ({
  id: crypto.randomUUID(),
  title: 'New Chat',
  messages: [
    {
      author: ChatMessageAuthor.MENTOR,
      content: "Hello! I'm PyMentor. To get started, tell me your skill level (Beginner/Intermediate/Advanced) and your primary goal (Learning/Interview Prep/Project Review). Or, just ask me a Python question!"
    }
  ]
});

const App: React.FC = () => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<AppMode>(AppMode.MENTOR);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    try {
      const storedSessions = localStorage.getItem('pymentor_sessions');
      const storedSessionId = localStorage.getItem('pymentor_currentSessionId');
      if (storedSessions && storedSessionId) {
        setSessions(JSON.parse(storedSessions));
        setCurrentSessionId(storedSessionId);
      } else {
        const newSession = createNewSession();
        setSessions([newSession]);
        setCurrentSessionId(newSession.id);
      }
    } catch (e) {
        console.error("Failed to load sessions from local storage:", e);
        const newSession = createNewSession();
        setSessions([newSession]);
        setCurrentSessionId(newSession.id);
    }
  }, []);

  useEffect(() => {
    if (sessions.length > 0 && currentSessionId) {
      localStorage.setItem('pymentor_sessions', JSON.stringify(sessions));
      localStorage.setItem('pymentor_currentSessionId', currentSessionId);
    }
  }, [sessions, currentSessionId]);
  
  const currentSession = sessions.find(s => s.id === currentSessionId);

  const handleNewChat = () => {
    const newSession = createNewSession();
    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
    if (!isSidebarOpen) setIsSidebarOpen(true);
  };

  const handleSelectSession = (id: string) => {
    setCurrentSessionId(id);
  }

  const handleSendMessage = useCallback(async (text: string, file?: File) => {
    if ((!text && !file) || !currentSessionId) return;

    setIsLoading(true);
    setError(null);
    
    const historyForAPI = sessions.find(s => s.id === currentSessionId)?.messages || [];
    
    const filePart = file ? await fileToGenerativePart(file) : undefined;

    const userMessage: ChatMessage = {
      author: ChatMessageAuthor.USER,
      content: text,
      filePreview: file ? URL.createObjectURL(file) : undefined,
      fileData: filePart ? { data: filePart.inlineData.data, mimeType: filePart.inlineData.mimeType } : undefined,
    };

    // Update state with the user's message and a new title if it's the first message.
    setSessions(prevSessions =>
      prevSessions.map(session => {
        if (session.id !== currentSessionId) {
          return session;
        }
        const isFirstUserMessage = session.messages.filter(m => m.author === ChatMessageAuthor.USER).length === 0;
        const newTitle = isFirstUserMessage && text.trim()
          ? text.substring(0, 40) + (text.length > 40 ? '...' : '')
          : session.title;
        
        return {
          ...session,
          title: newTitle,
          messages: [...session.messages, userMessage],
        };
      })
    );

    try {
        let response;
        if (mode === AppMode.MENTOR) {
            // Pass the clean history and the current file part to the API.
            response = await generateMentorResponse(text, historyForAPI, filePart);
        } else {
            response = await generateSearchResponse(text);
        }

        const mentorMessage: ChatMessage = {
            author: ChatMessageAuthor.MENTOR,
            content: response.text,
            sources: response.sources,
        };
        
        // Add the mentor's response to the state.
        setSessions(prevSessions => prevSessions.map(s => 
            s.id === currentSessionId 
            ? { ...s, messages: [...s.messages, mentorMessage] } 
            : s
        ));
    } catch (err) {
        const errorMessage = `An error occurred: ${err instanceof Error ? err.message : JSON.stringify(err)}`;
        setError(errorMessage);
        const systemMessage: ChatMessage = {
            author: ChatMessageAuthor.SYSTEM,
            content: errorMessage,
        };
        // Add an error message to the state if the API call fails.
        setSessions(prevSessions => prevSessions.map(s => 
            s.id === currentSessionId 
            ? { ...s, messages: [...s.messages, systemMessage] } 
            : s
        ));
    } finally {
        setIsLoading(false);
    }
  }, [sessions, mode, currentSessionId]);

  const handleStarterPrompt = (prompt: string) => {
    const inputElement = document.getElementById('chat-input') as HTMLTextAreaElement;
    if (inputElement) {
        inputElement.value = prompt;
        inputElement.focus();
    }
  };

  return (
    <div className="flex h-screen bg-gray-900 text-gray-100 font-sans">
      <aside className={`bg-gray-950 flex-col flex-shrink-0 transition-all duration-300 ease-in-out hidden md:flex ${isSidebarOpen ? 'w-64' : 'w-0'}`}>
        <div className="p-6 overflow-hidden flex flex-col h-full">
            <div className="flex items-start justify-between">
                <Header />
                 <button onClick={() => setIsSidebarOpen(false)} className="text-gray-500 hover:text-white transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                    </svg>
                 </button>
            </div>
            <button onClick={handleNewChat} className="w-full mb-6 bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                New Chat
            </button>
            <ModeToggle mode={mode} onModeChange={setMode} />
            <h2 className="text-lg font-semibold text-gray-300 mb-3 mt-4">History</h2>
            <div className="flex-grow overflow-y-auto -mr-6 pr-4 space-y-1">
                {sessions.map(session => (
                    <button key={session.id} onClick={() => handleSelectSession(session.id)}
                        className={`w-full text-left text-sm p-2 rounded-md truncate transition-colors ${currentSessionId === session.id ? 'bg-emerald-900/50 text-white' : 'text-gray-400 hover:bg-gray-800'}`}
                    >
                        {session.title}
                    </button>
                ))}
            </div>
            <StarterPrompts prompts={STARTER_PROMPTS} onPromptClick={handleStarterPrompt} />
        </div>
      </aside>
      <main className="flex-1 flex flex-col h-screen relative">
        {!isSidebarOpen && (
            <button onClick={() => setIsSidebarOpen(true)} className="fixed top-4 left-4 z-20 p-2 bg-gray-800/80 backdrop-blur-sm rounded-full text-gray-300 hover:text-white hover:bg-gray-700 transition-all hidden md:block" aria-label="Open sidebar">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
            </button>
        )}
        <ChatInterface 
          messages={currentSession?.messages || []} 
          isLoading={isLoading} 
          onSendMessage={handleSendMessage} 
        />
      </main>
    </div>
  );
};

export default App;