import express from 'express';
import { authenticate } from '../middlewares/authMiddleware.js';
import {
  createReview,
  getEventReviews,
  getUserReviews,
  updateReview,
  deleteReview
} from '../services/reviewService.js';

const router = express.Router();

/**
 * Validation helper for review creation
 */
const validateReviewCreation = (req, res, next) => {
  const { eventId, rating, comment } = req.body;
  const errors = [];

  if (!eventId) {
    errors.push('Event ID is required');
  }

  if (!rating) {
    errors.push('Rating is required');
  } else if (typeof rating !== 'number' || rating < 1 || rating > 5) {
    errors.push('Rating must be a number between 1 and 5');
  }

  if (comment && typeof comment !== 'string') {
    errors.push('Comment must be a string');
  }

  if (comment && comment.length > 1000) {
    errors.push('Comment cannot exceed 1000 characters');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid review data',
        details: errors
      }
    });
  }

  next();
};

/**
 * Validation helper for review update
 */
const validateReviewUpdate = (req, res, next) => {
  const { rating, comment } = req.body;
  const errors = [];

  if (rating !== undefined) {
    if (typeof rating !== 'number' || rating < 1 || rating > 5) {
      errors.push('Rating must be a number between 1 and 5');
    }
  }

  if (comment !== undefined) {
    if (typeof comment !== 'string') {
      errors.push('Comment must be a string');
    } else if (comment.length > 1000) {
      errors.push('Comment cannot exceed 1000 characters');
    }
  }

  if (rating === undefined && comment === undefined) {
    errors.push('At least one field (rating or comment) must be provided');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid review update data',
        details: errors
      }
    });
  }

  next();
};

/**
 * POST /api/reviews
 * Create a new review (authenticated users)
 */
router.post('/', authenticate, validateReviewCreation, async (req, res, next) => {
  try {
    const { eventId, rating, comment } = req.body;
    const userId = req.user._id.toString();

    const review = await createReview(userId, eventId, rating, comment);

    res.status(201).json({
      success: true,
      data: review,
      message: 'Review created successfully'
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/reviews/event/:eventId
 * Get all reviews for an event with pagination
 */
router.get('/event/:eventId', async (req, res, next) => {
  try {
    const eventId = req.params.eventId;
    const page = req.query.page;
    const limit = req.query.limit;

    const result = await getEventReviews(eventId, { page, limit });

    res.status(200).json({
      success: true,
      data: result.reviews,
      pagination: result.pagination
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/reviews/user/:userId
 * Get all reviews by a user
 */
router.get('/user/:userId', async (req, res, next) => {
  try {
    const userId = req.params.userId;
    const reviews = await getUserReviews(userId);

    res.status(200).json({
      success: true,
      data: reviews,
      count: reviews.length
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/reviews/:id
 * Update a review (author only)
 */
router.put('/:id', authenticate, validateReviewUpdate, async (req, res, next) => {
  try {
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
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/reviews/:id
 * Delete a review (author or admin)
 */
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const reviewId = req.params.id;
    const userId = req.user._id.toString();

    const review = await deleteReview(reviewId, userId);

    res.status(200).json({
      success: true,
      data: review,
      message: 'Review deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

export default router;
