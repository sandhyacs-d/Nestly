
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import { getConversations } from '../messagingService'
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
                <h3>
                  {otherParticipant?.name || 'Unknown user'}
                </h3>

                <p>
                  Conversation started with{' '}
                  {otherParticipant?.name || 'another user'}
                </p>

                <small>
                  {new Date(
                    conversation.updatedAt
                  ).toLocaleDateString()}
                </small>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default Inbox
