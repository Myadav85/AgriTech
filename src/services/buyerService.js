import api from './api'

// Dashboard
export const getDashboard = () => api.get('/buyer/dashboard')

// Crops marketplace
export const browseCrops = (params = {}) => api.get('/buyer/crops', { params })
export const getCropById = (id) => api.get(`/buyer/crops/${id}`)
export const placeOrder = (data) => api.post('/buyer/orders', data)

// Orders
export const getMyOrders = (params = {}) => api.get('/buyer/orders', { params })
export const cancelOrder = (id) => api.patch(`/buyer/orders/${id}/cancel`)

// Profile
export const updateProfile = (data) =>
  api.put('/buyer/profile', data, { headers: { 'Content-Type': 'multipart/form-data' } })
