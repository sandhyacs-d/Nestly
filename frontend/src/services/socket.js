
import { io } from 'socket.io-client'

const SOCKET_URL = new URL(import.meta.env.VITE_API_BASE_URL).origin

let socket = null
const socketListeners = new Set()

const notifySocketListeners = () => {
  socketListeners.forEach((listener) => listener(socket))
}

export const subscribeToSocket = (listener) => {
  socketListeners.add(listener)

  if (socket) {
    listener(socket)
  }

  return () => {
    socketListeners.delete(listener)
  }
}

export const connectSocket = (token) => {
  if (!token) return null

  if (socket) {
    if (socket.auth?.token !== token) {
      socket.disconnect()
      socket = null
    } else {
      if (!socket.connected) socket.connect()
      return socket
    }
  }

  socket = io(SOCKET_URL, {
    auth: { token },
    transports: ['websocket', 'polling'],
    autoConnect: true
  })

  notifySocketListeners()

  return socket
}

export const getSocket = () => socket

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}
