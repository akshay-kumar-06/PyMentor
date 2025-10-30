
import React, { useState, useRef, KeyboardEvent, ChangeEvent } from 'react';

interface ChatInputProps {
  onSendMessage: (text: string, file?: File) => void;
  isLoading: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading }) => {
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSend = () => {
    if ((text.trim() || file) && !isLoading) {
      onSendMessage(text, file || undefined);
      setText('');
      setFile(null);
      if(fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };
  
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };
  
  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="bg-gray-800 p-2 rounded-xl flex items-end gap-2">
      <button 
        onClick={handleAttachClick}
        className="p-2 text-gray-400 hover:text-emerald-400 hover:bg-gray-700 rounded-full transition-colors disabled:opacity-50"
        disabled={isLoading}
        aria-label="Attach file"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
        </svg>
      </button>
      <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />

      <div className="flex-1 flex flex-col">
        {file && (
            <div className="text-xs bg-gray-700 text-gray-300 px-3 py-1 rounded-t-lg flex justify-between items-center">
                <span>{file.name}</span>
                <button onClick={() => setFile(null)} className="text-gray-500 hover:text-white">&times;</button>
            </div>
        )}
        <textarea
            id="chat-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask PyMentor anything..."
            className="w-full bg-gray-800 text-gray-200 placeholder-gray-500 resize-none outline-none p-3 max-h-40"
            rows={1}
            disabled={isLoading}
            style={{ borderBottomLeftRadius: file ? 0 : '0.5rem', borderBottomRightRadius: file ? 0 : '0.5rem' }}
        />
      </div>

      <button
        onClick={handleSend}
        disabled={isLoading || (!text.trim() && !file)}
        className="bg-emerald-500 text-white p-2 rounded-full disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-emerald-600 transition-colors"
        aria-label="Send message"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
        </svg>
      </button>
    </div>
  );
};

export default ChatInput;
