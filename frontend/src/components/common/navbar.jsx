
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import './Navbar.css'

function NestlyLogo() {
  return (
    <Link to="/" className="navbar-brand" aria-label="Nestly home">
      <svg
        className="nestly-mark"
        viewBox="0 0 64 64"
        role="img"
        aria-label="Nestly"
      >
        <path
          d="M9 54V19C9 13 16 10 21 14L48 37V13"
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M48 13V50C48 54 43 56 39 53L17 34"
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M35 43C39 48 45 51 54 51C48 57 39 58 32 53"
          fill="#9CB687"
        />
        <rect x="13" y="39" width="5" height="5" rx="1" fill="#E9BE78" />
        <rect x="21" y="39" width="5" height="5" rx="1" fill="#E9BE78" />
        <rect x="13" y="47" width="5" height="5" rx="1" fill="#E9BE78" />
        <rect x="21" y="47" width="5" height="5" rx="1" fill="#E9BE78" />
      </svg>

      <span className="navbar-wordmark">
        Nestly<span>.</span>
      </span>
    </Link>
  )
}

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
      <NestlyLogo />

      <div className="navbar-links">
        <Link to="/" className="navbar-home-link">
          Home
        </Link>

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

            <span className="navbar-welcome">
              Welcome, {user?.name}
            </span>

            <button
              type="button"
              className="navbar-logout"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        ) : (
          <div className="navbar-auth">
            <Link to="/login" className="navbar-login">
              Login
            </Link>

            <Link to="/register" className="navbar-register">
              Get started <span aria-hidden="true">↗</span>
            </Link>
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar
