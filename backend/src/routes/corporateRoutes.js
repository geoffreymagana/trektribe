import express from 'express';
import {
  getCorporateEvents,
  getEventAnalytics
} from '../controllers/corporateController.js';
import { authenticate, requireRole } from '../middlewares/authMiddleware.js';

const router = express.Router();

// All corporate routes require authentication and corporate role
router.use(authenticate);
router.use(requireRole('corporate'));

/**
 * @route   GET /api/corporate/events
 * @desc    Get events created by the authenticated corporate user
 * @access  Private (Corporate only)
 * @query   eventType - Filter by event type (optional)
 * @query   verified - Filter by verified status (optional)
 * @query   isPromoted - Filter by promoted status (optional)
 * @query   page - Page number for pagination (optional, default: 1)
 * @query   limit - Items per page (optional, default: 20)
 */
router.get('/events', getCorporateEvents);

/**
 * @route   GET /api/corporate/events/:id/analytics
 * @desc    Get analytics for a specific event
 * @access  Private (Corporate only - must be event owner)
 * @param   id - Event ID
 */
router.get('/events/:id/analytics', getEventAnalytics);

export default router;
