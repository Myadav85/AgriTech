import api from './api'

// Dashboard
export const getDashboard = () => api.get('/admin/dashboard')

// Crop moderation
export const getPendingCrops = (params = {}) => api.get('/admin/crops/pending', { params })
export const approveCrop = (id) => api.put(`/admin/crops/${id}/approve`)
export const rejectCrop = (id, reason) => api.put(`/admin/crops/${id}/reject`, { reason })

// User management
export const getUsers = (params = {}) => api.get('/admin/users', { params })
export const verifyUser = (id) => api.put(`/admin/users/${id}/verify`)
export const toggleBlockUser = (id) => api.put(`/admin/users/${id}/block`)

// Fertilizer management
export const createFertilizer = (data) =>
  api.post('/admin/fertilizers', data, { headers: { 'Content-Type': 'multipart/form-data' } })
export const updateFertilizer = (id, data) => api.put(`/admin/fertilizers/${id}`, data)
export const deleteFertilizer = (id) => api.delete(`/admin/fertilizers/${id}`)
