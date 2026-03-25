import api from './api'

// Dashboard
export const getSellerDashboard = () => api.get('/seller/dashboard')

// Products
export const getSellerProducts = (params = {}) => api.get('/seller/products', { params })
export const addProduct = (formData) => api.post('/seller/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
export const updateProduct = (id, formData) => api.put(`/seller/products/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
export const deleteProduct = (id) => api.delete(`/seller/products/${id}`)

// Shop Profile
export const getShopProfile = () => api.get('/seller/profile')
export const updateShopProfile = (formData) => api.put('/seller/profile', formData, { headers: { 'Content-Type': 'multipart/form-data' } })

// Marketplace (public)
export const getMarketplace = (params = {}) => api.get('/seller/marketplace', { params })
export const getMarketplaceProduct = (id) => api.get(`/seller/marketplace/${id}`)
export const getShopPage = (sellerId) => api.get(`/seller/shop/${sellerId}`)
