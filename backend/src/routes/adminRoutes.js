import express from 'express';
import { body } from 'express-validator';
import {
  getUsers,
  suspendUser,
  getEvents,
  approveEvent,
  removeEvent,
  getAnalytics
} from '../controllers/adminController.js';
import { authenticate, requireRole } from '../middlewares/authMiddleware.js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(requireRole('admin'));

// Validation rules for suspend user
const suspendUserValidation = [
  body('reason')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Reason cannot exceed 500 characters')
];

// Validation rules for remove event
const removeEventValidation = [
  body('reason')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Reason cannot exceed 500 characters')
];

/**
 * @route   GET /api/admin/users
 * @desc    Get all users with filtering by role and account status
 * @access  Private (Admin only)
 * @query   role - Filter by user role (optional)
 * @query   accountStatus - Filter by account status (optional)
 * @query   page - Page number for pagination (optional, default: 1)
 * @query   limit - Items per page (optional, default: 20)
 */
router.get('/users', getUsers);

/**
 * @route   PATCH /api/admin/users/:id/suspend
 * @desc    Suspend a user account
 * @access  Private (Admin only)
 * @body    reason - Reason for suspension (optional)
 */
router.patch('/users/:id/suspend', suspendUserValidation, suspendUser);

/**
 * @route   GET /api/admin/events
 * @desc    Get all events with filtering
 * @access  Private (Admin only)
 * @query   verified - Filter by verified status (optional)
 * @query   eventType - Filter by event type (optional)
 * @query   page - Page number for pagination (optional, default: 1)
 * @query   limit - Items per page (optional, default: 20)
 */
router.get('/events', getEvents);

/**
 * @route   PATCH /api/admin/events/:id/approve
 * @desc    Approve an event (set verified to true)
 * @access  Private (Admin only)
 */
router.patch('/events/:id/approve', approveEvent);

/**
 * @route   DELETE /api/admin/events/:id
 * @desc    Remove an event with creator notification
 * @access  Private (Admin only)
 * @body    reason - Reason for removal (optional)
 */
router.delete('/events/:id', removeEventValidation, removeEvent);

/**
 * @route   GET /api/admin/analytics
 * @desc    Get platform analytics and statistics
 * @access  Private (Admin only)
 */
router.get('/analytics', getAnalytics);

export default router;
