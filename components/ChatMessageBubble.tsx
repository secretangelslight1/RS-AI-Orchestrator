import React from 'react';
import { ChatMessage, Sender } from '../types';

interface Props {
  message: ChatMessage;
}

const ChatMessageBubble: React.FC<Props> = ({ message }) => {
  const isUser = message.sender === Sender.USER;
  const isSystem = message.sender === Sender.SYSTEM;

  if (isSystem) {
    return (
      <div className="flex justify-center my-6 animate-fade-in-up">
        <div className="bg-slate-800 text-slate-200 text-xs font-mono py-2 px-4 rounded-md shadow-lg border border-slate-700 flex items-center gap-3 max-w-lg w-full">
           <div className="flex gap-1.5">
             <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
             <div className="w-2.5 h-2.5 rounded-full bg-yellow-500"></div>
             <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
           </div>
           <div className="flex-1 flex justify-between items-center">
             <span className="opacity-90">$ {message.text}</span>
             <span className="text-[10px] text-slate-500 bg-slate-900 px-1.5 py-0.5 rounded">{message.toolName}</span>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}>
      <div className={`flex max-w-[90%] md:max-w-[75%] ${isUser ? 'flex-row-reverse' : 'flex-row'} gap-3`}>
        
        {/* Avatar */}
        <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold shadow-sm ${
          isUser ? 'bg-indigo-600 text-white' : 'bg-white border border-gray-200 text-blue-600'
        }`}>
          {isUser ? 'YOU' : 'AI'}
        </div>

        <div
          className={`flex flex-col px-5 py-4 shadow-sm text-sm md:text-base leading-relaxed ${
            isUser
              ? 'bg-indigo-600 text-white rounded-2xl rounded-tr-none'
              : 'bg-white text-gray-800 border border-gray-100 rounded-2xl rounded-tl-none'
          }`}
        >
          {/* Render markdown-like text nicely */}
          <div className="whitespace-pre-wrap">{message.text}</div>
          
          <div className={`text-[10px] mt-2 ${isUser ? 'text-indigo-200' : 'text-gray-400'}`}>
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatMessageBubble;