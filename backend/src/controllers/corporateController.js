import * as corporateService from '../services/corporateService.js';

/**
 * Get events created by the authenticated corporate user
 * @route   GET /api/corporate/events
 * @access  Private (Corporate only)
 */
export const getCorporateEvents = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { eventType, verified, isPromoted, page, limit } = req.query;

    const filters = {};
    if (eventType) filters.eventType = eventType;
    if (verified !== undefined) {
      filters.verified = verified === 'true';
    }
    if (isPromoted !== undefined) {
      filters.isPromoted = isPromoted === 'true';
    }

    const pagination = {
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 20
    };

    const result = await corporateService.getCorporateEvents(userId, filters, pagination);

    res.status(200).json({
      success: true,
      data: result.events,
      pagination: result.pagination
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get analytics for a specific event
 * @route   GET /api/corporate/events/:id/analytics
 * @access  Private (Corporate only - must be event owner)
 */
export const getEventAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const userRole = req.user.role;
    const { id: eventId } = req.params;

    const analytics = await corporateService.getEventAnalytics(eventId, userId, userRole);

    res.status(200).json({
      success: true,
      data: analytics
    });
  } catch (error) {
    next(error);
  }
};
