import axios from 'axios'

const CART_SESSION_KEY = 'pulse_cart_session'
const AUTH_TOKEN_KEY = 'pulse_auth_token'

export function getCartSessionId() {
  let sid = localStorage.getItem(CART_SESSION_KEY)
  if (!sid) {
    sid = crypto.randomUUID ? crypto.randomUUID() : `sess-${Date.now()}-${Math.random().toString(36).slice(2)}`
    localStorage.setItem(CART_SESSION_KEY, sid)
  }
  return sid
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(AUTH_TOKEN_KEY, token)
  } else {
    localStorage.removeItem(AUTH_TOKEN_KEY)
  }
}

export function getAuthToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY)
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
})

api.interceptors.request.use((config) => {
  config.headers['X-Cart-Session'] = getCartSessionId()
  const token = getAuthToken()
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => {
    const contentType = response.headers?.['content-type'] || ''
    const isHtmlFallback =
      contentType.includes('text/html') ||
      (typeof response.data === 'string' && response.data.trimStart().startsWith('<'))
    if (isHtmlFallback) {
      return Promise.reject(
        Object.assign(new Error('Unexpected HTML response from API endpoint.'), {
          friendlyMessage: 'Backend API is unavailable. Please ensure the PULSE API server is configured and running.',
        })
      )
    }
    const newSession = response.headers['x-cart-session']
    if (newSession) {
      localStorage.setItem(CART_SESSION_KEY, newSession)
    }
    return response
  },
  (error) => {
    const isBackendDown =
      !error.response ||
      ((error.response.status === 500 || error.response.status === 502 || error.response.status === 504) &&
        !error.response.data?.message)
    const message = isBackendDown
      ? 'Unable to reach the PULSE backend server on port 8080. Ensure Spring Boot is running.'
      : error.response?.data?.message || 'Unable to complete request. Please try again.'
    return Promise.reject(Object.assign(error, { friendlyMessage: message }))
  }
)

export default api

