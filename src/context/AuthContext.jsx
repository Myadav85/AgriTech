import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadUser = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me')
      setUser(data.data.user)
    } catch {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadUser() }, [loadUser])

  /**
   * ✅ SECURITY FIX: Tokens are stored as httpOnly cookies by the backend.
   * We NEVER store them in localStorage (XSS-vulnerable).
   * Just update the user state — the browser cookie handles auth automatically.
   */
  const login = (userData) => {
    setUser(userData)
  }

  const logout = async () => {
    try { await api.post('/auth/logout') } catch {}
    // Backend clears httpOnly cookies via clearCookie()
    setUser(null)
  }

  const updateUser = (updatedData) => setUser(prev => ({ ...prev, ...updatedData }))

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
