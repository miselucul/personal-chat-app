// src/hooks/useSocket.ts
import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import type { Message, User, ChatRoom, TypingUser } from '../types/chat.types';

const SOCKET_URL = 'http://localhost:3001';

export const useSocket = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [currentRoom, setCurrentRoom] = useState<string>('general');
  const [currentRoomName, setCurrentRoomName] = useState<string>('General Chat');
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const newSocket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
    });

    newSocket.on('connect', () => {
      console.log('Connected to server');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from server');
      setIsConnected(false);
    });

    // Receive room list
    newSocket.on('room_list', (roomList: ChatRoom[]) => {
      setRooms(roomList);
    });

    // Receive messages
    newSocket.on('receive_message', (message: Message) => {
      setMessages((prev) => [...prev, message]);
    });

    // Update room users
    newSocket.on('room_users', (userList: User[]) => {
      setUsers(userList);
    });

    // User joined
    newSocket.on('user_joined', ({ username }) => {
      console.log(`${username} joined the room`);
    });

    // User left
    newSocket.on('user_left', ({ username }) => {
      console.log(`${username} left the room`);
    });

    // Room joined confirmation
    newSocket.on('room_joined', ({ roomId, roomName }) => {
      setCurrentRoom(roomId);
      setCurrentRoomName(roomName);
      setMessages([]); // Clear messages when switching rooms
    });

    // Typing indicators
    newSocket.on('user_typing', ({ userId, username }: TypingUser) => {
      setTypingUsers((prev) => {
        if (!prev.find((u) => u.userId === userId)) {
          return [...prev, { userId, username }];
        }
        return prev;
      });
    });

    newSocket.on('user_stop_typing', ({ userId }: { userId: string }) => {
      setTypingUsers((prev) => prev.filter((u) => u.userId !== userId));
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  const setUsername = (username: string) => {
    if (socket) {
      socket.emit('set_username', username);
    }
  };

  const joinRoom = (roomId: string) => {
    if (socket) {
      socket.emit('join_room', roomId);
    }
  };

  const sendMessage = (message: string) => {
    if (socket && message.trim()) {
      socket.emit('send_message', { message: message.trim() });
    }
  };

  const startTyping = () => {
    if (socket) {
      socket.emit('typing');
    }
  };

  const stopTyping = () => {
    if (socket) {
      socket.emit('stop_typing');
    }
  };

  return {
    socket,
    messages,
    users,
    rooms,
    currentRoom,
    currentRoomName,
    typingUsers,
    isConnected,
    setUsername,
    joinRoom,
    sendMessage,
    startTyping,
    stopTyping,
  };
};