
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  getNotifications,
  markNotificationAsRead,
} from '../notificationService'
import { subscribeToSocket } from '../../../services/socket'
import { useNotifications } from '../../../context/NotificationContext'
import './Notifications.css'

function Notifications() {
  const navigate = useNavigate()
  const { markAsRead, unreadCount } = useNotifications()

  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getNotifications()
        setNotifications(data.data.notifications)
        setHasMore(data.pagination.totalPages > 1)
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
    let socket = null

    const handleNewNotification = ({ notification }) => {
      setNotifications((previous) =>
        previous.some((item) => item._id === notification._id)
          ? previous
          : [notification, ...previous]
      )
    }

    const unsubscribe = subscribeToSocket((nextSocket) => {
      socket?.off('notification:new', handleNewNotification)
      socket = nextSocket
      socket.on('notification:new', handleNewNotification)
    })

    return () => {
      unsubscribe()
      socket?.off('notification:new', handleNewNotification)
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

  const loadMore = async () => {
    try {
      setLoadingMore(true)
      setError('')
      const data = await getNotifications(page + 1)

      setNotifications((current) => {
        // New arrivals shift the pages, so skip any we already have
        const ids = new Set(current.map((item) => item._id))
        return [...current, ...data.data.notifications.filter((item) => !ids.has(item._id))]
      })
      setPage(page + 1)
      setHasMore(page + 1 < data.pagination.totalPages)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load older notifications.')
    } finally {
      setLoadingMore(false)
    }
  }
  const getNotificationPath = (notification) => {
    const enquiryId =
      notification.relatedEnquiry?._id ||
      notification.relatedEnquiry

    const roommateRequestId =
      notification.relatedRoommateRequest?._id ||
      notification.relatedRoommateRequest

    if (notification.type === 'enquiry_received' && enquiryId) {
      return `/enquiries/received?enquiryId=${enquiryId}`
    }

    if (notification.type === 'enquiry_updated' && enquiryId) {
      return `/enquiries/sent?enquiryId=${enquiryId}`
    }

    if (
      notification.type === 'roommate_request' &&
      roommateRequestId
    ) {
      return `/roommate-requests?requestId=${roommateRequestId}`
    }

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
    <main className="notifications-page">
      <div className="notifications-decoration decoration-one" />
      <div className="notifications-decoration decoration-two" />

      <div className="notifications-content">
        <header className="notifications-header">
          <div className="notifications-heading">
            <span className="notifications-eyebrow">
              A LITTLE SOMETHING FOR YOU
            </span>

            <h1>
              Your <span>notifications.</span>
            </h1>

            <p>
              Here's what's happening around your Nestly.
            </p>
          </div>

          <div className="notifications-unread-count">
            <span>{unreadCount}</span>
            {unreadCount === 1 ? 'unread update' : 'unread updates'}
          </div>
        </header>

        <section className="notifications-section">
          <div className="notifications-section-heading">
            <div>
              <span className="notifications-section-eyebrow">
                YOUR ACTIVITY
              </span>
              <h2>Recent updates</h2>
            </div>

            <span className="notifications-count">
              {notifications.length} shown
            </span>
          </div>

          {error && (
            <p className="notifications-error" role="alert">
              {error}
            </p>
          )}

          {loading ? (
            <div className="notifications-empty">
              <span className="empty-notification-icon">✧</span>
              <h2>Just a moment...</h2>
              <p>Gathering your latest updates.</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="notifications-empty">
              <span className="empty-notification-icon">♡</span>
              <h2>You're all caught up!</h2>
              <p>
                Nothing new for now. Your future updates will find
                their way here.
              </p>
            </div>
          ) : (
            <div className="notification-list">
              {notifications.map((notification) => {
                const navigationPath =
                  getNotificationPath(notification)

                const isUpdating =
                  updatingId === notification._id

                const isRoommateNotification =
                  notification.type?.startsWith('roommate')

                return (
                  <article
                    key={notification._id}
                    className={`notification-item ${notification.isRead ? 'read' : 'unread'
                      }`}
                  >
                    <div className="notification-icon">
                      {isRoommateNotification ? '⌂' : '♡'}
                    </div>

                    <div className="notification-details">
                      <button
                        type="button"
                        className="notification-open"
                        onClick={() =>
                          handleNotificationClick(notification)
                        }
                        disabled={!navigationPath || isUpdating}
                      >
                        {notification.message}
                      </button>

                      <div className="notification-meta">
                        <span>
                          {new Date(
                            notification.createdAt
                          ).toLocaleString()}
                        </span>

                        {!notification.isRead && (
                          <span className="notification-new-label">
                            NEW
                          </span>
                        )}

                        {notification.isRead && (
                          <span className="notification-read-label">
                            READ
                          </span>
                        )}
                      </div>
                    </div>

                    {!notification.isRead && (
                      <button
                        type="button"
                        className="notification-mark-button"
                        onClick={() =>
                          handleMarkAsRead(notification._id)
                        }
                        disabled={isUpdating}
                      >
                        {isUpdating ? (
                          'Updating...'
                        ) : (
                          <>
                            <span>✓</span> Mark as read
                          </>
                        )}
                      </button>
                    )}
                  </article>
                )
              })}
            </div>
          )}

          {hasMore && (
            <button type="button" className="notifications-more" onClick={loadMore} disabled={loadingMore}>
              {loadingMore ? 'Loading...' : 'Load older notifications'}
            </button>
          )}
        </section>

        <div className="notifications-footer">
          <span>♡</span>
          <p>A little update makes a home feel closer.</p>
        </div>
      </div>
    </main>
  )
}

export default Notifications
