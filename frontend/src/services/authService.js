import api from './api'

const authService = {
  login: async (email, password) => {
    return api.post('/auth/login', { email, password })
  },

  register: async (data) => {
    return api.post('/auth/register', data)
  },

  getCurrentUser: async () => {
    return api.get('/auth/me')
  },

  forgotPassword: async (email) => {
    return api.post('/auth/forgot-password', { email })
  },

  resetPassword: async (data) => {
    return api.post('/auth/reset-password', data)
  },

  updateProfile: async (data) => {
    return api.put('/auth/profile', data)
  },

  changePassword: async (data) => {
    return api.put('/auth/change-password', data)
  },
}

export default authService
