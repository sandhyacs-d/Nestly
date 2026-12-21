
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  getNotifications,
  markNotificationAsRead,
} from '../notificationService'
import { getSocket } from '../../../services/socket'
import { useNotifications } from '../../../context/NotificationContext'
import './Notifications.css'

function Notifications() {
  const navigate = useNavigate()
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
      throw err
    } finally {
      setUpdatingId(null)
    }
  }

  const getNotificationPath = (notification) => {
    const enquiryId =
      notification.relatedEnquiry?._id ||
      notification.relatedEnquiry

    const roommateRequestId =
      notification.relatedRoommateRequest?._id ||
      notification.relatedRoommateRequest

    // Enquiry notifications
    if (notification.type === 'enquiry_received' && enquiryId) {
      return `/enquiries/received?enquiryId=${enquiryId}`
    }

    if (notification.type === 'enquiry_updated' && enquiryId) {
      return `/enquiries/sent?enquiryId=${enquiryId}`
    }

    // New roommate request received
    if (
      notification.type === 'roommate_request' &&
      roommateRequestId
    ) {
      return `/roommate-requests?requestId=${roommateRequestId}`
    }

    // Roommate request accepted or rejected
    if (
      notification.type === 'roommate_request_updated' &&
      roommateRequestId
    ) {
      if (
        notification.message ===
        'A roommate request sent to you was withdrawn.'
      ) {
        return `/roommate-requests?requestId=${roommateRequestId}`
      }

      return `/roommate-requests/sent?requestId=${roommateRequestId}`
    }

    return null
  }

  const handleNotificationClick = async (notification) => {
    try {
      if (!notification.isRead) {
        await handleMarkAsRead(notification._id)
      }

      const path = getNotificationPath(notification)

      if (path) {
        navigate(path)
      }
    } catch (err) {
      // Do not navigate if marking the notification as read fails.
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
          {notifications.map((notification) => {
            const navigationPath = getNotificationPath(notification)
            const isUpdating = updatingId === notification._id

            return (
              <div
                key={notification._id}
                className={`notification-item ${
                  notification.isRead ? 'read' : 'unread'
                }`}
              >
                <div>
                  <p
                    onClick={() => handleNotificationClick(notification)}
                    role={navigationPath ? 'link' : undefined}
                    tabIndex={navigationPath ? 0 : undefined}
                    onKeyDown={(event) => {
                      if (
                        navigationPath &&
                        (event.key === 'Enter' || event.key === ' ')
                      ) {
                        event.preventDefault()
                        handleNotificationClick(notification)
                      }
                    }}
                    style={{
                      cursor: navigationPath ? 'pointer' : 'default',
                    }}
                  >
                    {notification.message}
                  </p>

                  <small>
                    {new Date(notification.createdAt).toLocaleString()}
                  </small>
                </div>

                {!notification.isRead && (
                  <button
                    type="button"
                    onClick={() => handleMarkAsRead(notification._id)}
                    disabled={isUpdating}
                  >
                    {isUpdating ? 'Updating...' : 'Mark as read'}
                  </button>
                )}

                {notification.isRead && <small>Read</small>}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default Notifications
