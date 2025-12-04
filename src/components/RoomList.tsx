// src/components/RoomList.tsx

import type { ChatRoom } from '../types/chat.types';

interface RoomListProps {
  rooms: ChatRoom[];
  currentRoom: string;
  onJoinRoom: (roomId: string) => void;
}

export const RoomList = ({ rooms, currentRoom, onJoinRoom }: RoomListProps) => {
  return (
    <div className="mb-6">
      <h2 className="text-sm font-semibold text-gray-500 uppercase mb-3">
        Chat Rooms
      </h2>
      <div className="space-y-2">
        {rooms.map((room) => (
          <button
            key={room.id}
            onClick={() => onJoinRoom(room.id)}
            className={`w-full text-left p-3 rounded-lg transition-colors ${
              currentRoom === room.id
                ? 'bg-indigo-100 text-indigo-700 border-2 border-indigo-300'
                : 'hover:bg-gray-100 text-gray-700 border-2 border-transparent'
            }`}
          >
            <div className="font-semibold">{room.name}</div>
            <div className="text-xs text-gray-500 mt-1">{room.description}</div>
          </button>
        ))}
      </div>
    </div>
  );
};