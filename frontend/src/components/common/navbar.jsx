
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import './Navbar.css'
import { useState, useEffect, useRef } from 'react'
import { getConversations, onInboxChange } from '../../features/messaging/messagingService'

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

const renterLinks = [
  { to: '/favorites', label: 'Saved homes' },
  { to: '/enquiries/sent', label: 'My enquiries' },
  { to: '/discover-roommates', label: 'Find roommates' },
  { to: '/roommate-profile', label: 'Roommate profile' },
  { to: '/roommate-requests', label: 'Requests received' },
  { to: '/roommate-requests/sent', label: 'Requests sent' },
]

function RenterMenu() {
  const menuRef = useRef(null)

  // Close the menu on an outside click or the Escape key
  useEffect(() => {
    const close = (event) => {
      if (event.type === 'keydown' && event.key !== 'Escape') return
      if (event.type === 'pointerdown' && menuRef.current.contains(event.target)) return
      menuRef.current.open = false
    }

    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)

    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [])

  return (
    <details className="navbar-menu" ref={menuRef}>
      <summary>My Nestly</summary>
      <div className="navbar-menu-list">
        {renterLinks.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            onClick={() => { menuRef.current.open = false }}
          >
            {link.label}
          </Link>
        ))}
      </div>
    </details>
  )
}

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const { unreadCount } = useNotifications()
  const [menuOpen, setMenuOpen] = useState(false)

  const [unreadMessages, setUnreadMessages] = useState(0)

  useEffect(() => {
    if (!isAuthenticated) {
      setUnreadMessages(0)
      return
    }
    let latest = 0

    const refresh = () => {
      const request = ++latest
      getConversations()
        .then((data) => {
          // Ignore older responses that arrive late
          if (request !== latest) return
          setUnreadMessages(
            data.data.conversations.reduce((total, item) => total + item.unreadCount, 0)
          )
        })
        .catch(() => { })
    }

    refresh()
    const stop = onInboxChange(refresh)

    return () => {
      latest++
      stop()
    }
  }, [isAuthenticated, user?.id])
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }


  return (
    <nav className="navbar">
      <NestlyLogo />

      <button
        type="button"
        className="navbar-toggle"
        aria-expanded={menuOpen}
        aria-controls="main-menu"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? '✕ Close' : '☰ Menu'}
        {!menuOpen && unreadMessages + unreadCount > 0 && <span className="navbar-dot" aria-label="Unread items" />}
      </button>

      <div
        id="main-menu"
        className={`navbar-links ${menuOpen ? 'open' : ''}`}
        onClick={(event) => {
          if (event.target.closest('a, .navbar-logout')) setMenuOpen(false)
        }}
      >

        {isAuthenticated && user?.role === 'owner' && (
          <Link to="/dashboard">Dashboard</Link>
        )}

        {isAuthenticated && user?.role === 'renter' && <RenterMenu />}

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
              {unreadMessages > 0 && (
                <span className="notification-badge">
                  {unreadMessages > 99 ? '99+' : unreadMessages}
                </span>
              )}
            </Link>

            <Link to="/notifications" className="notification-link">
              Notifications
              {unreadCount > 0 && (
                <span className="notification-badge">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Link>

            <Link to="/account" className="navbar-account">
              <span aria-hidden="true">{(user?.name || 'N').charAt(0).toUpperCase()}</span>
              Account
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
