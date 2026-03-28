const sendNotification = (io, userId, notification) => {
  if (!io || !userId) return;
  io.to(`user:${userId}`).emit('notification', { ...notification, timestamp: new Date().toISOString() });
};

const sendRoomEvent = (io, roomId, eventName, data) => {
  if (!io || !roomId) return;
  io.to(roomId).emit(eventName, { ...data, timestamp: new Date().toISOString() });
};

module.exports = { sendNotification, sendRoomEvent };
