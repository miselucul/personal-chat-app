// App.tsx - GANTI DENGAN INI SAJA
import { useState, useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

// App.tsx - UPDATE BARIS INI SAJA (baris ke-4)
const SOCKET_URL = import.meta.env.PROD 
  ? window.location.origin // Untuk production
  : 'http://localhost:3001'; // Untuk development
  
interface Message {
  id: string;
  userId: string;
  username: string;
  message: string;
  timestamp: string;
  room: string;
}

interface User {
  id: string;
  username: string;
}

function App() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [username, setUsername] = useState('');
  const [isUsernameSet, setIsUsernameSet] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const newSocket = io(SOCKET_URL);

    newSocket.on('connect', () => {
      console.log('✅ Connected');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('❌ Disconnected');
      setIsConnected(false);
    });

    newSocket.on('room_data', (data: { 
      roomId: string; 
      roomName: string; 
      messages: Message[]; 
      users: User[] 
    }) => {
      setMessages(data.messages);
      setUsers(data.users);
    });

    newSocket.on('new_message', (message: Message) => {
      console.log('📩 New message:', message);
      setMessages(prev => [...prev, message]);
    });

    newSocket.on('room_users', (userList: User[]) => {
      setUsers(userList);
    });

    newSocket.on('user_typing', ({ username }: { username: string }) => {
      setTypingUsers(prev => !prev.includes(username) ? [...prev, username] : prev);
    });

    newSocket.on('user_stop_typing', ({ userId }: { userId: string }) => {
      setTypingUsers(prev => {
        const user = users.find(u => u.id === userId);
        return user ? prev.filter(u => u !== user.username) : prev;
      });
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }, [messages]);

  const handleSetUsername = () => {
    if (username.trim() && socket) {
      socket.emit('set_username', username.trim());
      setIsUsernameSet(true);
    }
  };

  const handleSendMessage = () => {
    if (messageInput.trim() && socket) {
      socket.emit('send_message', { message: messageInput.trim() });
      setMessageInput('');
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        socket.emit('stop_typing');
      }
    }
  };

  const handleTyping = () => {
    if (socket && messageInput.length > 0) {
      socket.emit('typing');
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('stop_typing');
      }, 1000);
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!isUsernameSet) {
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
              onKeyPress={(e) => e.key === 'Enter' && handleSetUsername()}
              placeholder="Username kamu..."
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none mb-4"
              maxLength={20}
              autoFocus
            />
            <button
              onClick={handleSetUsername}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              disabled={!username.trim()}
            >
              Mulai Chat
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <h1 className="text-xl font-bold text-gray-800 flex items-center">
            <span className="mr-2">💬</span> Chat App
          </h1>
          <div className="flex items-center mt-2">
            <div className={`w-2 h-2 rounded-full mr-2 ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
            <span className="text-sm text-gray-600">
              {isConnected ? 'Connected' : 'Connecting...'}
            </span>
          </div>
          <div className="mt-3 p-3 bg-blue-50 rounded-lg">
            <div className="font-semibold text-blue-700">General Chat</div>
            <div className="text-xs text-blue-600 mt-1">Obrolan umum untuk semua</div>
          </div>
        </div>

        <div className="flex-1 p-4">
          <h2 className="text-sm font-semibold text-gray-500 uppercase mb-3">
            Online ({users.length})
          </h2>
          <div className="space-y-2">
            {users.map((user) => (
              <div key={user.id} className="flex items-center p-2 hover:bg-gray-50 rounded">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse" />
                <span className="text-sm text-gray-700">{user.username}</span>
                {socket?.id === user.id && (
                  <span className="ml-auto text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                    You
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
              {username.charAt(0).toUpperCase()}
            </div>
            <div className="ml-3">
              <div className="font-semibold text-gray-800">{username}</div>
              <div className="text-xs text-green-600 flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></div>
                Online
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        <div className="bg-white border-b border-gray-200 p-4">
          <h2 className="text-xl font-bold text-gray-800">#General Chat</h2>
          <p className="text-sm text-gray-500">
            {users.length} {users.length === 1 ? 'member' : 'members'} online
            {typingUsers.length > 0 && ` • ${typingUsers[0]} is typing...`}
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
          {messages.map((msg) => {
            const isOwnMessage = msg.userId === socket?.id;
            return (
              <div key={msg.id} className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-md ${isOwnMessage ? 'order-2' : 'order-1'}`}>
                  {!isOwnMessage && (
                    <div className="flex items-center mb-1">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm font-bold text-blue-600 mr-2">
                        {msg.username.charAt(0).toUpperCase()}
                      </div>
                      <div className="text-sm font-semibold text-gray-700">{msg.username}</div>
                    </div>
                  )}
                  <div
                    className={`px-4 py-3 rounded-2xl ${
                      isOwnMessage
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none'
                    } shadow-sm`}
                  >
                    <p className="break-words">{msg.message}</p>
                  </div>
                  <div className={`text-xs text-gray-400 mt-1 ${isOwnMessage ? 'text-right' : 'text-left'}`}>
                    {formatTime(msg.timestamp)}
                  </div>
                </div>
              </div>
            );
          })}
          
          {typingUsers.length > 0 && (
            <div className="flex items-center text-sm text-gray-500 ml-2 mt-2 animate-pulse">
              <div className="flex space-x-1 mr-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
              <span className="italic">
                {typingUsers.length === 1 
                  ? `${typingUsers[0]} is typing...`
                  : `${typingUsers.length} people are typing...`
                }
              </span>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        <div className="bg-white border-t border-gray-200 p-4 shadow-sm">
          <div className="flex items-center space-x-3">
            <input
              type="text"
              value={messageInput}
              onChange={(e) => {
                setMessageInput(e.target.value);
                if (e.target.value.length > 0) {
                  handleTyping();
                } else {
                  if (typingTimeoutRef.current) {
                    clearTimeout(typingTimeoutRef.current);
                    socket?.emit('stop_typing');
                  }
                }
              }}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Type a message..."
              className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-full focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
              autoComplete="off"
              autoFocus
            />
            <button
              onClick={handleSendMessage}
              disabled={!messageInput.trim()}
              className="bg-blue-600 text-white px-6 py-3 rounded-full font-semibold hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center space-x-2 shadow-md hover:shadow-lg min-w-[80px] justify-center"
            >
              <span>Send</span>
              <span>📤</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;