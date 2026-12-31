
import api from '../../services/api'

export const sendRoommateRequest = async (recipientId, message) => {
  const response = await api.post(
    `/roommate-requests/${recipientId}`,
    message ? { message } : {}
  )

  return response.data
}

export const getReceivedRoommateRequests = async () => {
  const response = await api.get('/roommate-requests/received')
  return response.data
}

export const getSentRoommateRequests = async () => {
  const response = await api.get('/roommate-requests/sent')
  return response.data
}

export const updateRoommateRequestStatus = async (requestId, status) => {
  const response = await api.patch(
    `/roommate-requests/${requestId}/status`,
    { status }
  )

  return response.data
}

export const cancelRoommateRequest = async (requestId) => {
  const response = await api.delete(
    `/roommate-requests/${requestId}`
  )

  return response.data
}

export const getSenderProfile = async (requestId) => {
  const response = await api.get(`/roommate-requests/${requestId}/sender-profile`)
  return response.data
}
