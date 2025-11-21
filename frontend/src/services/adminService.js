import api from './api'

/**
 * Admin API service
 */

export const adminService = {
  /**
   * Get all users with optional filters
   * @param {Object} filters - Filter parameters
   * @param {string} filters.role - Filter by role
   * @param {string} filters.accountStatus - Filter by account status
   * @returns {Promise} List of users
   */
  getUsers: async (filters = {}) => {
    const response = await api.get('/admin/users', { params: filters })
    return response.data
  },

  /**
   * Suspend a user account
   * @param {string} userId - User ID to suspend
   * @param {string} reason - Reason for suspension
   * @returns {Promise} Updated user data
   */
  suspendUser: async (userId, reason) => {
    const response = await api.patch(`/admin/users/${userId}/suspend`, {
      reason,
    })
    return response.data
  },

  /**
   * Get all events (admin view)
   * @param {Object} filters - Filter parameters
   * @returns {Promise} List of events
   */
  getEvents: async (filters = {}) => {
    const response = await api.get('/admin/events', { params: filters })
    return response.data
  },

  /**
   * Approve an event
   * @param {string} eventId - Event ID to approve
   * @returns {Promise} Updated event data
   */
  approveEvent: async (eventId) => {
    const response = await api.patch(`/admin/events/${eventId}/approve`)
    return response.data
  },

  /**
   * Remove an event
   * @param {string} eventId - Event ID to remove
   * @param {string} reason - Reason for removal
   * @returns {Promise} Deletion confirmation
   */
  removeEvent: async (eventId, reason) => {
    const response = await api.delete(`/admin/events/${eventId}`, {
      data: { reason },
    })
    return response.data
  },

  /**
   * Get platform analytics
   * @returns {Promise} Platform statistics
   */
  getAnalytics: async () => {
    const response = await api.get('/admin/analytics')
    return response.data
  },
}
