
import React from 'react';
import { Message, Role } from '../types';

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === Role.USER;

  return (
    <div className={`flex items-start space-x-3 mb-6 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
        isUser ? 'bg-amber-100' : 'bg-emerald-100'
      }`}>
        <span className={`font-bold text-xs ${isUser ? 'text-amber-700' : 'text-emerald-700'}`}>
          {isUser ? 'Me' : 'S'}
        </span>
      </div>
      <div className={`max-w-[85%] rounded-2xl px-5 py-3 shadow-sm ${
        isUser 
          ? 'bg-amber-50 text-amber-900 rounded-tr-none' 
          : 'bg-white border border-emerald-50 text-gray-800 rounded-tl-none'
      }`}>
        {message.image && (
          <div className="mb-3 overflow-hidden rounded-lg">
            <img src={message.image} alt="Uploaded problem" className="max-w-full h-auto max-h-64 object-contain" />
          </div>
        )}
        <div className="prose prose-sm prose-emerald leading-relaxed whitespace-pre-wrap">
          {message.text}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
