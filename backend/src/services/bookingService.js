import Booking from '../models/Booking.js';
import Event from '../models/Event.js';
import User from '../models/User.js';

/**
 * Create a new booking with event validation
 * @param {string} userId - User ID making the booking
 * @param {string} eventId - Event ID to book
 * @param {number} quantity - Number of tickets
 * @param {number} totalAmount - Total amount for the booking
 * @returns {Promise<Object>} Created booking object
 */
export const createBooking = async (userId, eventId, quantity, totalAmount) => {
  // Verify user exists
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  // Verify event exists
  const event = await Event.findById(eventId);
  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    error.code = 'EVENT_NOT_FOUND';
    throw error;
  }

  // Check if event is in the future
  if (event.eventDate < new Date()) {
    const error = new Error('Cannot book past events');
    error.statusCode = 400;
    error.code = 'EVENT_PAST';
    throw error;
  }

  // Check if event has space for the requested quantity
  if (event.maxParticipants) {
    const availableSpots = event.maxParticipants - event.currentParticipants;
    if (availableSpots < quantity) {
      const error = new Error(`Only ${availableSpots} spots available`);
      error.statusCode = 400;
      error.code = 'INSUFFICIENT_CAPACITY';
      throw error;
    }
  }

  // Check if user already has a booking for this event
  const existingBooking = await Booking.findOne({ event: eventId, user: userId });
  if (existingBooking) {
    const error = new Error('You already have a booking for this event');
    error.statusCode = 409;
    error.code = 'BOOKING_EXISTS';
    throw error;
  }

  // Create booking
  const booking = await Booking.create({
    event: eventId,
    user: userId,
    quantity,
    totalAmount
  });

  // Populate event and user details
  await booking.populate('event');
  await booking.populate('user', 'name email');

  return booking;
};

/**
 * Get single booking by ID
 * @param {string} bookingId - Booking ID
 * @returns {Promise<Object>} Booking object
 */
export const getBookingById = async (bookingId) => {
  const booking = await Booking.findById(bookingId)
    .populate('event')
    .populate('user', 'name email');

  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    error.code = 'BOOKING_NOT_FOUND';
    throw error;
  }

  return booking;
};

/**
 * Get all bookings for a user
 * @param {string} userId - User ID
 * @param {Object} filters - Optional filters (paymentStatus, upcoming/past)
 * @returns {Promise<Array>} Array of booking objects
 */
export const getUserBookings = async (userId, filters = {}) => {
  const query = { user: userId };

  // Filter by payment status
  if (filters.paymentStatus) {
    query.paymentStatus = filters.paymentStatus;
  }

  const bookings = await Booking.find(query)
    .populate('event')
    .populate('user', 'name email')
    .sort({ createdAt: -1 });

  // Filter by upcoming/past events if specified
  if (filters.timeFilter === 'upcoming') {
    return bookings.filter(booking => booking.event.eventDate >= new Date());
  } else if (filters.timeFilter === 'past') {
    return bookings.filter(booking => booking.event.eventDate < new Date());
  }

  return bookings;
};

/**
 * Get all bookings for an event (organizer view with authorization)
 * @param {string} eventId - Event ID
 * @param {string} userId - User ID requesting the bookings (must be organizer or admin)
 * @returns {Promise<Array>} Array of booking objects
 */
export const getEventBookings = async (eventId, userId) => {
  // Verify event exists
  const event = await Event.findById(eventId);
  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    error.code = 'EVENT_NOT_FOUND';
    throw error;
  }

  // Verify user is authorized (event creator or admin)
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  if (event.createdBy.toString() !== userId && user.role !== 'admin') {
    const error = new Error('Not authorized to view bookings for this event');
    error.statusCode = 403;
    error.code = 'UNAUTHORIZED';
    throw error;
  }

  // Get all bookings for the event
  const bookings = await Booking.find({ event: eventId })
    .populate('user', 'name email')
    .sort({ createdAt: -1 });

  return bookings;
};

/**
 * Update payment status for a booking (webhook integration)
 * @param {string} bookingId - Booking ID
 * @param {string} status - New payment status
 * @param {string} transactionId - Transaction ID from payment provider
 * @returns {Promise<Object>} Updated booking object
 */
export const updatePaymentStatus = async (bookingId, status, transactionId = null) => {
  const booking = await Booking.findById(bookingId);

  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    error.code = 'BOOKING_NOT_FOUND';
    throw error;
  }

  // Update payment status
  booking.paymentStatus = status;
  if (transactionId) {
    booking.transactionId = transactionId;
  }

  await booking.save();

  // If payment is completed, update event participant count
  if (status === 'completed' && booking.paymentStatus !== 'completed') {
    const event = await Event.findById(booking.event);
    if (event) {
      event.currentParticipants += booking.quantity;
      await event.save();
    }
  }

  // Populate details before returning
  await booking.populate('event');
  await booking.populate('user', 'name email');

  return booking;
};

/**
 * Cancel a booking with refund logic
 * @param {string} bookingId - Booking ID
 * @param {string} userId - User ID requesting cancellation
 * @returns {Promise<Object>} Cancelled booking object
 */
export const cancelBooking = async (bookingId, userId) => {
  const booking = await Booking.findById(bookingId)
    .populate('event');

  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    error.code = 'BOOKING_NOT_FOUND';
    throw error;
  }

  // Verify user owns the booking or is admin
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  if (booking.user.toString() !== userId && user.role !== 'admin') {
    const error = new Error('Not authorized to cancel this booking');
    error.statusCode = 403;
    error.code = 'UNAUTHORIZED';
    throw error;
  }

  // Check if booking can be cancelled
  if (!booking.canBeCancelled()) {
    const error = new Error('Booking cannot be cancelled');
    error.statusCode = 400;
    error.code = 'CANNOT_CANCEL';
    throw error;
  }

  // Update payment status to refunded if it was completed
  if (booking.paymentStatus === 'completed') {
    booking.paymentStatus = 'refunded';
    
    // Decrease event participant count
    const event = await Event.findById(booking.event);
    if (event) {
      event.currentParticipants = Math.max(0, event.currentParticipants - booking.quantity);
      await event.save();
    }
  } else {
    // If payment was pending, just mark as failed
    booking.paymentStatus = 'failed';
  }

  await booking.save();

  // Populate user details before returning
  await booking.populate('user', 'name email');

  return booking;
};
