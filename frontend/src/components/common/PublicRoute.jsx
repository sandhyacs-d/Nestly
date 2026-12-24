
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

function PublicRoute({ children }) {
  const { isAuthenticated, user } = useAuth()

  if (isAuthenticated) {
    if (user?.role === 'owner') {
      return <Navigate to="/dashboard" replace />
    }

    if (user?.role === 'admin') {
      return <Navigate to="/admin" replace />
    }

    return <Navigate to="/" replace />
  }

  return children
}

export default PublicRoute
