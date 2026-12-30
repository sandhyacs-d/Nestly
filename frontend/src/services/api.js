import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    Accept: 'application/json',
  },
  timeout: 15000,
})

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('nestly_token')

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const token = localStorage.getItem('nestly_token')
    const sentToken = error.config?.headers?.Authorization

    // Only react when the current token was rejected, not a failed login
    if (
      error.response?.status === 401 &&
      token &&
      sentToken === `Bearer ${token}` &&
      error.config.url !== '/auth/login' &&
      error.response.data?.message !== 'Current password is incorrect'
    ) {
      sessionStorage.setItem('nestly_session_expired', 'true')
      window.dispatchEvent(new Event('nestly:session-expired'))
    }

    return Promise.reject(error)
  }
)

export default api