// server.js - SIMPAN INI SAJA (GANTI YANG LAMA)
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// CORS untuk production - TAMBAHKAN INI
const allowedOrigins = process.env.NODE_ENV === 'production' 
  ? ['https://your-app-name.onrender.com'] // GANTI dengan URL Render nanti
  : ['http://localhost:5173', 'http://localhost:3000'];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

app.use(express.json());

// Serve static files untuk production - TAMBAHKAN INI
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(join(__dirname, 'dist')));
  
  app.get('*', (req, res) => {
    res.sendFile(join(__dirname, 'dist', 'index.html'));
  });
}

const server = createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.NODE_ENV === 'production' 
      ? 'https://your-app-name.onrender.com' // GANTI dengan URL Render nanti
      : 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true
  },
  transports: ['websocket', 'polling'] // PENTING untuk production
});

// Data rooms - HAPUS tech dan random, SISAKAN GENERAL SAJA
const rooms = [
  { id: 'general', name: 'General Chat', description: 'Obrolan umum untuk semua' }
  // HAPUS yang lain
];

// Initialize message storage - HAPUS tech dan random
const roomMessages = {
  general: []
};

// Initialize user storage - HAPUS tech dan random
const roomUsers = {
  general: new Map()
};

io.on('connection', (socket) => {
  console.log('✅ User connected:', socket.id);
  
  // Kirim daftar room ke user
  socket.emit('room_list', rooms);

  // Set default values
  const defaultUsername = `User_${socket.id.substring(0, 5)}`;
  socket.username = defaultUsername;
  socket.currentRoom = 'general';
  
  // Join room general
  socket.join('general');
  
  // Add user to room general
  roomUsers.general.set(socket.id, { 
    id: socket.id, 
    username: defaultUsername 
  });
  
  // Update user list untuk room general
  updateRoomUsers('general');
  
  // Kirim initial room data
  socket.emit('room_data', { 
    roomId: 'general', 
    roomName: 'General Chat',
    messages: [...roomMessages.general],
    users: Array.from(roomUsers.general.values())
  });

  // Set username
  socket.on('set_username', (username) => {
    console.log(`👤 User ${socket.username} changed name to ${username}`);
    socket.username = username;
    
    // Update username
    if (roomUsers.general.has(socket.id)) {
      roomUsers.general.set(socket.id, { 
        id: socket.id, 
        username 
      });
      updateRoomUsers('general');
    }
  });

  // HAPUS join_room handler karena hanya 1 room
  // Tidak perlu handle join_room lagi

  // Send message
  socket.on('send_message', (data) => {
    if (!socket.currentRoom || !data.message?.trim()) {
      console.log('❌ Invalid message data');
      return;
    }
    
    console.log(`💬 ${socket.username} sending to ${socket.currentRoom}: ${data.message.trim()}`);
    
    const message = {
      id: `${Date.now()}_${socket.id}_${Math.random().toString(36).substr(2, 9)}`,
      userId: socket.id,
      username: socket.username,
      message: data.message.trim(),
      timestamp: new Date().toISOString(),
      room: socket.currentRoom
    };
    
    // Pastikan room messages array ada
    if (!roomMessages[socket.currentRoom]) {
      roomMessages[socket.currentRoom] = [];
    }
    
    // Cek duplikat pesan
    const isDuplicate = roomMessages[socket.currentRoom].some(
      msg => msg.id === message.id || 
             (msg.userId === socket.id && 
              msg.message === message.message && 
              Math.abs(new Date(msg.timestamp).getTime() - new Date(message.timestamp).getTime()) < 1000)
    );
    
    if (isDuplicate) {
      console.log(`⚠️ Duplicate message prevented: ${message.id}`);
      return;
    }
    
    // Simpan pesan
    roomMessages[socket.currentRoom].push(message);
    
    // Limit messages per room
    if (roomMessages[socket.currentRoom].length > 200) {
      roomMessages[socket.currentRoom].shift();
    }
    
    // Kirim ke SEMUA user di room TERMASUK pengirim
    io.to(socket.currentRoom).emit('new_message', message);
    
    console.log(`✅ Message sent to room ${socket.currentRoom}: ${data.message.trim()}`);
  });

  // Typing indicator
  socket.on('typing', () => {
    if (!socket.currentRoom) return;
    
    socket.to(socket.currentRoom).emit('user_typing', {
      userId: socket.id,
      username: socket.username
    });
  });

  socket.on('stop_typing', () => {
    if (!socket.currentRoom) return;
    
    socket.to(socket.currentRoom).emit('user_stop_typing', {
      userId: socket.id
    });
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log('❌ User disconnected:', socket.id);
    
    // Hapus dari room
    if (roomUsers.general.has(socket.id)) {
      roomUsers.general.delete(socket.id);
      updateRoomUsers('general');
    }
  });

  // Fungsi helper untuk update user list
  function updateRoomUsers(roomId) {
    if (!roomUsers[roomId]) return;
    
    const users = Array.from(roomUsers[roomId].values());
    io.to(roomId).emit('room_users', users);
  }
});

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`📡 Socket.IO ready`);
});