// Maps userId -> Set of socket ids (a user can have multiple tabs/devices open)
const onlineUsers = new Map();

function initSocket(io) {
  io.on("connection", (socket) => {
    // Client must emit "register" with their userId right after connecting
    socket.on("register", (userId) => {
      if (!userId) return;
      socket.userId = userId;
      if (!onlineUsers.has(userId)) {
        onlineUsers.set(userId, new Set());
      }
      onlineUsers.get(userId).add(socket.id);
      socket.join(`user:${userId}`);
      io.emit("presence:update", { userId, online: true });
    });

    socket.on("disconnect", () => {
      const userId = socket.userId;
      if (userId && onlineUsers.has(userId)) {
        onlineUsers.get(userId).delete(socket.id);
        if (onlineUsers.get(userId).size === 0) {
          onlineUsers.delete(userId);
          io.emit("presence:update", { userId, online: false });
        }
      }
    });
  });
}

// Helper used by controllers to push real-time events to a specific user
function emitToUser(io, userId, event, payload) {
  io.to(`user:${userId}`).emit(event, payload);
}

// Helper to broadcast an event to everyone (e.g. new public post)
function emitToAll(io, event, payload) {
  io.emit(event, payload);
}

module.exports = { initSocket, emitToUser, emitToAll, onlineUsers };
