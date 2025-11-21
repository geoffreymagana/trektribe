import api from './api'

/**
 * Event API service
 */

export const eventService = {
  /**
   * Get list of events with optional filters
   * @param {Object} filters - Filter parameters
   * @param {string} filters.eventType - Type of event (hike, marathon, etc.)
   * @param {string} filters.difficulty - Difficulty level
   * @param {string} filters.theme - Event theme
   * @param {boolean} filters.snacksAvailable - Whether snacks are available
   * @param {number} filters.page - Page number for pagination
   * @param {number} filters.limit - Number of items per page
   * @returns {Promise} List of events
   */
  getEvents: async (filters = {}) => {
    const response = await api.get('/events', { params: filters })
    return response.data
  },

  /**
   * Get single event by ID
   * @param {string} eventId - Event ID
   * @returns {Promise} Event details
   */
  getEventById: async (eventId) => {
    const response = await api.get(`/events/${eventId}`)
    return response.data
  },

  /**
   * Get nearby events based on coordinates
   * @param {number} latitude - Latitude coordinate
   * @param {number} longitude - Longitude coordinate
   * @param {number} radius - Search radius in kilometers
   * @returns {Promise} List of nearby events
   */
  getNearbyEvents: async (latitude, longitude, radius = 50) => {
    const response = await api.get('/events/nearby', {
      params: { latitude, longitude, radius },
    })
    return response.data
  },

  /**
   * Create a new event (corporate/admin only)
   * @param {Object} eventData - Event data
   * @returns {Promise} Created event
   */
  createEvent: async (eventData) => {
    const response = await api.post('/events', eventData)
    return response.data
  },

  /**
   * Update an existing event
   * @param {string} eventId - Event ID
   * @param {Object} updates - Updated event data
   * @returns {Promise} Updated event
   */
  updateEvent: async (eventId, updates) => {
    const response = await api.put(`/events/${eventId}`, updates)
    return response.data
  },

  /**
   * Delete an event
   * @param {string} eventId - Event ID
   * @returns {Promise} Deletion confirmation
   */
  deleteEvent: async (eventId) => {
    const response = await api.delete(`/events/${eventId}`)
    return response.data
  },
}
