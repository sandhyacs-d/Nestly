
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  getAllUsers,
  updateUserRole,
  updateUserSuspensionStatus
} from '../adminService'
import { useAuth } from '../../../context/AuthContext'
import './AdminPages.css'

const PAGE_SIZE = 20

function AdminUsers() {
  const { user: currentUser } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()

  const roleFilter = searchParams.get('role') || ''
  const statusFilter = searchParams.get('status') || ''

  const [users, setUsers] = useState([])
  const [pagination, setPagination] = useState(null)
  const [page, setPage] = useState(1)
  const [refreshKey, setRefreshKey] = useState(0)

  const [loading, setLoading] = useState(true)
  const [updatingRoleId, setUpdatingRoleId] = useState(null)
  const [updatingStatusId, setUpdatingStatusId] = useState(null)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Reset pagination when filters change
  useEffect(() => {
    setPage(1)
  }, [roleFilter, statusFilter])

  // Fetch users with current filters
  useEffect(() => {
    let isMounted = true

    const fetchUsers = async () => {
      try {
        setLoading(true)
        setError('')

        const filters = {}

        if (roleFilter) filters.role = roleFilter
        if (statusFilter) filters.status = statusFilter

        const data = await getAllUsers(page, PAGE_SIZE, filters)

        if (isMounted) {
          setUsers(data.data.users)
          setPagination(data.pagination)
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
            'Failed to load users.'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchUsers()

    return () => {
      isMounted = false
    }
  }, [page, refreshKey, roleFilter, statusFilter])

  // Clear filters
  const handleClearFilters = () => {
    setSearchParams({})
    setPage(1)
    setSuccess('')
    setError('')
  }

  // Change user role
  const handleRoleChange = async (userId, newRole) => {
    try {
      setUpdatingRoleId(userId)
      setError('')
      setSuccess('')

      await updateUserRole(userId, newRole)

      setSuccess('User role updated successfully.')
      setRefreshKey((previous) => previous + 1)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to update user role.'
      )
    } finally {
      setUpdatingRoleId(null)
    }
  }

  // Suspend or reactivate user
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

      await updateUserSuspensionStatus(
        targetUser._id,
        newStatus
      )

      setSuccess(
        newStatus
          ? 'User account suspended successfully.'
          : 'User account reactivated successfully.'
      )

      setRefreshKey((previous) => previous + 1)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to update account status.'
      )
    } finally {
      setUpdatingStatusId(null)
    }
  }

  // Determine current filter description
  const getFilterDescription = () => {
    const descriptions = []

    if (roleFilter) {
      descriptions.push(
        roleFilter.charAt(0).toUpperCase() + roleFilter.slice(1) + 's'
      )
    }

    if (statusFilter) {
      const statusLabels = {
        active: 'Active Accounts',
        inactive: 'Inactive Accounts',
        suspended: 'Suspended Accounts'
      }

      descriptions.push(statusLabels[statusFilter] || statusFilter)
    }

    return descriptions.join(' · ')
  }

  const hasFilters = Boolean(roleFilter || statusFilter)

  if (loading) {
    return (
      <main>
        <h1>User Management</h1>
        <p>Loading users...</p>
      </main>
    )
  }

  return (
    <main className="admin-page">
      <header>
        <span className="admin-eyebrow">✦ YOUR NESTLY COMMUNITY</span>
        <h1>The people behind <em>every nest.</em></h1>
        <p>View and manage registered Nestly users.</p>
      </header>

      {error && <p role="alert">{error}</p>}
      {success && <p role="status">{success}</p>}

      <section>
        <h2>
          {hasFilters ? getFilterDescription() : 'Platform Users'}
        </h2>

        <p>
          {hasFilters
            ? `Showing users matching: ${getFilterDescription()}`
            : 'All registered users on Nestly.'}
        </p>

        <p>
          Total matching users: {pagination?.total ?? users.length}
        </p>

        {hasFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
          >
            Clear Filters
          </button>
        )}
      </section>

      {users.length === 0 ? (
        <section>
          <h2>No users found</h2>
          <p>
            {hasFilters
              ? 'No users match the selected filter.'
              : 'There are currently no registered users.'}
          </p>

          {hasFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
            >
              View All Users
            </button>
          )}
        </section>
      ) : (
        <section>
          {users.map((targetUser) => {
            const isCurrentUser =
              targetUser._id === currentUser?.id

            return (
              <article key={targetUser._id} data-initial={(targetUser.name || 'N').charAt(0).toUpperCase()}>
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
