
import api from '../../services/api'

// Get notifications with pagination
export const getNotifications = async (page = 1, limit = 20) => {
  const response = await api.get('/notifications', {
    params: { page, limit }
  })

  return response.data
}

// Mark a notification as read
export const markNotificationAsRead = async (notificationId) => {
  const response = await api.patch(
    `/notifications/${notificationId}/read`
  )

  return response.data
}

// Get unread notification count
export const getUnreadNotificationCount = async () => {
  const response = await api.get('/notifications/unread-count')

  return response.data
}
