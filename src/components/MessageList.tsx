// src/components/MessageList.tsx

import { useEffect, useRef } from 'react';
import type { Message } from '../types/chat.types';

interface MessageListProps {
  messages: Message[];
  currentUserId?: string;
  typingUsers: string[];
}

export const MessageList = ({ messages, currentUserId, typingUsers }: MessageListProps) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('id-ID', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
      {messages.map((msg) => {
        const isOwnMessage = msg.userId === currentUserId;
        const isSystem = msg.userId === 'system';

        if (isSystem) {
          return (
            <div key={msg.id} className="flex justify-center">
              <div className="bg-gray-200 text-gray-600 px-4 py-2 rounded-full text-sm">
                {msg.message}
              </div>
            </div>
          );
        }

        return (
          <div 
            key={msg.id} 
            className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-md ${isOwnMessage ? 'order-2' : 'order-1'}`}>
              {!isOwnMessage && (
                <div className="flex items-center mb-1">
                  <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center text-xs font-bold text-gray-600 mr-2">
                    {msg.username.charAt(0).toUpperCase()}
                  </div>
                  <div className="text-xs font-semibold text-gray-600">
                    {msg.username}
                  </div>
                </div>
              )}
              <div
                className={`px-4 py-2.5 rounded-2xl shadow-sm ${
                  isOwnMessage
                    ? 'bg-indigo-600 text-white rounded-br-sm'
                    : 'bg-white text-gray-800 border border-gray-200 rounded-bl-sm'
                }`}
              >
                <p className="break-words">{msg.message}</p>
              </div>
              <div 
                className={`text-xs text-gray-400 mt-1 ${
                  isOwnMessage ? 'text-right' : 'text-left'
                }`}
              >
                {formatTime(msg.timestamp)}
              </div>
            </div>
          </div>
        );
      })}

      {/* Typing Indicator */}
      {typingUsers.length > 0 && (
        <div className="flex items-center text-sm text-gray-500 ml-2">
          <div className="flex space-x-1 mr-2">
            <div 
              className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" 
              style={{ animationDelay: '0ms' }} 
            />
            <div 
              className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" 
              style={{ animationDelay: '150ms' }} 
            />
            <div 
              className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" 
              style={{ animationDelay: '300ms' }} 
            />
          </div>
          <span className="italic">{typingUsers[0]} sedang mengetik...</span>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  );
};