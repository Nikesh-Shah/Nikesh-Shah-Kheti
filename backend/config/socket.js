import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';

let io;
const userSockets = new Map(); // Map of userId -> socketId

export const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      credentials: true,
    },
  });

  // Authentication middleware for socket connections
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    
    if (!token) {
      return next(new Error('Authentication error'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.userId;
      socket.userRole = decoded.role;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.userId}`);
    
    // Store user's socket connection
    userSockets.set(socket.userId, socket.id);

    // Join user-specific room
    socket.join(`user:${socket.userId}`);

    // Handle chat events
    socket.on('join:chat', (chatId) => {
      socket.join(`chat:${chatId}`);
      console.log(`User ${socket.userId} joined chat ${chatId}`);
    });

    socket.on('leave:chat', (chatId) => {
      socket.leave(`chat:${chatId}`);
      console.log(`User ${socket.userId} left chat ${chatId}`);
    });

    socket.on('send:message', async (data) => {
      // Broadcast to chat room (handled by chat controller)
      io.to(`chat:${data.chatId}`).emit('new:message', data);
    });

    socket.on('typing:start', (data) => {
      socket.to(`chat:${data.chatId}`).emit('user:typing', {
        userId: socket.userId,
        chatId: data.chatId,
      });
    });

    socket.on('typing:stop', (data) => {
      socket.to(`chat:${data.chatId}`).emit('user:stopped_typing', {
        userId: socket.userId,
        chatId: data.chatId,
      });
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.userId}`);
      userSockets.delete(socket.userId);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
};

// Emit notification to specific user
export const emitNotificationToUser = (userId, notification) => {
  if (!io) return;
  io.to(`user:${userId}`).emit('notification', notification);
};

// Emit notification to multiple users
export const emitNotificationToUsers = (userIds, notification) => {
  if (!io) return;
  userIds.forEach(userId => {
    io.to(`user:${userId}`).emit('notification', notification);
  });
};

// Emit message to chat room
export const emitMessageToChat = (chatId, message) => {
  if (!io) return;
  io.to(`chat:${chatId}`).emit('new:message', message);
};

export { userSockets };
