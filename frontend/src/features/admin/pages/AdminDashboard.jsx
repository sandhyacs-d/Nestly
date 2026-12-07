
import { useEffect, useState } from 'react'
import { getAdminDashboardStats } from '../adminService'
import './AdminDashboard.css'

function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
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

    fetchStats()
  }, [])

  const handleRefresh = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getAdminDashboardStats()
      setStats(data.data)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to refresh dashboard statistics.'
      )
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <main className="admin-dashboard">
        <h1>Admin Dashboard</h1>
        <p>Loading dashboard statistics...</p>
      </main>
    )
  }

  if (error) {
    return (
      <main className="admin-dashboard">
        <h1>Admin Dashboard</h1>
        <p role="alert">{error}</p>
        <button type="button" onClick={handleRefresh}>
          Retry
        </button>
      </main>
    )
  }

  return (
    <main className="admin-dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Overview of the Nestly platform.</p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh Statistics'}
        </button>
      </header>

      <section className="dashboard-summary">
        <article className="summary-card">
          <h2>Total Users</h2>
          <p>{stats.users.total}</p>
        </article>

        <article className="summary-card">
          <h2>Total Properties</h2>
          <p>{stats.properties.total}</p>
        </article>

        <article className="summary-card">
          <h2>Roommate Profiles</h2>
          <p>{stats.roommateProfiles.total}</p>
        </article>
      </section>

      <section className="dashboard-section">
        <h2>Users</h2>

        <div className="stats-grid">
          <p>Total Users: {stats.users.total}</p>
          <p>Renters: {stats.users.byRole.renters}</p>
          <p>Owners: {stats.users.byRole.owners}</p>
          <p>Admins: {stats.users.byRole.admins}</p>
          <p>Active Accounts: {stats.users.accounts.active}</p>
          <p>Inactive Accounts: {stats.users.accounts.inactive}</p>
          <p>Suspended Accounts: {stats.users.accounts.suspended}</p>
        </div>
      </section>

      <section className="dashboard-section">
        <h2>Properties</h2>

        <div className="stats-grid">
          <p>Total Properties: {stats.properties.total}</p>
          <p>Active: {stats.properties.byStatus.active}</p>
          <p>Rented: {stats.properties.byStatus.rented}</p>
          <p>Inactive: {stats.properties.byStatus.inactive}</p>
        </div>
      </section>

      <section className="dashboard-section">
        <h2>Roommate Profiles</h2>

        <div className="stats-grid">
          <p>Total Profiles: {stats.roommateProfiles.total}</p>
          <p>Active: {stats.roommateProfiles.active}</p>
          <p>Inactive: {stats.roommateProfiles.inactive}</p>
        </div>
      </section>
    </main>
  )
}

export default AdminDashboard
