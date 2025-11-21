import api from './api'

/**
 * Review API service
 */

export const reviewService = {
  /**
   * Create a new review
   * @param {Object} reviewData - Review data
   * @param {string} reviewData.eventId - Event ID
   * @param {number} reviewData.rating - Rating (1-5)
   * @param {string} reviewData.comment - Review comment
   * @returns {Promise} Created review
   */
  createReview: async (reviewData) => {
    const response = await api.post('/reviews', reviewData)
    return response.data
  },

  /**
   * Get reviews for a specific event
   * @param {string} eventId - Event ID
   * @param {number} page - Page number for pagination
   * @param {number} limit - Number of reviews per page
   * @returns {Promise} List of event reviews
   */
  getEventReviews: async (eventId, page = 1, limit = 10) => {
    const response = await api.get(`/reviews/event/${eventId}`, {
      params: { page, limit },
    })
    return response.data
  },

  /**
   * Get reviews by a specific user
   * @param {string} userId - User ID
   * @returns {Promise} List of user reviews
   */
  getUserReviews: async (userId) => {
    const response = await api.get(`/reviews/user/${userId}`)
    return response.data
  },

  /**
   * Update a review
   * @param {string} reviewId - Review ID
   * @param {Object} updates - Updated review data
   * @returns {Promise} Updated review
   */
  updateReview: async (reviewId, updates) => {
    const response = await api.put(`/reviews/${reviewId}`, updates)
    return response.data
  },

  /**
   * Delete a review
   * @param {string} reviewId - Review ID
   * @returns {Promise} Deletion confirmation
   */
  deleteReview: async (reviewId) => {
    const response = await api.delete(`/reviews/${reviewId}`)
    return response.data
  },
}
