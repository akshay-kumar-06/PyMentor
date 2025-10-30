import React from 'react';
import { ChatMessage, ChatMessageAuthor } from '../types';

// Simple Markdown-like parser for bold text and code blocks
const ParsedContent: React.FC<{ content: string }> = ({ content }) => {
  const parts = content.split(/(\`\`\`python\n[\s\S]*?\n\`\`\`|\`\`\`[\s\S]*?\`\`\`)/g);

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith('```python') || part.startsWith('```')) {
          const code = part.replace(/^(\`\`\`python\n|\`\`\`\n)/, '').replace(/\n\`\`\`$/, '');
          return (
            <div key={index} className="bg-gray-900 rounded-md my-4 relative group">
              <div className="bg-gray-950 text-gray-400 text-xs px-4 py-1 rounded-t-md">Python</div>
              <pre className="p-4 text-sm overflow-x-auto text-gray-200"><code className="font-mono">{code}</code></pre>
              <button
                  onClick={() => navigator.clipboard.writeText(code)}
                  className="absolute top-0 right-0 mt-1 mr-2 px-2 py-1 bg-gray-700 text-xs text-gray-300 rounded opacity-0 group-hover:opacity-100 transition-opacity"
              >
                  Copy
              </button>
            </div>
          );
        }
        
        const boldedParts = part.split(/(\*\*.*?\*\*)/g).map((textPart, i) => {
          if (textPart.startsWith('**') && textPart.endsWith('**')) {
            return <strong key={i}>{textPart.slice(2, -2)}</strong>;
          }
          return textPart;
        });

        return <p key={index} className="whitespace-pre-wrap leading-relaxed">{boldedParts}</p>;
      })}
    </>
  );
};


const UserIcon = () => (
    <div className="w-8 h-8 rounded-full bg-sky-500 flex items-center justify-center font-bold text-white flex-shrink-0">
        U
    </div>
);

const MentorIcon = () => (
    <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white flex-shrink-0">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
        </svg>
    </div>
);

const ChatMessageComponent: React.FC<{ message?: ChatMessage; isLoading?: boolean }> = ({ message, isLoading }) => {
  if (isLoading) {
    return (
      <div className="flex items-start gap-4">
        <MentorIcon />
        <div className="bg-gray-700/50 p-4 rounded-lg rounded-tl-none max-w-2xl">
            <div className="flex items-center space-x-2">
                <div className="h-2 w-2 bg-emerald-400 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
                <div className="h-2 w-2 bg-emerald-400 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
                <div className="h-2 w-2 bg-emerald-400 rounded-full animate-pulse"></div>
            </div>
        </div>
      </div>
    );
  }

  if (!message) return null;

  const isUser = message.author === ChatMessageAuthor.USER;
  const isSystem = message.author === ChatMessageAuthor.SYSTEM;

  if (isSystem) {
      return (
          <div className="text-center text-sm text-red-400 bg-red-900/30 p-2 rounded-md my-2">
              {message.content}
          </div>
      )
  }

  const wrapperClasses = `flex items-start gap-4 ${isUser ? 'justify-end' : ''}`;
  const bubbleClasses = `p-4 rounded-lg max-w-2xl ${isUser ? 'bg-sky-600/30 rounded-br-none' : 'bg-gray-700/50 rounded-tl-none'}`;
  
  return (
    <div className={wrapperClasses}>
      {!isUser && <MentorIcon />}
      <div className={bubbleClasses}>
        {message.filePreview && <img src={message.filePreview} alt="file preview" className="mb-2 rounded-lg max-h-48" />}
        <ParsedContent content={message.content} />
        {message.sources && message.sources.length > 0 && (
          <div className="mt-4 border-t border-gray-600 pt-3">
            <h4 className="text-xs font-semibold text-gray-400 mb-2">Sources:</h4>
            <div className="flex flex-wrap gap-2">
              {message.sources.map((source, index) => (
                <a 
                  key={index}
                  href={source.uri} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-xs bg-gray-600 hover:bg-sky-600 text-gray-200 px-2 py-1 rounded-full transition-colors truncate max-w-[200px]"
                  title={source.title}
                >
                  {source.title || new URL(source.uri).hostname}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
      {isUser && <UserIcon />}
    </div>
  );
};

export default ChatMessageComponent;