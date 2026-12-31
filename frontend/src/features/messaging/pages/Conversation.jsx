
import { Fragment, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getMessages, sendMessage, markConversationRead, getConversations } from '../messagingService'
import { useAuth } from '../../../context/AuthContext'
import { subscribeToSocket } from '../../../services/socket'
import './Conversation.css'

function Conversation() {
  const { conversationId } = useParams()
  const { user } = useAuth()

  const [messages, setMessages] = useState([])
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [joined, setJoined] = useState(false)
  const [error, setError] = useState('')

  const [page, setPage] = useState(1)
  const [hasOlder, setHasOlder] = useState(false)
  const [loadingOlder, setLoadingOlder] = useState(false)
  const listRef = useRef(null)
  const lastMessageId = messages.at(-1)?._id

  // Scroll to the bottom when the newest message changes
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight
    }
  }, [lastMessageId, loading])

  // Mark as read on opening, and whenever a new message arrives
  useEffect(() => {
    if (!loading) markConversationRead(conversationId).catch(() => { })
  }, [conversationId, lastMessageId, loading])

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getMessages(conversationId)
        setMessages(data.data.messages)
        setPage(1)
        setHasOlder(data.data.pagination.totalPages > 1)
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

  useEffect(() => {
    let socket = null
    setJoined(false)

    const joinConversation = () => {
      socket.emit('conversation:join', conversationId)
    }

    const handleJoined = (data) => {
      if (data.conversationId === conversationId) {
        setJoined(true)
      }
    }

    const handleNewMessage = ({ message }) => {
      const messageConversationId =
        typeof message.conversation === 'string'
          ? message.conversation
          : message.conversation?._id

      if (messageConversationId !== conversationId) return

      setMessages((previous) =>
        previous.some((item) => item._id === message._id)
          ? previous
          : [...previous, message]
      )
    }

    const handleConversationError = (data) => {
      setError(data.message || 'Unable to join conversation.')
    }

    const detach = () => {
      socket?.off('connect', joinConversation)
      socket?.off('conversation:joined', handleJoined)
      socket?.off('message:new', handleNewMessage)
      socket?.off('conversation:error', handleConversationError)
    }

    // Runs now if the socket exists, or as soon as it's created
    const unsubscribe = subscribeToSocket((nextSocket) => {
      detach()
      socket = nextSocket
      socket.on('connect', joinConversation)
      socket.on('conversation:joined', handleJoined)
      socket.on('message:new', handleNewMessage)
      socket.on('conversation:error', handleConversationError)
      if (socket.connected) joinConversation()
    })

    return () => {
      unsubscribe()
      detach()
    }
  }, [conversationId])

  const handleSendMessage = async (e) => {
    e.preventDefault()

    const trimmedContent = content.trim()

    if (!trimmedContent || sending || !joined) return

    try {
      setSending(true)
      setError('')

      await sendMessage(conversationId, trimmedContent)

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

  const loadOlder = async () => {
    try {
      setLoadingOlder(true)
      setError('')
      const data = await getMessages(conversationId, page + 1)

      setMessages((current) => {
        const ids = new Set(current.map((item) => item._id))
        const older = data.data.messages.filter((item) => !ids.has(item._id))
        return [...older, ...current]
      })
      setPage(page + 1)
      setHasOlder(page + 1 < data.data.pagination.totalPages)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load older messages.')
    } finally {
      setLoadingOlder(false)
    }
  }

  const [otherName, setOtherName] = useState('')

  useEffect(() => {
    getConversations()
      .then((data) => {
        const current = data.data.conversations.find((item) => item._id === conversationId)
        const other = current?.participants.find((person) => person._id !== user?.id)
        setOtherName(other?.name || '')
      })
      .catch(() => { })
  }, [conversationId, user?.id])
  
  if (loading) {
    return <p>Loading messages...</p>
  }

   return (
    <main className="chat-page">
      <header className="chat-header">
        <Link to="/messages" className="chat-back" aria-label="Back to messages">←</Link>
        <span className="chat-avatar" aria-hidden="true">{(otherName || '?').charAt(0).toUpperCase()}</span>
        <div>
          <h1>{otherName || 'Conversation'}</h1>
          <p role="status">{joined ? 'Your Nestly chat' : 'Connecting...'}</p>
        </div>
      </header>

      <div className="chat-list" ref={listRef}>
        {hasOlder && (
          <button type="button" className="chat-older" onClick={loadOlder} disabled={loadingOlder}>
            {loadingOlder ? 'Loading...' : 'Load older messages'}
          </button>
        )}

        {messages.length === 0 && <p className="chat-empty">No messages yet. Say hello!</p>}

        {messages.map((message, index) => {
          const sent = new Date(message.createdAt)
          const newDay = index === 0 ||
            sent.toDateString() !== new Date(messages[index - 1].createdAt).toDateString()
          const own = message.sender === user?.id || message.sender?._id === user?.id

          return (
            <Fragment key={message._id}>
              {newDay && (
                <p className="chat-day">
                  {sent.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              )}
              <div className={`chat-bubble ${own ? 'own' : ''}`}>
                <p>{message.content}</p>
                <time dateTime={message.createdAt}>
                  {sent.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                </time>
              </div>
            </Fragment>
          )
        })}
      </div>

      {error && <p className="chat-error" role="alert">{error}</p>}

      <form className="chat-form" onSubmit={handleSendMessage}>
        <input
          type="text"
          aria-label="Message"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Type a message..."
          maxLength={2000}
          disabled={!joined}
        />
        <button type="submit" disabled={sending || !joined || !content.trim()}>
          {sending ? 'Sending...' : 'Send'}
        </button>
      </form>
    </main>
  )
}

export default Conversation
