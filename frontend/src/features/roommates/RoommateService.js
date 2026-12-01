
import api from '../../services/api'

// Create a roommate profile
export const createRoommateProfile = async (profileData) => {
  const response = await api.post('/roommate-profiles', profileData)
  return response.data
}

// Retrieve the logged-in renter's profile
export const getMyRoommateProfile = async () => {
  const response = await api.get('/roommate-profiles/me')
  return response.data
}

// Update the logged-in renter's profile
export const updateRoommateProfile = async (profileData) => {
  const response = await api.patch('/roommate-profiles', profileData)
  return response.data
}

// Discover other roommate profiles
export const discoverRoommates = async (params = {}) => {
  const response = await api.get('/roommate-profiles/discover', { params })
  return response.data
}
