import Review from '../models/Review.js';
import Event from '../models/Event.js';
import User from '../models/User.js';
import Booking from '../models/Booking.js';

/**
 * Create a new review with event attendance validation
 * @param {string} userId - User ID creating the review
 * @param {string} eventId - Event ID to review
 * @param {number} rating - Rating (1-5)
 * @param {string} comment - Optional comment
 * @returns {Promise<Object>} Created review object
 */
export const createReview = async (userId, eventId, rating, comment = '') => {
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

  // Validate that user has attended the event (has a completed booking)
  const booking = await Booking.findOne({
    event: eventId,
    user: userId,
    paymentStatus: 'completed'
  });

  if (!booking) {
    const error = new Error('You must attend the event before reviewing it');
    error.statusCode = 403;
    error.code = 'NOT_ATTENDED';
    throw error;
  }

  // Check if user already reviewed this event
  const existingReview = await Review.findOne({ event: eventId, user: userId });
  if (existingReview) {
    const error = new Error('You have already reviewed this event');
    error.statusCode = 409;
    error.code = 'REVIEW_EXISTS';
    throw error;
  }

  // Create review
  const review = await Review.create({
    event: eventId,
    user: userId,
    rating,
    comment
  });

  // Populate event and user details
  await review.populate('event');
  await review.populate('user', 'name email avatarUrl');

  return review;
};

/**
 * Get all reviews for an event with pagination
 * @param {string} eventId - Event ID
 * @param {Object} options - Pagination options (page, limit)
 * @returns {Promise<Object>} Reviews with pagination metadata
 */
export const getEventReviews = async (eventId, options = {}) => {
  // Verify event exists
  const event = await Event.findById(eventId);
  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    error.code = 'EVENT_NOT_FOUND';
    throw error;
  }

  const page = parseInt(options.page) || 1;
  const limit = parseInt(options.limit) || 10;
  const skip = (page - 1) * limit;

  // Get reviews with pagination
  const reviews = await Review.find({ event: eventId })
    .populate('user', 'name email avatarUrl')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  // Get total count for pagination
  const totalReviews = await Review.countDocuments({ event: eventId });
  const totalPages = Math.ceil(totalReviews / limit);

  return {
    reviews,
    pagination: {
      currentPage: page,
      totalPages,
      totalReviews,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    }
  };
};

/**
 * Get all reviews by a user
 * @param {string} userId - User ID
 * @returns {Promise<Array>} Array of review objects
 */
export const getUserReviews = async (userId) => {
  // Verify user exists
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  const reviews = await Review.find({ user: userId })
    .populate('event')
    .sort({ createdAt: -1 });

  return reviews;
};

/**
 * Update a review with author verification
 * @param {string} reviewId - Review ID
 * @param {string} userId - User ID requesting update
 * @param {Object} updates - Fields to update (rating, comment)
 * @returns {Promise<Object>} Updated review object
 */
export const updateReview = async (reviewId, userId, updates) => {
  const review = await Review.findById(reviewId);

  if (!review) {
    const error = new Error('Review not found');
    error.statusCode = 404;
    error.code = 'REVIEW_NOT_FOUND';
    throw error;
  }

  // Verify user is the author
  if (review.user.toString() !== userId) {
    const error = new Error('Not authorized to update this review');
    error.statusCode = 403;
    error.code = 'UNAUTHORIZED';
    throw error;
  }

  // Update allowed fields
  if (updates.rating !== undefined) {
    review.rating = updates.rating;
  }
  if (updates.comment !== undefined) {
    review.comment = updates.comment;
  }

  await review.save();

  // Populate details before returning
  await review.populate('event');
  await review.populate('user', 'name email avatarUrl');

  return review;
};

/**
 * Delete a review with author/admin verification
 * @param {string} reviewId - Review ID
 * @param {string} userId - User ID requesting deletion
 * @returns {Promise<Object>} Deleted review object
 */
export const deleteReview = async (reviewId, userId) => {
  const review = await Review.findById(reviewId)
    .populate('event')
    .populate('user', 'name email avatarUrl');

  if (!review) {
    const error = new Error('Review not found');
    error.statusCode = 404;
    error.code = 'REVIEW_NOT_FOUND';
    throw error;
  }

  // Verify user is the author or admin
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  if (review.user._id.toString() !== userId && user.role !== 'admin') {
    const error = new Error('Not authorized to delete this review');
    error.statusCode = 403;
    error.code = 'UNAUTHORIZED';
    throw error;
  }

  await Review.findByIdAndDelete(reviewId);

  return review;
};

/**
 * Get average rating for an event
 * @param {string} eventId - Event ID
 * @returns {Promise<Object>} Average rating and count
 */
export const getEventAverageRating = async (eventId) => {
  // Verify event exists
  const event = await Event.findById(eventId);
  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    error.code = 'EVENT_NOT_FOUND';
    throw error;
  }

  const result = await Review.aggregate([
    { $match: { event: event._id } },
    {
      $group: {
        _id: null,
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 }
      }
    }
  ]);

  if (result.length === 0) {
    return {
      averageRating: 0,
      totalReviews: 0
    };
  }

  return {
    averageRating: Math.round(result[0].averageRating * 10) / 10, // Round to 1 decimal
    totalReviews: result[0].totalReviews
  };
};
