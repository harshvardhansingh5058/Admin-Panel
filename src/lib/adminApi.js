'use client'

import axios from 'axios'

// ── Token helpers ─────────────────────────────────────────────────────────────
export const TOKEN_KEY = 'admin_token'

export function getToken() {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(TOKEN_KEY)
}

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
  // Set globally so ALL axios calls (including plain axios) send the token
  axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
  delete axios.defaults.headers.common['Authorization']
}

// Call this on app load to restore token from localStorage into axios defaults
export function initAuthHeader() {
  const token = getToken()
  if (token) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
  }
}

// ── Configured axios instance (for auth routes: login, register) ──────────────
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_AUTH_API_BASE || 'http://localhost:8000/api/admin/auth',
  headers: { 'Content-Type': 'application/json' },
})

// On 401 → redirect to /auth
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      clearToken()
      window.location.href = '/auth'
    }
    return Promise.reject(err)
  }
)

export default api

// ── Configured axios instance (for protected admin routes: profile, etc.) ─────
// baseURL matches backend: server.use('/api/admin/auth', route)
export const adminApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_ADMIN_API_BASE || 'http://localhost:8000/api/admin/auth',
  headers: { 'Content-Type': 'application/json' },
})

// Auto-attach Bearer token on every request
adminApi.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`
  }
  return config
})

// On 401 → clear token and redirect to login
adminApi.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      clearToken()
      window.location.href = '/auth'
    }
    return Promise.reject(err)
  }
)

