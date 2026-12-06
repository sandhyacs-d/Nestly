
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  getAllUsers,
  updateUserRole,
  updateUserSuspensionStatus
} from '../adminService'
import { useAuth } from '../../../context/AuthContext'

const PAGE_SIZE = 20

function AdminUsers() {
  const { user: currentUser } = useAuth()

  const [users, setUsers] = useState([])
  const [pagination, setPagination] = useState(null)
  const [page, setPage] = useState(1)
  const [refreshKey, setRefreshKey] = useState(0)

  const [loading, setLoading] = useState(true)
  const [updatingRoleId, setUpdatingRoleId] = useState(null)
  const [updatingStatusId, setUpdatingStatusId] = useState(null)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getAllUsers(page, PAGE_SIZE)

        setUsers(data.data.users)
        setPagination(data.pagination)
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Failed to load users.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchUsers()
  }, [page, refreshKey])

  const handleRoleChange = async (userId, newRole) => {
    try {
      setUpdatingRoleId(userId)
      setError('')
      setSuccess('')

      const data = await updateUserRole(userId, newRole)

      setUsers((previousUsers) =>
        previousUsers.map((item) =>
          item._id === userId
            ? { ...item, role: data.data.user.role }
            : item
        )
      )

      setSuccess('User role updated successfully.')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to update user role.'
      )
    } finally {
      setUpdatingRoleId(null)
    }
  }

  const handleSuspensionChange = async (targetUser) => {
    const newStatus = !targetUser.isSuspended

    const confirmed = window.confirm(
      newStatus
        ? `Are you sure you want to suspend ${targetUser.name}?`
        : `Are you sure you want to reactivate ${targetUser.name}?`
    )

    if (!confirmed) return

    try {
      setUpdatingStatusId(targetUser._id)
      setError('')
      setSuccess('')

      const data = await updateUserSuspensionStatus(
        targetUser._id,
        newStatus
      )

      setUsers((previousUsers) =>
        previousUsers.map((item) =>
          item._id === targetUser._id
            ? {
                ...item,
                isActive: data.data.user.isActive,
                isSuspended: data.data.user.isSuspended
              }
            : item
        )
      )

      setSuccess(
        newStatus
          ? 'User account suspended successfully.'
          : 'User account reactivated successfully.'
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to update account status.'
      )
    } finally {
      setUpdatingStatusId(null)
    }
  }

  if (loading) {
    return (
      <main>
        <h1>User Management</h1>
        <p>Loading users...</p>
      </main>
    )
  }

  return (
    <main>
      <header>
        <h1>User Management</h1>
        <p>View and manage registered Nestly users.</p>
      </header>

      {error && <p role="alert">{error}</p>}
      {success && <p role="status">{success}</p>}

      <section>
        <h2>Platform Users</h2>
        <p>
          Total registered users: {pagination?.total ?? users.length}
        </p>
      </section>

      {users.length === 0 ? (
        <section>
          <h2>No users found</h2>
          <p>There are currently no registered users.</p>
        </section>
      ) : (
        <section>
          {users.map((targetUser) => {
            const isCurrentUser =
              targetUser._id === currentUser?._id

            return (
              <article key={targetUser._id}>
                <h3>{targetUser.name}</h3>

                <p>
                  <Link to={`/admin/users/${targetUser._id}`}>
                    View Details
                  </Link>
                </p>

                <p>Email: {targetUser.email}</p>
                <p>Role: {targetUser.role}</p>

                <p>
                  Account status:{' '}
                  {targetUser.isActive ? 'Active' : 'Inactive'}
                </p>

                <p>
                  Suspension status:{' '}
                  {targetUser.isSuspended
                    ? 'Suspended'
                    : 'Not suspended'}
                </p>

                <div>
                  <label htmlFor={`role-${targetUser._id}`}>
                    Change role
                  </label>

                  <select
                    id={`role-${targetUser._id}`}
                    value={targetUser.role}
                    onChange={(event) =>
                      handleRoleChange(
                        targetUser._id,
                        event.target.value
                      )
                    }
                    disabled={
                      isCurrentUser ||
                      updatingRoleId === targetUser._id
                    }
                  >
                    <option value="admin" disabled>
                      Administrator
                    </option>
                    <option value="renter">Renter</option>
                    <option value="owner">Owner</option>
                  </select>

                  {updatingRoleId === targetUser._id && (
                    <span> Updating...</span>
                  )}

                  {isCurrentUser && (
                    <p>You cannot change your own role.</p>
                  )}
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() =>
                      handleSuspensionChange(targetUser)
                    }
                    disabled={
                      targetUser.role === 'admin' ||
                      updatingStatusId === targetUser._id
                    }
                  >
                    {updatingStatusId === targetUser._id
                      ? 'Updating...'
                      : targetUser.isSuspended
                        ? 'Reactivate Account'
                        : 'Suspend Account'}
                  </button>
                </div>
              </article>
            )
          })}
        </section>
      )}

      {pagination && pagination.totalPages > 1 && (
        <nav aria-label="User pagination">
          <button
            type="button"
            onClick={() =>
              setPage((previousPage) => previousPage - 1)
            }
            disabled={page <= 1}
          >
            Previous
          </button>

          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>

          <button
            type="button"
            onClick={() =>
              setPage((previousPage) => previousPage + 1)
            }
            disabled={page >= pagination.totalPages}
          >
            Next
          </button>
        </nav>
      )}

      <p>
        Showing {users.length} users out of {pagination?.total ?? 0}.
      </p>
    </main>
  )
}

export default AdminUsers
