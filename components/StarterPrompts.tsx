import React from 'react';

interface StarterPromptsProps {
  prompts: string[];
  onPromptClick: (prompt: string) => void;
}

const StarterPrompts: React.FC<StarterPromptsProps> = ({ prompts, onPromptClick }) => {
  // Duplicate prompts to create a seamless looping effect for the marquee
  const allPrompts = [...prompts, ...prompts];

  return (
    <div className="mt-auto group">
      <h2 className="text-lg font-semibold text-gray-300 mb-3">Starter Prompts</h2>
      <div className="relative w-full overflow-hidden">
        <div className="flex animate-[marquee_40s_linear_infinite] group-hover:[animation-play-state:paused]">
          {allPrompts.map((prompt, index) => (
            <button
              key={index}
              onClick={() => onPromptClick(prompt)}
              className="flex-shrink-0 text-left text-sm text-gray-400 hover:text-emerald-400 bg-gray-800/50 hover:bg-gray-800 p-3 rounded-lg transition-colors duration-200 mx-2 whitespace-nowrap"
            >
              {prompt}
            </button>
          ))}
        </div>
        <div className="absolute top-0 left-0 w-8 h-full bg-gradient-to-r from-gray-950 to-transparent pointer-events-none"></div>
        <div className="absolute top-0 right-0 w-8 h-full bg-gradient-to-l from-gray-950 to-transparent pointer-events-none"></div>
      </div>
    </div>
  );
};

export default StarterPrompts;