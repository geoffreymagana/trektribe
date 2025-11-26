import express from 'express';
import { authenticate } from '../middlewares/authMiddleware.js';
import { reviewValidation } from '../middlewares/validator.js';
import { asyncHandler } from '../middlewares/errorHandler.js';
import {
  createReview,
  getEventReviews,
  getUserReviews,
  updateReview,
  deleteReview
} from '../services/reviewService.js';

const router = express.Router();

/**
 * POST /api/reviews
 * Create a new review (authenticated users)
 */
router.post('/', authenticate, reviewValidation.create, asyncHandler(async (req, res) => {
  const { eventId, rating, comment } = req.body;
  const userId = req.user._id.toString();

  const review = await createReview(userId, eventId, rating, comment);

  res.status(201).json({
    success: true,
    data: review,
    message: 'Review created successfully'
  });
}));

/**
 * GET /api/reviews/event/:eventId
 * Get all reviews for an event with pagination
 */
router.get('/event/:eventId', asyncHandler(async (req, res) => {
  const eventId = req.params.eventId;
  const page = req.query.page;
  const limit = req.query.limit;

  const result = await getEventReviews(eventId, { page, limit });

  res.status(200).json({
    success: true,
    data: result.reviews,
    pagination: result.pagination
  });
}));

/**
 * GET /api/reviews/user/:userId
 * Get all reviews by a user
 */
router.get('/user/:userId', asyncHandler(async (req, res) => {
  const userId = req.params.userId;
  const reviews = await getUserReviews(userId);

  res.status(200).json({
    success: true,
    data: reviews,
    count: reviews.length
  });
}));

/**
 * PUT /api/reviews/:id
 * Update a review (author only)
 */
router.put('/:id', authenticate, reviewValidation.update, asyncHandler(async (req, res) => {
  const reviewId = req.params.id;
  const userId = req.user._id.toString();
  const updates = {
    rating: req.body.rating,
    comment: req.body.comment
  };

  // Remove undefined values
  Object.keys(updates).forEach(key => 
    updates[key] === undefined && delete updates[key]
  );

  const review = await updateReview(reviewId, userId, updates);

  res.status(200).json({
    success: true,
    data: review,
    message: 'Review updated successfully'
  });
}));

/**
 * DELETE /api/reviews/:id
 * Delete a review (author or admin)
 */
router.delete('/:id', authenticate, asyncHandler(async (req, res) => {
  const reviewId = req.params.id;
  const userId = req.user._id.toString();

  const review = await deleteReview(reviewId, userId);

  res.status(200).json({
    success: true,
    data: review,
    message: 'Review deleted successfully'
  });
}));

export default router;
