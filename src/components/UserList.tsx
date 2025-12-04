// src/components/UserList.tsx

import type { User } from '../types/chat.types';

interface UserListProps {
  users: User[];
  currentUserId?: string;
}

export const UserList = ({ users, currentUserId }: UserListProps) => {
  return (
    <div>
      <h2 className="text-sm font-semibold text-gray-500 uppercase mb-3">
        Online ({users.length})
      </h2>
      <div className="space-y-2">
        {users.map((user) => (
          <div key={user.id} className="flex items-center p-2">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse" />
            <span className="text-sm text-gray-700">{user.username}</span>
            {user.id === currentUserId && (
              <span className="ml-auto text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded">
                You
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};