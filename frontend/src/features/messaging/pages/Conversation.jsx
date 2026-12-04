

import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getMessages, sendMessage } from '../messagingService'
import { useAuth } from '../../../context/AuthContext'

function Conversation() {
  const { conversationId } = useParams()
  const { user } = useAuth()

  const [messages, setMessages] = useState([])
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getMessages(conversationId)
        setMessages(data.data.messages)
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Failed to load messages.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchMessages()
  }, [conversationId])

  const handleSendMessage = async (e) => {
    e.preventDefault()

    const trimmedContent = content.trim()

    if (!trimmedContent || sending) return

    try {
      setSending(true)
      setError('')

      const data = await sendMessage(conversationId, trimmedContent)

      setMessages((previousMessages) => [
        ...previousMessages,
        data.data.message
      ])

      setContent('')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to send message.'
      )
    } finally {
      setSending(false)
    }
  }

  if (loading) {
    return <p>Loading messages...</p>
  }

  return (
    <div className="conversation-page">
      <h1>Conversation</h1>

      <div className="message-list">
        {messages.length === 0 ? (
          <p>No messages yet. Start the conversation!</p>
        ) : (
          messages.map((message) => {
            const isOwnMessage =
              message.sender === user?._id ||
              message.sender?._id === user?._id

            return (
              <div
                key={message._id}
                className={`message ${
                  isOwnMessage ? 'own-message' : 'other-message'
                }`}
              >
                <p>{message.content}</p>

                <small>
                  {new Date(message.createdAt).toLocaleString()}
                </small>
              </div>
            )
          })
        )}
      </div>

      {error && <p>{error}</p>}

      <form onSubmit={handleSendMessage}>
        <input
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Type a message..."
          maxLength={2000}
        />

        <button type="submit" disabled={sending || !content.trim()}>
          {sending ? 'Sending...' : 'Send'}
        </button>
      </form>
    </div>
  )
}

export default Conversation
