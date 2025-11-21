import api from './api'

/**
 * Authentication API service
 */

export const authService = {
  /**
   * Register a new user
   * @param {Object} userData - User registration data
   * @param {string} userData.name - User's full name
   * @param {string} userData.email - User's email
   * @param {string} userData.password - User's password
   * @param {string} userData.role - User's role (user, corporate, admin)
   * @returns {Promise} Registration response
   */
  register: async (userData) => {
    const response = await api.post('/auth/register', userData)
    return response.data
  },

  /**
   * Login user
   * @param {string} email - User's email
   * @param {string} password - User's password
   * @returns {Promise} Login response with token and user data
   */
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password })
    return response.data
  },

  /**
   * Get current user profile
   * @returns {Promise} Current user data
   */
  getCurrentUser: async () => {
    const response = await api.get('/auth/me')
    return response.data
  },

  /**
   * Logout user (client-side only)
   */
  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  },
}
