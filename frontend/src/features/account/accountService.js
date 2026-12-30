import api from '../../services/api'

export const updateProfile = async (profile) => {
  const response = await api.patch('/users/me', profile)
  return response.data
}

export const changePassword = async (passwords) => {
  const response = await api.patch('/users/me/password', passwords)
  return response.data
}

export const deactivateAccount = async () => {
  const response = await api.patch('/users/me/status')
  return response.data
}