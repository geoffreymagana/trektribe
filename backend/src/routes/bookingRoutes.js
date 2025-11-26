import express from 'express';
import { authenticate } from '../middlewares/authMiddleware.js';
import { bookingValidation } from '../middlewares/validator.js';
import { asyncHandler } from '../middlewares/errorHandler.js';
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
 * POST /api/bookings
 * Create a new booking (authenticated users)
 */
router.post('/', authenticate, bookingValidation.create, asyncHandler(async (req, res) => {
  const { eventId, quantity, totalAmount } = req.body;
  const userId = req.user._id.toString();

  const booking = await createBooking(userId, eventId, quantity, totalAmount);

  res.status(201).json({
    success: true,
    data: booking,
    message: 'Booking created successfully'
  });
}));

/**
 * GET /api/bookings
 * Get user's bookings with optional filters
 */
router.get('/', authenticate, asyncHandler(async (req, res) => {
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
}));

/**
 * GET /api/bookings/:id
 * Get booking details
 */
router.get('/:id', authenticate, asyncHandler(async (req, res) => {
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
}));

/**
 * PATCH /api/bookings/:id/payment
 * Update payment status (webhook integration)
 */
router.patch('/:id/payment', authenticate, bookingValidation.updatePayment, asyncHandler(async (req, res) => {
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
}));

/**
 * DELETE /api/bookings/:id
 * Cancel booking
 */
router.delete('/:id', authenticate, asyncHandler(async (req, res) => {
  const bookingId = req.params.id;
  const userId = req.user._id.toString();

  const booking = await cancelBooking(bookingId, userId);

  res.status(200).json({
    success: true,
    data: booking,
    message: 'Booking cancelled successfully'
  });
}));

/**
 * GET /api/bookings/event/:eventId
 * Get all bookings for an event (organizer only)
 */
router.get('/event/:eventId', authenticate, asyncHandler(async (req, res) => {
  const eventId = req.params.eventId;
  const userId = req.user._id.toString();

  const bookings = await getEventBookings(eventId, userId);

  res.status(200).json({
    success: true,
    data: bookings,
    count: bookings.length
  });
}));

export default router;
