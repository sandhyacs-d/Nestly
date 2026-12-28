
import api from '../../services/api'

// Get all users with pagination and optional filters
export const getAllUsers = async (page = 1, limit = 20, filters = {}) => {
  const response = await api.get('/admin/users', {
    params: {
      page,
      limit,
      ...filters
    }
  })

  return response.data
}

// Get a specific user
export const getUserById = async (id) => {
  const response = await api.get(`/admin/users/${id}`)
  return response.data
}

// Update a user's role
export const updateUserRole = async (id, role) => {
  const response = await api.patch(`/admin/users/${id}/role`, { role })
  return response.data
}

// Update a user's suspension status
export const updateUserSuspensionStatus = async (id, isSuspended) => {
  const response = await api.patch(`/admin/users/${id}/status`, {
    isSuspended
  })

  return response.data
}

// Get admin dashboard statistics
export const getAdminDashboardStats = async () => {
  const response = await api.get('/admin/dashboard/stats')
  return response.data
}
