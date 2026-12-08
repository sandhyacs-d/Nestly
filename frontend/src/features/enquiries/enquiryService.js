
import api from '../../services/api'

// Submit a property enquiry
export const createEnquiry = async (propertyId, message) => {
  const response = await api.post(`/enquiries/${propertyId}`, {
    message
  })

  return response.data
}

// Get enquiries sent by the renter
export const getSentEnquiries = async () => {
  const response = await api.get('/enquiries/sent')

  return response.data
}

// Get enquiries received by the owner
export const getReceivedEnquiries = async () => {
  const response = await api.get('/enquiries/received')

  return response.data
}

// Update an enquiry's status
export const updateEnquiryStatus = async (enquiryId, status) => {
  const response = await api.patch(`/enquiries/${enquiryId}/status`, {
    status
  })

  return response.data
}
