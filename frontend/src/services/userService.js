import api from './api'

/**
 * User API service
 */

export const userService = {
  /**
   * Get user profile
   * @returns {Promise} User profile data
   */
  getProfile: async () => {
    const response = await api.get('/users/profile')
    return response.data
  },

  /**
   * Update user profile
   * @param {Object} profileData - Updated profile data
   * @returns {Promise} Updated profile
   */
  updateProfile: async (profileData) => {
    const response = await api.put('/users/profile', profileData)
    return response.data
  },

  /**
   * Update user preferences
   * @param {Object} preferences - User preferences
   * @param {Array} preferences.eventTypes - Preferred event types
   * @param {Array} preferences.difficulty - Preferred difficulty levels
   * @param {Array} preferences.themes - Preferred themes
   * @param {number} preferences.maxDistance - Maximum distance preference
   * @returns {Promise} Updated preferences
   */
  updatePreferences: async (preferences) => {
    const response = await api.put('/users/preferences', preferences)
    return response.data
  },

  /**
   * Save an event to favorites
   * @param {string} eventId - Event ID to save
   * @returns {Promise} Updated saved events list
   */
  saveEvent: async (eventId) => {
    const response = await api.post('/users/events/save', { eventId })
    return response.data
  },

  /**
   * Remove an event from favorites
   * @param {string} eventId - Event ID to unsave
   * @returns {Promise} Updated saved events list
   */
  unsaveEvent: async (eventId) => {
    const response = await api.delete(`/users/events/save/${eventId}`)
    return response.data
  },

  /**
   * Mark attendance for an event
   * @param {string} eventId - Event ID
   * @returns {Promise} Updated attending history
   */
  attendEvent: async (eventId) => {
    const response = await api.post('/users/events/attend', { eventId })
    return response.data
  },

  /**
   * Get recommended events for user
   * @returns {Promise} List of recommended events
   */
  getRecommendations: async () => {
    const response = await api.get('/users/recommendations')
    return response.data
  },
}
