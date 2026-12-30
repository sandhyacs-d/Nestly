
import api from '../../services/api'

export const registerUser = async (userData) => {
  const response = await api.post('/auth/register', userData)

  return response.data
}

export const loginUser = async (credentials) => {
  const response = await api.post('/auth/login', credentials)

  return response.data
}

export const reactivateAccount = async (credentials) => {
  const response = await api.post('/users/me/reactivate', credentials)
  return response.data
}