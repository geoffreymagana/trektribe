import { validationResult } from 'express-validator';
import * as adminService from '../services/adminService.js';

/**
 * Get all users with filtering
 * @route   GET /api/admin/users
 * @access  Private (Admin only)
 */
export const getUsers = async (req, res, next) => {
  try {
    const { role, accountStatus, page, limit } = req.query;

    const filters = {};
    if (role) filters.role = role;
    if (accountStatus) filters.accountStatus = accountStatus;

    const pagination = {
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 20
    };

    const result = await adminService.getAllUsers(filters, pagination);

    res.status(200).json({
      success: true,
      data: result.users,
      pagination: result.pagination
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Suspend a user account
 * @route   PATCH /api/admin/users/:id/suspend
 * @access  Private (Admin only)
 */
export const suspendUser = async (req, res, next) => {
  try {
    // Validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          details: errors.array()
        }
      });
    }

    const { id: userId } = req.params;
    const { reason } = req.body;

    const user = await adminService.suspendUser(userId, reason);

    res.status(200).json({
      success: true,
      message: 'User account suspended successfully',
      data: user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all events with filtering
 * @route   GET /api/admin/events
 * @access  Private (Admin only)
 */
export const getEvents = async (req, res, next) => {
  try {
    const { verified, eventType, page, limit } = req.query;

    const filters = {};
    if (verified !== undefined) {
      filters.verified = verified === 'true';
    }
    if (eventType) filters.eventType = eventType;

    const pagination = {
      page: parseInt(page) || 1,
      limit: parseInt(limit) || 20
    };

    // Import event service to reuse getEvents method
    const { getEvents: getEventsService } = await import('../services/eventService.js');
    const result = await getEventsService(filters, pagination);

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
 * Approve an event
 * @route   PATCH /api/admin/events/:id/approve
 * @access  Private (Admin only)
 */
export const approveEvent = async (req, res, next) => {
  try {
    const { id: eventId } = req.params;

    const event = await adminService.approveEvent(eventId);

    res.status(200).json({
      success: true,
      message: 'Event approved successfully',
      data: event
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Remove an event
 * @route   DELETE /api/admin/events/:id
 * @access  Private (Admin only)
 */
export const removeEvent = async (req, res, next) => {
  try {
    // Validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          details: errors.array()
        }
      });
    }

    const { id: eventId } = req.params;
    const { reason } = req.body;

    const result = await adminService.removeEvent(eventId, reason);

    res.status(200).json({
      success: true,
      message: 'Event removed successfully',
      data: {
        event: result.event,
        creator: result.creator,
        reason: result.reason
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get platform analytics
 * @route   GET /api/admin/analytics
 * @access  Private (Admin only)
 */
export const getAnalytics = async (req, res, next) => {
  try {
    const analytics = await adminService.getAnalytics();

    res.status(200).json({
      success: true,
      data: analytics
    });
  } catch (error) {
    next(error);
  }
};
