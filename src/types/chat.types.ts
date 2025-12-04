// src/types/chat.types.ts

export interface Message {
  id: string;
  userId: string;
  username: string;
  message: string;
  timestamp: string;
  room: string;
}

export interface User {
  id: string;
  username: string;
}

export interface ChatRoom {
  id: string;
  name: string;
  description: string;
}

export interface TypingUser {
  userId: string;
  username: string;
}