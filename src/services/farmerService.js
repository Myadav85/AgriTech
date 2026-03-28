import api from './api'

// Dashboard
export const getDashboard = () => api.get('/farmer/dashboard')

// Crops
export const getCrops = (params = {}) => api.get('/farmer/crops', { params })
export const getCropById = (id) => api.get(`/farmer/crops/${id}`)
export const createCrop = (data) => api.post('/farmer/crops', data, { headers: { 'Content-Type': 'multipart/form-data' } })
export const updateCrop = (id, data) => api.put(`/farmer/crops/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } })
export const deleteCrop = (id) => api.delete(`/farmer/crops/${id}`)

// Orders
export const getOrders = () => api.get('/farmer/orders')

// Disease detection
export const detectDisease = (data) => api.post('/farmer/disease-detect', data, { headers: { 'Content-Type': 'multipart/form-data' } })
export const getDiseaseHistory = (params = {}) => api.get('/farmer/disease-history', { params })

// Experts & Consultations
export const getExperts = (params = {}) => api.get('/farmer/experts', { params })
export const bookConsultation = (data) => api.post('/farmer/consultations/book/init', data)
export const verifyConsultationPayment = (data) => api.post('/farmer/consultations/book/verify', data)
export const getConsultations = () => api.get('/farmer/consultations')

// Profile
export const updateProfile = (data) => api.put('/farmer/profile', data, { headers: { 'Content-Type': 'multipart/form-data' } })
