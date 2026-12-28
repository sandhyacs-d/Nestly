
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAdminDashboardStats } from '../adminService'
import './AdminDashboard.css'

function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchStats = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getAdminDashboardStats()
      setStats(data.data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to load dashboard statistics.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [])

  const handleRefresh = () => {
    fetchStats()
  }

  if (loading && !stats) {
    return (
      <main className="admin-dashboard">
        <div className="dashboard-loading">
          <div className="loading-spinner"></div>
          <p>Getting Nestly ready...</p>
        </div>
      </main>
    )
  }

  if (error && !stats) {
    return (
      <main className="admin-dashboard">
        <div className="admin-error-state">
          <span className="error-decoration">!</span>
          <span className="section-eyebrow">A LITTLE INTERRUPTION</span>
          <h2>Something went wrong.</h2>
          <p role="alert">{error}</p>
          <button
            type="button"
            className="admin-retry-button"
            onClick={handleRefresh}
          >
            Try Again ↗
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="admin-dashboard">

      {/* WELCOME SECTION */}
      <section className="admin-welcome">

        <div className="admin-welcome-content">
          <span className="dashboard-eyebrow">
            THE NESTLY ADMIN SPACE
          </span>

          <h1>
            The heart of
            <span> Nestly.</span>
          </h1>

          <p>
            A little overview of everything happening here.
            Keep an eye on your community, rental spaces,
            and the people who make Nestly what it is.
          </p>

          <div className="admin-welcome-actions">
            <span className="admin-welcome-note">
              YOUR PLATFORM, AT A GLANCE
            </span>

            <button
              type="button"
              className="refresh-button"
              onClick={handleRefresh}
              disabled={loading}
            >
              <span className="refresh-icon">↻</span>
              {loading ? 'Refreshing...' : 'Refresh Statistics'}
            </button>
          </div>
        </div>

        <div className="admin-welcome-decoration" aria-hidden="true">
          <div className="admin-orbit admin-orbit-one"></div>
          <div className="admin-orbit admin-orbit-two"></div>
          <div className="admin-orbit admin-orbit-three"></div>

          <div className="admin-welcome-circle">
            <span>✿</span>
          </div>

          <span className="admin-sparkle admin-sparkle-one">✦</span>
          <span className="admin-sparkle admin-sparkle-two">✧</span>
          <span className="admin-sparkle admin-sparkle-three">✦</span>

          <div className="admin-floating-note">
            Growing together. ♡
          </div>
        </div>

        <span className="admin-hero-bottom-label">
          PEOPLE · PLACES · POSSIBILITIES
        </span>
      </section>

      {/* FEEDBACK */}
      {error && (
        <p className="dashboard-message error-message" role="alert">
          <span>!</span> {error}
        </p>
      )}

      {/* PLATFORM OVERVIEW */}
      <section className="admin-overview">

        <div className="overview-heading">
          <div>
            <span className="section-eyebrow">01 — PLATFORM OVERVIEW</span>
            <h2>Nestly at a glance.</h2>
            <p>A little look at the community you're building.</p>
          </div>

          <span className="overview-count">
            LIVE STATISTICS
          </span>
        </div>

        <div className="overview-grid">

          <Link
            to="/admin/users"
            className="overview-card overview-total admin-users-card overview-clickable"
          >
            <div className="overview-card-top">
              <span className="overview-card-label">PLATFORM USERS</span>
              <span className="overview-card-icon">♙</span>
            </div>

            <h3>{stats.users.total}</h3>
            <p>Registered accounts on Nestly</p>
            <span className="overview-card-decoration">01</span>
          </Link>

          <article className="overview-card overview-active admin-properties-card">
            <div className="overview-card-top">
              <span className="overview-card-label">RENTAL SPACES</span>
              <span className="overview-card-icon">⌂</span>
            </div>

            <h3>{stats.properties.total}</h3>
            <p>Properties shared on the platform</p>
            <span className="overview-card-decoration">02</span>
          </article>

          <article className="overview-card overview-rented admin-roommates-card">
            <div className="overview-card-top">
              <span className="overview-card-label">COMMUNITY</span>
              <span className="overview-card-icon">♡</span>
            </div>

            <h3>{stats.roommateProfiles.total}</h3>
            <p>Roommate profiles created</p>
            <span className="overview-card-decoration">03</span>
          </article>

        </div>
      </section>

      {/* USER MANAGEMENT */}
      <section className="admin-stats-section">

        <div className="admin-section-heading">
          <div>
            <span className="section-eyebrow">02 — THE PEOPLE</span>
            <h2>A community of its own.</h2>
            <p>Everyone who has found their way to Nestly.</p>
          </div>

          <span className="admin-section-icon">♙</span>
        </div>

        <div className="admin-stats-grid">

          <Link to="/admin/users" className="admin-stat-item admin-stat-featured">
            <span>Total Users</span>
            <strong>{stats.users.total}</strong>
          </Link>

          <Link to="/admin/users?role=renter" className="admin-stat-item">
            <span>Renters</span>
            <strong>{stats.users.byRole.renters}</strong>
          </Link>

          <Link to="/admin/users?role=owner" className="admin-stat-item">
            <span>Owners</span>
            <strong>{stats.users.byRole.owners}</strong>
          </Link>

          <Link to="/admin/users?role=admin" className="admin-stat-item">
            <span>Admins</span>
            <strong>{stats.users.byRole.admins}</strong>
          </Link>

          <Link to="/admin/users?status=active" className="admin-stat-item">
            <span>Active Accounts</span>
            <strong>{stats.users.accounts.active}</strong>
          </Link>

          <Link to="/admin/users?status=inactive" className="admin-stat-item">
            <span>Inactive Accounts</span>
            <strong>{stats.users.accounts.inactive}</strong>
          </Link>

          <Link to="/admin/users?status=suspended" className="admin-stat-item">
            <span>Suspended Accounts</span>
            <strong>{stats.users.accounts.suspended}</strong>
          </Link>

        </div>

        <span className="admin-section-decoration">01</span>
      </section>

      {/* PROPERTY MANAGEMENT */}
      <section className="admin-stats-section admin-property-section">

        <div className="admin-section-heading">
          <div>
            <span className="section-eyebrow">03 — THE SPACES</span>
            <h2>Places to call home.</h2>
            <p>A closer look at the rental spaces on Nestly.</p>
          </div>

          <span className="admin-section-icon">⌂</span>
        </div>

        <div className="admin-stats-grid">
          <div className="admin-stat-item admin-stat-featured">
            <span>Total Properties</span>
            <strong>{stats.properties.total}</strong>
          </div>

          <div className="admin-stat-item">
            <span>Active</span>
            <strong>{stats.properties.byStatus.active}</strong>
          </div>

          <div className="admin-stat-item">
            <span>Rented</span>
            <strong>{stats.properties.byStatus.rented}</strong>
          </div>

          <div className="admin-stat-item">
            <span>Inactive</span>
            <strong>{stats.properties.byStatus.inactive}</strong>
          </div>
        </div>

        <span className="admin-section-decoration">02</span>
      </section>

      {/* ROOMMATE COMMUNITY */}
      <section className="admin-stats-section admin-roommate-section">

        <div className="admin-section-heading">
          <div>
            <span className="section-eyebrow">04 — THE CONNECTIONS</span>
            <h2>Finding people, finding home.</h2>
            <p>The people looking for someone to share a space with.</p>
          </div>

          <span className="admin-section-icon">♡</span>
        </div>

        <div className="admin-stats-grid">
          <div className="admin-stat-item admin-stat-featured">
            <span>Total Profiles</span>
            <strong>{stats.roommateProfiles.total}</strong>
          </div>

          <div className="admin-stat-item">
            <span>Active</span>
            <strong>{stats.roommateProfiles.active}</strong>
          </div>

          <div className="admin-stat-item">
            <span>Inactive</span>
            <strong>{stats.roommateProfiles.inactive}</strong>
          </div>
        </div>

        <span className="admin-section-decoration">03</span>
      </section>

      {/* CLOSING DETAIL */}
      <div className="admin-dashboard-closing">
        <span>Good spaces. Good people. Better beginnings.</span>
        <span>Made with care, by Nestly. ♡</span>
      </div>

    </main>
  )
}

export default AdminDashboard
