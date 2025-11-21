import express from 'express';
import { authenticate } from '../middlewares/authMiddleware.js';
import {
  createBooking,
  getBookingById,
  getUserBookings,
  getEventBookings,
  updatePaymentStatus,
  cancelBooking
} from '../services/bookingService.js';

const router = express.Router();

/**
 * Validation helper for booking creation
 */
const validateBookingCreation = (req, res, next) => {
  const { eventId, quantity, totalAmount } = req.body;
  const errors = [];

  if (!eventId) {
    errors.push('Event ID is required');
  }

  if (!quantity || typeof quantity !== 'number' || quantity < 1) {
    errors.push('Quantity must be a positive number');
  }

  if (totalAmount === undefined || totalAmount === null || typeof totalAmount !== 'number' || totalAmount < 0) {
    errors.push('Total amount must be a non-negative number');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid booking data',
        details: errors
      }
    });
  }

  next();
};

/**
 * Validation helper for payment status update
 */
const validatePaymentUpdate = (req, res, next) => {
  const { paymentStatus, transactionId } = req.body;
  const errors = [];

  if (!paymentStatus) {
    errors.push('Payment status is required');
  }

  const validStatuses = ['pending', 'completed', 'failed', 'refunded'];
  if (paymentStatus && !validStatuses.includes(paymentStatus)) {
    errors.push(`Payment status must be one of: ${validStatuses.join(', ')}`);
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid payment data',
        details: errors
      }
    });
  }

  next();
};

/**
 * POST /api/bookings
 * Create a new booking (authenticated users)
 */
router.post('/', authenticate, validateBookingCreation, async (req, res, next) => {
  try {
    const { eventId, quantity, totalAmount } = req.body;
    const userId = req.user._id.toString();

    const booking = await createBooking(userId, eventId, quantity, totalAmount);

    res.status(201).json({
      success: true,
      data: booking,
      message: 'Booking created successfully'
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/bookings
 * Get user's bookings with optional filters
 */
router.get('/', authenticate, async (req, res, next) => {
  try {
    const userId = req.user._id.toString();
    
    const filters = {
      paymentStatus: req.query.paymentStatus,
      timeFilter: req.query.timeFilter // 'upcoming' or 'past'
    };

    // Remove undefined values
    Object.keys(filters).forEach(key => 
      filters[key] === undefined && delete filters[key]
    );

    const bookings = await getUserBookings(userId, filters);

    res.status(200).json({
      success: true,
      data: bookings,
      count: bookings.length
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/bookings/:id
 * Get booking details
 */
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const booking = await getBookingById(req.params.id);

    // Verify user owns the booking or is admin
    if (booking.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Not authorized to view this booking'
        }
      });
    }

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/bookings/:id/payment
 * Update payment status (webhook integration)
 */
router.patch('/:id/payment', authenticate, validatePaymentUpdate, async (req, res, next) => {
  try {
    const { paymentStatus, transactionId } = req.body;
    const bookingId = req.params.id;

    // Get booking to verify ownership or admin
    const existingBooking = await getBookingById(bookingId);
    
    // Only booking owner or admin can update payment status
    if (existingBooking.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Not authorized to update this booking'
        }
      });
    }

    const booking = await updatePaymentStatus(bookingId, paymentStatus, transactionId);

    res.status(200).json({
      success: true,
      data: booking,
      message: 'Payment status updated successfully'
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/bookings/:id
 * Cancel booking
 */
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const bookingId = req.params.id;
    const userId = req.user._id.toString();

    const booking = await cancelBooking(bookingId, userId);

    res.status(200).json({
      success: true,
      data: booking,
      message: 'Booking cancelled successfully'
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/bookings/event/:eventId
 * Get all bookings for an event (organizer only)
 */
router.get('/event/:eventId', authenticate, async (req, res, next) => {
  try {
    const eventId = req.params.eventId;
    const userId = req.user._id.toString();

    const bookings = await getEventBookings(eventId, userId);

    res.status(200).json({
      success: true,
      data: bookings,
      count: bookings.length
    });
  } catch (error) {
    next(error);
  }
});

export default router;
