import axios from 'axios'

const TOKEN_KEY = 'sb_token'
const USER_KEY = 'sb_user'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}
export function setToken(t) {
  if (t) localStorage.setItem(TOKEN_KEY, t)
  else localStorage.removeItem(TOKEN_KEY)
}
export function getStoredUser() {
  const raw = localStorage.getItem(USER_KEY)
  try { return raw ? JSON.parse(raw) : null } catch { return null }
}
export function setStoredUser(u) {
  if (u) localStorage.setItem(USER_KEY, JSON.stringify(u))
  else localStorage.removeItem(USER_KEY)
}

export const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
})

api.interceptors.request.use((config) => {
  const t = getToken()
  if (t) config.headers.Authorization = `Bearer ${t}`
  return config
})

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err?.response?.status === 401) {
      // token expired or invalid — clear and bounce to appropriate login
      const path = window.location.pathname
      setToken(null)
      setStoredUser(null)
      if (path.startsWith('/admin') || path.startsWith('/org')) {
        if (!path.includes('/login')) window.location.href = '/staff/login'
      } else if (path.startsWith('/gate')) {
        if (path !== '/gate/login') window.location.href = '/gate/login'
      } else if (
        path.startsWith('/checkout') ||
        path.startsWith('/my-') ||
        path.startsWith('/notifications') ||
        path.startsWith('/orders')
      ) {
        if (!path.includes('/login')) window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  }
)

export function apiError(err, fallback = 'Something went wrong, sister.') {
  return err?.response?.data?.error || err?.message || fallback
}
