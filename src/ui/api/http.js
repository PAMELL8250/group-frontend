import axios from 'axios'
import { loadAuth } from '../auth/authStorage'

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
})

http.interceptors.request.use((config) => {
  const { token } = loadAuth()
  if (token) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Backend envelope: { success, message, data }
