import { io } from "socket.io-client";

let socket = null;

export const initializeSocket = (token) => {
  if (socket) {
    return socket;
  }

  socket = io(import.meta.env.VITE_API_URL || "http://localhost:5000", {
    auth: {
      token: token,
    },
    autoConnect: true,
  });

  socket.on("connect", () => {
    console.log("Socket connected:", socket.id);
  });

  socket.on("disconnect", () => {
    console.log("Socket disconnected");
  });

  socket.on("connect_error", (error) => {
    console.error("Socket connection error:", error);
  });

  return socket;
};

export const getSocket = () => {
  if (!socket) {
    console.warn("Socket not initialized. Call initializeSocket first.");
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const joinChat = (chatId) => {
  if (socket) {
    socket.emit("join:chat", chatId);
  }
};

export const leaveChat = (chatId) => {
  if (socket) {
    socket.emit("leave:chat", chatId);
  }
};

export const sendTyping = (chatId) => {
  if (socket) {
    socket.emit("typing:start", { chatId });
  }
};

export const stopTyping = (chatId) => {
  if (socket) {
    socket.emit("typing:stop", { chatId });
  }
};
