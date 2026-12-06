
import {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react'
import { useAuth } from './AuthContext'
import { getUnreadNotificationCount } from '../features/notifications/notificationService'
import { getSocket } from '../services/socket'

const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    if (!isAuthenticated) {
      setUnreadCount(0)
      return
    }

    const fetchUnreadCount = async () => {
      try {
        const data = await getUnreadNotificationCount()
        setUnreadCount(data.data.unreadCount)
      } catch (error) {
        console.error('Failed to fetch unread notifications:', error)
      }
    }

    fetchUnreadCount()

    const socket = getSocket()

    if (!socket) return

    const handleNewNotification = () => {
      setUnreadCount((previous) => previous + 1)
    }

    socket.on('notification:new', handleNewNotification)

    return () => {
      socket.off('notification:new', handleNewNotification)
    }
  }, [isAuthenticated])

  const markAsRead = () => {
    setUnreadCount((previous) => Math.max(0, previous - 1))
  }

  return (
    <NotificationContext.Provider
      value={{ unreadCount, setUnreadCount, markAsRead }}
    >
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  return useContext(NotificationContext)
}
