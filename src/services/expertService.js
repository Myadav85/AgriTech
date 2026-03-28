import api from './api'

// Dashboard
export const getDashboard = () => api.get('/expert/dashboard')

// Consultations
export const getConsultations = (params = {}) => api.get('/expert/consultations', { params })
export const updateConsultation = (id, data) => api.put(`/expert/consultations/${id}`, data)
export const uploadPrescription = (id, data) =>
  api.post(`/expert/consultations/${id}/prescription`, data, { headers: { 'Content-Type': 'multipart/form-data' } })

// Profile
export const updateProfile = (data) => api.put('/expert/profile', data)
