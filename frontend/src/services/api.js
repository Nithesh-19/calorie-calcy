import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor - attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('calorie-calcy-token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor - unwrap ApiResponse and handle 401
api.interceptors.response.use(
  (response) => {
    if (response.data && typeof response.data === 'object' && 'success' in response.data) {
      // If data is null (e.g. for delete or void endpoints), return full response or true
      return response.data.data !== null && response.data.data !== undefined 
        ? response.data.data 
        : response.data
    }
    return response.data
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('calorie-calcy-token')
      if (
        !window.location.pathname.includes('/login') &&
        !window.location.pathname.includes('/register') &&
        window.location.pathname !== '/'
      ) {
        window.location.href = '/login'
      }
    }

    let message = 'Something went wrong'
    const data = error.response?.data

    if (typeof data === 'string' && data.trim()) {
      message = data
    } else if (data && typeof data === 'object') {
      if (typeof data.message === 'string' && data.message.trim()) {
        message = data.message
      } else if (typeof data.error === 'string' && data.error.trim()) {
        message = data.error
      } else if (data.message && typeof data.message === 'object') {
        message = data.message.message || data.message.code || JSON.stringify(data.message)
      } else if (data.error && typeof data.error === 'object') {
        message = data.error.message || data.error.code || JSON.stringify(data.error)
      } else if (data.code && typeof data.code === 'string') {
        message = `${data.code}: ${data.message || 'Service unavailable'}`
      } else {
        message = JSON.stringify(data)
      }
    } else if (typeof error.message === 'string' && error.message.trim()) {
      message = error.message
    }

    return Promise.reject({
      message: String(message || 'Unable to connect to service. Please check your network or server status.'),
      status: error.response?.status,
      code: error.code || error.response?.data?.code,
    })
  }
)

export default api
