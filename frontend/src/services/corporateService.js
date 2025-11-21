import api from './api'

/**
 * Corporate API service
 */

export const corporateService = {
  /**
   * Get all events created by the corporate user
   * @returns {Promise} List of corporate events
   */
  getEvents: async () => {
    const response = await api.get('/corporate/events')
    return response.data
  },

  /**
   * Get analytics for a specific event
   * @param {string} eventId - Event ID
   * @returns {Promise} Event analytics data
   */
  getEventAnalytics: async (eventId) => {
    const response = await api.get(`/corporate/events/${eventId}/analytics`)
    return response.data
  },
}
