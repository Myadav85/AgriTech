import api from './api'

// Auth
export const login = (data) => api.post('/auth/login', data)
export const register = (data) => api.post('/auth/register', data)
export const logout = () => api.post('/auth/logout')
export const getMe = () => api.get('/auth/me')
export const sendOtp = (mobile) => api.post('/auth/send-otp', { mobile })
export const verifyOtp = (data) => api.post('/auth/verify-otp', data)
export const refreshToken = () => api.post('/auth/refresh-token')
export const getChatRoomDetails = (roomId) => api.get(`/auth/chat/room-details/${roomId}`)
