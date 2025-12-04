// src/components/ChatRoom.tsx

import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import type { Message } from '../types/chat.types';

interface ChatRoomProps {
  roomName: string;
  messages: Message[];
  onlineCount: number;
  currentUserId?: string;
  typingUsers: string[];
  onSendMessage: (message: string) => void;
  onTyping: () => void;
  onStopTyping: () => void;
}

export const ChatRoom = ({
  roomName,
  messages,
  onlineCount,
  currentUserId,
  typingUsers,
  onSendMessage,
  onTyping,
  onStopTyping,
}: ChatRoomProps) => {
  return (
    <div className="flex-1 flex flex-col">
      {/* Chat Header */}
      <div className="bg-white border-b border-gray-200 p-4 shadow-sm">
        <h2 className="text-xl font-bold text-gray-800">#{roomName}</h2>
        <p className="text-sm text-gray-500">{onlineCount} members online</p>
      </div>

      {/* Messages */}
      <MessageList
        messages={messages}
        currentUserId={currentUserId}
        typingUsers={typingUsers}
      />

      {/* Message Input */}
      <MessageInput
        onSendMessage={onSendMessage}
        onTyping={onTyping}
        onStopTyping={onStopTyping}
      />
    </div>
  );
};