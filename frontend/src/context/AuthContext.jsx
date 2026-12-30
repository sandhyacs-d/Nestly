
import { createContext, useContext, useState, useEffect } from 'react'
import { loginUser, reactivateAccount } from '../features/auth/authService'
import {
  connectSocket,
  disconnectSocket
} from '../services/socket'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('nestly_user')

    try {
      return storedUser ? JSON.parse(storedUser) : null
    } catch {
      return null
    }
  })

  const [token, setToken] = useState(
    () => localStorage.getItem('nestly_token')
  )

  useEffect(() => {
    if (token) {
      connectSocket(token)
    } else {
      disconnectSocket()
    }

    return () => {
      disconnectSocket()
    }
  }, [token])

  const startSession = (data) => {
    sessionStorage.removeItem('nestly_session_expired')
    sessionStorage.removeItem('nestly_login_notice')

    localStorage.setItem('nestly_token', data.token)
    localStorage.setItem('nestly_user', JSON.stringify(data.user))

    setToken(data.token)
    setUser(data.user)

    return data
  }

  const login = async (credentials) => startSession(await loginUser(credentials))

  const reactivate = async (credentials) => startSession(await reactivateAccount(credentials))



  const logout = () => {
    localStorage.removeItem('nestly_token')
    localStorage.removeItem('nestly_user')

    setToken(null)
    setUser(null)

    disconnectSocket()
  }

  const updateUser = (nextUser) => {
    localStorage.setItem('nestly_user', JSON.stringify(nextUser))
    setUser(nextUser)
  }

  useEffect(() => {
    window.addEventListener('nestly:session-expired', logout)
    return () => window.removeEventListener('nestly:session-expired', logout)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token),
        login,
        logout,
        updateUser,
        reactivate
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
