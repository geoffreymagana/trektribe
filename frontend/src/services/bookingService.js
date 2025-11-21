import api from './api'

/**
 * Booking API service
 */

export const bookingService = {
  /**
   * Create a new booking
   * @param {Object} bookingData - Booking data
   * @param {string} bookingData.eventId - Event ID
   * @param {number} bookingData.quantity - Number of tickets
   * @param {number} bookingData.totalAmount - Total amount
   * @returns {Promise} Created booking
   */
  createBooking: async (bookingData) => {
    const response = await api.post('/bookings', bookingData)
    return response.data
  },

  /**
   * Get user's bookings
   * @returns {Promise} List of user bookings
   */
  getUserBookings: async () => {
    const response = await api.get('/bookings')
    return response.data
  },

  /**
   * Get single booking by ID
   * @param {string} bookingId - Booking ID
   * @returns {Promise} Booking details
   */
  getBookingById: async (bookingId) => {
    const response = await api.get(`/bookings/${bookingId}`)
    return response.data
  },

  /**
   * Update payment status (webhook endpoint)
   * @param {string} bookingId - Booking ID
   * @param {Object} paymentData - Payment status data
   * @returns {Promise} Updated booking
   */
  updatePaymentStatus: async (bookingId, paymentData) => {
    const response = await api.patch(`/bookings/${bookingId}/payment`, paymentData)
    return response.data
  },

  /**
   * Cancel a booking
   * @param {string} bookingId - Booking ID
   * @returns {Promise} Cancellation confirmation
   */
  cancelBooking: async (bookingId) => {
    const response = await api.delete(`/bookings/${bookingId}`)
    return response.data
  },

  /**
   * Get bookings for a specific event (organizer only)
   * @param {string} eventId - Event ID
   * @returns {Promise} List of event bookings
   */
  getEventBookings: async (eventId) => {
    const response = await api.get(`/bookings/event/${eventId}`)
    return response.data
  },
}
