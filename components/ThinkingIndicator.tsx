
import React from 'react';

const ThinkingIndicator: React.FC = () => {
  return (
    <div className="flex items-start space-x-3 mb-6">
      <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 animate-pulse">
        <span className="text-emerald-700 font-bold text-xs">S</span>
      </div>
      <div className="bg-white border border-emerald-100 rounded-2xl px-5 py-3 shadow-sm flex items-center space-x-2">
        <div className="flex space-x-1">
          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce"></div>
        </div>
        <span className="text-xs text-emerald-600 font-medium italic">Sage is contemplating the beauty of this problem...</span>
      </div>
    </div>
  );
};

export default ThinkingIndicator;
