
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import { getConversations, onInboxChange } from '../messagingService'
import './Inbox.css'

function Inbox() {
  const { user } = useAuth()

  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getConversations()
        setConversations(data.data.conversations)
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Failed to load conversations.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchConversations()
  }, [])



  const getOtherParticipant = (conversation) => {
    return conversation.participants.find(
      (participant) => participant._id !== user?.id
    )
  }

  useEffect(() => onInboxChange(() => {
    getConversations()
      .then((data) => setConversations(data.data.conversations))
      .catch(() => { })
  }), [])

  if (loading) {
    return <p>Loading conversations...</p>
  }

  if (error) {
    return <p>{error}</p>
  }

  return (
    <div className="inbox-page">
      <h1>Messages</h1>

      {conversations.length === 0 ? (
        <p>You don't have any conversations yet.</p>
      ) : (
        <div className="conversation-list">
          {conversations.map((conversation) => {
            const otherParticipant = getOtherParticipant(conversation)

            return (
              <Link
                to={`/messages/${conversation._id}`}
                className="conversation-item"
                key={conversation._id}
              >
                <span className="inbox-avatar" aria-hidden="true">
                  {(otherParticipant?.name || '?').charAt(0).toUpperCase()}
                </span>
                <div className="inbox-text">
                  <h3>{otherParticipant?.name || 'Unknown user'}</h3>
                  <p>
                    {conversation.lastMessage
                      ? `${conversation.lastMessage.sender === user?.id ? 'You: ' : ''}${conversation.lastMessage.content}`
                      : 'Say hello!'}
                  </p>
                </div>
                <div className="inbox-meta">
                  <small>{new Date(conversation.lastMessage?.createdAt || conversation.updatedAt).toLocaleDateString()}</small>
                  {conversation.unreadCount > 0 && (
                    <span className="inbox-badge" aria-label={`${conversation.unreadCount} unread messages`}>
                      {conversation.unreadCount}
                    </span>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default Inbox
