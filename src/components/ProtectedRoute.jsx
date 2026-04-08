import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from './LoadingSpinner'
import { ROLE_DASHBOARDS } from '../constants/roles'

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading, isAuthenticated } = useAuth()

  if (loading) return <LoadingSpinner fullScreen />
  if (!isAuthenticated) return <Navigate to="/login" replace />

  if (roles && roles.length > 0 && !roles.includes(user?.role)) {
    return <Navigate to={ROLE_DASHBOARDS[user?.role] || '/'} replace />
  }

  return children
}

export default ProtectedRoute

