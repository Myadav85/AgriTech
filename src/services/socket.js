import { io } from 'socket.io-client'

let socket = null

export const initSocket = (userId) => {
  if (socket) return socket
  socket = io(import.meta.env.VITE_API_URL || '/', { auth: { userId }, transports: ['websocket', 'polling'], reconnection: true, reconnectionAttempts: 5 })
  socket.on('connect', () => console.log('🔌 Socket connected'))
  socket.on('disconnect', () => console.log('🔌 Socket disconnected'))
  socket.emit('user:join', userId)
  return socket
}

export const getSocket = () => socket

export const joinRoom = (roomId, userId) => {
  if (socket) socket.emit('room:join', { roomId, userId })
}

export const sendMessage = (roomId, message, senderId, senderName, type = 'text') => {
  if (socket) socket.emit('message:send', { roomId, message, senderId, senderName, type })
}

export const sendTyping = (roomId, userId, userName, isTyping) => {
  if (socket) socket.emit(isTyping ? 'typing:start' : 'typing:stop', { roomId, userId, userName })
}

export const disconnectSocket = () => {
  if (socket) { socket.disconnect(); socket = null }
}
