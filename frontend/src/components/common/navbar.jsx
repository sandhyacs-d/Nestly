
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const { unreadCount } = useNotifications()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <h2>Nestly</h2>
      </Link>

      <div className="navbar-links">
        <Link to="/">Home</Link>

        {isAuthenticated && user?.role === 'owner' && (
          <Link to="/dashboard">Dashboard</Link>
        )}

        {isAuthenticated && user?.role === 'admin' && (
          <>
            <Link to="/admin">Admin Dashboard</Link>
            <Link to="/admin/users">User Management</Link>
          </>
        )}

        {isAuthenticated ? (
          <div className="navbar-user">
            <Link to="/messages" className="messages-link">
              Messages
            </Link>

            <Link to="/notifications" className="notification-link">
              Notifications
              {unreadCount > 0 && (
                <span className="notification-badge">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Link>

            <span>Welcome, {user?.name}</span>

            <button type="button" onClick={handleLogout}>
              Logout
            </button>
          </div>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  )
}

export default Navbar
