
import { useEffect, useState } from 'react'
import {
  getNotifications,
  markNotificationAsRead
} from '../notificationService'
import { getSocket } from '../../../services/socket'
import { useNotifications } from '../../../context/NotificationContext'

function Notifications() {
  const { markAsRead, unreadCount } = useNotifications()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)


  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getNotifications()
        setNotifications(data.data.notifications)
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Failed to load notifications.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchNotifications()
  }, [])

  useEffect(() => {
    const socket = getSocket()

    if (!socket) return

    const handleNewNotification = ({ notification }) => {
      setNotifications((previous) => {
        const alreadyExists = previous.some(
          (item) => item._id === notification._id
        )

        if (alreadyExists) return previous

        return [notification, ...previous]
      })
    }

    socket.on('notification:new', handleNewNotification)

    return () => {
      socket.off('notification:new', handleNewNotification)
    }
  }, [])

  const handleMarkAsRead = async (notificationId) => {
    try {
      setUpdatingId(notificationId)
      setError('')

      await markNotificationAsRead(notificationId)

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      )

      markAsRead()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to update notification.'
      )
    } finally {
      setUpdatingId(null)
    }
  }


  return (
    <div className="notifications-page">
      <h1>Notifications</h1>

      <p>
        You have {unreadCount} unread notification
        {unreadCount !== 1 ? 's' : ''}.
      </p>

      {error && <p role="alert">{error}</p>}

      {loading ? (
        <p>Loading notifications...</p>
      ) : notifications.length === 0 ? (
        <p>You don't have any notifications yet.</p>
      ) : (
        <div className="notification-list">
          {notifications.map((notification) => (
            <div
              key={notification._id}
              className={`notification-item ${notification.isRead ? 'read' : 'unread'
                }`}
            >
              <div>
                <p>{notification.message}</p>

                <small>
                  {new Date(
                    notification.createdAt
                  ).toLocaleString()}
                </small>
              </div>

              {!notification.isRead && (
                <button
                  type="button"
                  onClick={() =>
                    handleMarkAsRead(notification._id)
                  }
                  disabled={updatingId === notification._id}
                >
                  {updatingId === notification._id
                    ? 'Updating...'
                    : 'Mark as read'}
                </button>
              )}

              {notification.isRead && (
                <small>Read</small>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Notifications
