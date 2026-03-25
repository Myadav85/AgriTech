import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from './LoadingSpinner'

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading, isAuthenticated } = useAuth()

  if (loading) return <LoadingSpinner fullScreen />
  if (!isAuthenticated) return <Navigate to="/login" replace />

  if (roles && roles.length > 0 && !roles.includes(user?.role)) {
    const dashMap = {
      farmer: '/farmer/dashboard',
      buyer: '/buyer/dashboard',
      expert: '/expert/dashboard',
      admin: '/admin/dashboard',
      seller: '/seller/dashboard'
    }
    return <Navigate to={dashMap[user?.role] || '/'} replace />
  }

  return children
}

export default ProtectedRoute
