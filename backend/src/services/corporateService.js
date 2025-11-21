import Event from '../models/Event.js';
import Booking from '../models/Booking.js';
import User from '../models/User.js';

/**
 * Get events created by a corporate user
 * @param {string} userId - Corporate user ID
 * @param {Object} filters - Optional filters (eventType, verified, etc.)
 * @param {Object} pagination - Pagination parameters
 * @returns {Promise<Object>} Events and pagination info
 */
export const getCorporateEvents = async (userId, filters = {}, pagination = {}) => {
  // Convert userId to string if it's an ObjectId
  const userIdString = userId.toString();

  const { page = 1, limit = 20 } = pagination;
  const skip = (page - 1) * limit;

  // Build query object
  const query = { createdBy: userIdString };

  // Apply additional filters
  if (filters.eventType) {
    query.eventType = filters.eventType;
  }
  if (filters.verified !== undefined) {
    query.verified = filters.verified;
  }
  if (filters.isPromoted !== undefined) {
    query.isPromoted = filters.isPromoted;
  }

  // Execute query with pagination
  const [events, total] = await Promise.all([
    Event.find(query)
      .populate('organizer')
      .sort({ eventDate: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Event.countDocuments(query)
  ]);

  return {
    events,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  };
};

/**
 * Get analytics for a specific event
 * @param {string} eventId - Event ID
 * @param {string} userId - User ID requesting analytics
 * @param {string} userRole - User role (optional, for authorization check)
 * @returns {Promise<Object>} Event analytics data
 */
export const getEventAnalytics = async (eventId, userId, userRole = null) => {
  // Get event
  const event = await Event.findById(eventId).populate('organizer');
  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    error.code = 'EVENT_NOT_FOUND';
    throw error;
  }

  // Convert userId to string for comparison
  const userIdString = userId.toString();

  // Verify ownership or admin role
  if (event.createdBy.toString() !== userIdString && userRole !== 'admin') {
    const error = new Error('Not authorized to view analytics for this event');
    error.statusCode = 403;
    error.code = 'UNAUTHORIZED';
    throw error;
  }

  // Get booking statistics
  const bookings = await Booking.find({ event: eventId });
  const completedBookings = bookings.filter(b => b.paymentStatus === 'completed');
  
  // Calculate registration count (sum of quantities from completed bookings)
  const registrationCount = completedBookings.reduce((sum, booking) => sum + booking.quantity, 0);
  
  // Calculate total revenue
  const totalRevenue = completedBookings.reduce((sum, booking) => sum + booking.totalAmount, 0);

  // Get unique users who booked
  const uniqueUsers = new Set(bookings.map(b => b.user.toString()));

  // Calculate geographic reach (unique locations of users who booked)
  // For now, we'll use the count of unique users as a proxy for reach
  const geographicReach = uniqueUsers.size;

  // Get views
  const views = event.views || 0;

  // Calculate conversion rate (bookings / views)
  const conversionRate = views > 0 ? ((bookings.length / views) * 100).toFixed(2) : 0;

  return {
    eventId: event._id,
    eventTitle: event.title,
    eventDate: event.eventDate,
    registrationCount,
    totalBookings: bookings.length,
    completedBookings: completedBookings.length,
    pendingBookings: bookings.filter(b => b.paymentStatus === 'pending').length,
    views,
    conversionRate: parseFloat(conversionRate),
    geographicReach,
    totalRevenue,
    currentParticipants: event.currentParticipants,
    maxParticipants: event.maxParticipants,
    capacityPercentage: event.maxParticipants 
      ? ((event.currentParticipants / event.maxParticipants) * 100).toFixed(2)
      : null
  };
};

/**
 * Update payment details for an event
 * @param {string} eventId - Event ID
 * @param {Object} paymentDetails - Payment details to update
 * @param {string} userId - User ID making the update
 * @returns {Promise<Object>} Updated event object
 */
export const updatePaymentDetails = async (eventId, paymentDetails, userId) => {
  // Get event
  const event = await Event.findById(eventId);
  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    error.code = 'EVENT_NOT_FOUND';
    throw error;
  }

  // Verify user exists
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  // Verify ownership or admin role
  if (event.createdBy.toString() !== userId && user.role !== 'admin') {
    const error = new Error('Not authorized to update this event');
    error.statusCode = 403;
    error.code = 'UNAUTHORIZED';
    throw error;
  }

  // Update payment-related fields
  if (paymentDetails.price !== undefined) {
    event.price = paymentDetails.price;
  }
  if (paymentDetails.registrationLink !== undefined) {
    event.registrationLink = paymentDetails.registrationLink;
  }
  if (paymentDetails.paymentDetails) {
    event.paymentDetails = {
      ...event.paymentDetails,
      ...paymentDetails.paymentDetails
    };
  }

  await event.save();

  return event;
};
