
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getUserById } from '../adminService'

function AdminUserDetails() {
  const { id } = useParams()

  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getUserById(id)
        setUser(data.data.user)
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Failed to load user details.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [id])

  if (loading) {
    return (
      <main>
        <h1>User Details</h1>
        <p>Loading user details...</p>
      </main>
    )
  }

  if (error) {
    return (
      <main>
        <h1>User Details</h1>
        <p role="alert">{error}</p>
        <Link to="/admin/users">Back to User Management</Link>
      </main>
    )
  }

  if (!user) {
    return (
      <main>
        <h1>User Details</h1>
        <p>User not found.</p>
        <Link to="/admin/users">Back to User Management</Link>
      </main>
    )
  }

  return (
    <main className="admin-page admin-details">
      <header>
        <span className="admin-eyebrow">✦ MEMBER PROFILE</span>
        <h1>Meet <em>{user.name}.</em></h1>
        <p>Detailed information about this Nestly user.</p>
      </header>

      <section>
        <h2>Personal Information</h2>

        <p>Name: {user.name}</p>
        <p>Email: {user.email}</p>
        <p>Role: {user.role}</p>
      </section>

      <section>
        <h2>Account Information</h2>

        <p>
          Account status: {user.isActive ? 'Active' : 'Inactive'}
        </p>

        <p>
          Suspension status: {user.isSuspended ? 'Suspended' : 'Not suspended'}
        </p>

        {user.createdAt && (
          <p>
            Registered on:{' '}
            {new Date(user.createdAt).toLocaleDateString()}
          </p>
        )}

        {user.updatedAt && (
          <p>
            Last updated:{' '}
            {new Date(user.updatedAt).toLocaleDateString()}
          </p>
        )}
      </section>

      <Link to="/admin/users">Back to User Management</Link>
    </main>
  )
}

export default AdminUserDetails
