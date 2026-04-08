import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 30000,
  withCredentials: true,    // Sends httpOnly cookies automatically on every request
  headers: { 'Content-Type': 'application/json' }
})

// ✅ SECURITY FIX: No longer reading tokens from localStorage.
// Cookies (httpOnly, set by backend) are sent via withCredentials:true above.
// This interceptor is only kept for any non-cookie auth fallback if needed.
api.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
)

// Response interceptor — handle automatic token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (
      error.response?.status === 401 &&
      error.response?.data?.code === 'TOKEN_EXPIRED' &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true
      try {
        // ✅ SECURITY FIX: Cookie is sent automatically — no need to pass tokens in body.
        await axios.post('/api/auth/refresh-token', {}, { withCredentials: true })
        // Retry the original request — the new access token cookie is now set
        return api(originalRequest)
      } catch {
        // Refresh failed — force logout by redirecting to login
        window.location.href = '/login'
      }
    }

    return Promise.reject(error)
  }
)

export default api
