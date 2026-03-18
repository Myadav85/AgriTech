const setupChatHandlers = (io) => {
  const onlineUsers = new Map();

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Join user to their personal room
    socket.on('user:join', (userId) => {
      socket.join(`user:${userId}`);
      onlineUsers.set(userId, socket.id);
      io.emit('users:online', Array.from(onlineUsers.keys()));
    });

    // Join consultation room
    socket.on('room:join', ({ roomId, userId }) => {
      socket.join(roomId);
      socket.to(roomId).emit('room:user-joined', { userId });
      console.log(`User ${userId} joined room ${roomId}`);
    });

    // Handle chat messages
    socket.on('message:send', ({ roomId, message, senderId, senderName, type = 'text' }) => {
      const msgData = {
        id: Date.now().toString(),
        senderId, senderName, type,
        content: message,
        timestamp: new Date().toISOString()
      };
      io.to(roomId).emit('message:receive', msgData);
    });

    // Typing indicators
    socket.on('typing:start', ({ roomId, userId, userName }) => {
      socket.to(roomId).emit('typing:start', { userId, userName });
    });
    socket.on('typing:stop', ({ roomId, userId }) => {
      socket.to(roomId).emit('typing:stop', { userId });
    });

    // WebRTC signaling
    socket.on('webrtc:offer', ({ roomId, offer, from }) => {
      socket.to(roomId).emit('webrtc:offer', { offer, from });
    });
    socket.on('webrtc:answer', ({ roomId, answer, from }) => {
      socket.to(roomId).emit('webrtc:answer', { answer, from });
    });
    socket.on('webrtc:ice-candidate', ({ roomId, candidate }) => {
      socket.to(roomId).emit('webrtc:ice-candidate', { candidate });
    });
    socket.on('webrtc:call-end', ({ roomId }) => {
      socket.to(roomId).emit('webrtc:call-end');
    });

    // Notifications
    const sendNotification = (userId, notification) => {
      io.to(`user:${userId}`).emit('notification', notification);
    };

    // Disconnect
    socket.on('disconnect', () => {
      for (const [userId, socketId] of onlineUsers.entries()) {
        if (socketId === socket.id) {
          onlineUsers.delete(userId);
          break;
        }
      }
      io.emit('users:online', Array.from(onlineUsers.keys()));
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });
};

module.exports = { setupChatHandlers };
