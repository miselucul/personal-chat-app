// src/components/UsernameModal.tsx

import { useState } from 'react';

interface UsernameModalProps {
  onSubmit: (username: string) => void;
}

export const UsernameModal = ({ onSubmit }: UsernameModalProps) => {
  const [username, setUsername] = useState('');

  const handleSubmit = () => {
    if (username.trim()) {
      onSubmit(username.trim());
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <div className="text-6xl mb-4">💬</div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Chat App</h1>
          <p className="text-gray-600">Masukkan username untuk mulai chat</p>
        </div>
        <div>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
            placeholder="Username kamu..."
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none mb-4"
            maxLength={20}
            autoFocus
          />
          <button
            onClick={handleSubmit}
            className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            disabled={!username.trim()}
          >
            Mulai Chat
          </button>
        </div>
      </div>
    </div>
  );
};