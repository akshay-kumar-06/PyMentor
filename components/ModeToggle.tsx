
import React from 'react';
import { AppMode } from '../types';

interface ModeToggleProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
}

const ModeToggle: React.FC<ModeToggleProps> = ({ mode, onModeChange }) => {
  const isMentorMode = mode === AppMode.MENTOR;

  return (
    <div className="mb-6">
      <h2 className="text-lg font-semibold text-gray-300 mb-3">Mode</h2>
      <div className="flex bg-gray-800 rounded-lg p-1">
        <button
          onClick={() => onModeChange(AppMode.MENTOR)}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors duration-300 ${isMentorMode ? 'bg-emerald-500 text-white' : 'text-gray-400 hover:bg-gray-700'}`}
        >
          <span className="font-bold">Mentor</span>
          <p className="text-xs opacity-80">Deep Analysis</p>
        </button>
        <button
          onClick={() => onModeChange(AppMode.SEARCH)}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors duration-300 ${!isMentorMode ? 'bg-sky-500 text-white' : 'text-gray-400 hover:bg-gray-700'}`}
        >
          <span className="font-bold">Search</span>
           <p className="text-xs opacity-80">Up-to-date Info</p>
        </button>
      </div>
      <p className="text-xs text-gray-500 mt-2">
        {isMentorMode 
            ? "Mentor mode uses a powerful model for complex code analysis and tutoring." 
            : "Search mode provides fast, up-to-date answers from the web."}
      </p>
    </div>
  );
};

export default ModeToggle;
