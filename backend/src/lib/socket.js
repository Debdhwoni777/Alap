import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { Env } from "../config/env.config.js";
import { validateChatParticipant } from "../services/chat.service.js";

let io = null;

const onlineUsers = new Map();

export const initializeSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: Env.FRONTEND_ORIGIN,
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const rawCookie = socket.handshake.headers.cookie;

      if (!rawCookie) {
        return next(new Error("Unauthorized"));
      }

      const token = rawCookie.split("=")[1]?.trim();

      if (!token) {
        return next(new Error("Unauthorized"));
      }

      const decodedToken = jwt.verify(token, Env.JWT_SECRET);

      if (!decodedToken) {
        return next(new Error("Unauthorized"));
      }

      socket.userId = decodedToken.userId;

      next();
    } catch (error) {
      next(new Error("Internal server error"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.userId;
    const newSocketId = socket.id;

    if (!userId) {
      socket.disconnect(true);
      return;
    }

    // Register socket for user
    onlineUsers.set(userId, newSocketId);

    // Broadcast online users
    io.emit("online:users", Array.from(onlineUsers.keys()));

    // Personal room
    socket.join(`user:${userId}`);

    socket.on("chat:join", async (chatId, callback) => {
      try {
        await validateChatParticipant(chatId, userId);

        socket.join(`chat:${chatId}`);

        console.log(`User ${userId} joined room chat:${chatId}`);

        if (callback) callback();
      } catch (error) {
        if (callback) callback("Error joining chat");
      }
    });

    socket.on("chat:leave", (chatId) => {
      if (!chatId) return;

      socket.leave(`chat:${chatId}`);

      console.log(`User ${userId} left room chat:${chatId}`);
    });

    socket.on("disconnect", () => {
      if (onlineUsers.get(userId) === newSocketId) {
        onlineUsers.delete(userId);

        io.emit("online:users", Array.from(onlineUsers.keys()));

        console.log("Socket disconnected", {
          userId,
          socketId: newSocketId,
        });
      }
    });
  });
};

const getIO = () => {
  if (!io) {
    throw new Error("Socket.IO not initialized");
  }

  return io;
};

export const emitNewChatToParticpants = (
  participantIds = [],
  chat
) => {
  const io = getIO();

  for (const participantId of participantIds) {
    io.to(`user:${participantId}`).emit("chat:new", chat);
  }
};

export const emitNewMessageToChatRoom = (
  senderId,
  chatId,
  message
) => {
  const io = getIO();

  const senderSocketId = onlineUsers.get(senderId.toString());

  console.log(senderId, "senderId");
  console.log(senderSocketId, "sender socket exists");
  console.log("All online users:", Object.fromEntries(onlineUsers));

  if (senderSocketId) {
    io
      .to(`chat:${chatId}`)
      .except(senderSocketId)
      .emit("message:new", message);
  } else {
    io.to(`chat:${chatId}`).emit("message:new", message);
  }
};

export const emitLastMessageToParticipants = (
  participantIds,
  chatId,
  lastMessage
) => {
  const io = getIO();

  const payload = {
    chatId,
    lastMessage,
  };

  for (const participantId of participantIds) {
    io.to(`user:${participantId}`).emit("chat:update", payload);
  }
};