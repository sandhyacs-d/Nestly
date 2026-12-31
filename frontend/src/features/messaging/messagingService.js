
import api from '../../services/api'
import { subscribeToSocket } from '../../services/socket'

// Get all conversations for the logged-in user
export const getConversations = async () => {
  const response = await api.get('/conversations')
  return response.data
}

// Create or retrieve a conversation from an accepted roommate request
export const createConversation = async (requestId) => {
  const response = await api.post(`/conversations/${requestId}`)
  return response.data
}

// Get messages from a conversation
export const getMessages = async (conversationId, page = 1, limit = 20) => {
  const response = await api.get(
    `/conversations/${conversationId}/messages`,
    {
      params: { page, limit, order: 'latest' }
    }
  )
  return response.data
}

// Send a message
export const sendMessage = async (conversationId, content) => {
  const response = await api.post(
    `/conversations/${conversationId}/messages`,
    { content }
  )
  return response.data
}

export const markConversationRead = async (conversationId) => {
  await api.patch(`/conversations/${conversationId}/read`)
  window.dispatchEvent(new Event('nestly:inbox-changed'))
}

// Runs the callback when a message arrives or a chat is read
export const onInboxChange = (callback) => {
  let socket = null
  window.addEventListener('nestly:inbox-changed', callback)

  const unsubscribe = subscribeToSocket((nextSocket) => {
    socket?.off('inbox:updated', callback)
    socket = nextSocket
    socket.on('inbox:updated', callback)
  })

  return () => {
    unsubscribe()
    socket?.off('inbox:updated', callback)
    window.removeEventListener('nestly:inbox-changed', callback)
  }
}