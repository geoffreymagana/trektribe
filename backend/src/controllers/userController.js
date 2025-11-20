import { validationResult } from 'express-validator';
import * as userService from '../services/userService.js';

/**
 * Get user profile
 * @route   GET /api/users/profile
 * @access  Private
 */
export const getProfile = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const user = await userService.getUserProfile(userId);

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update user profile
 * @route   PUT /api/users/profile
 * @access  Private
 */
export const updateProfile = async (req, res, next) => {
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

    const userId = req.user._id;
    const { name } = req.body;

    // Update user profile
    const user = await userService.getUserProfile(userId);
    if (name) {
      user.name = name;
      await user.save();
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update user preferences
 * @route   PUT /api/users/preferences
 * @access  Private
 */
export const updateUserPreferences = async (req, res, next) => {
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

    const userId = req.user._id;
    const preferences = req.body;

    const user = await userService.updatePreferences(userId, preferences);

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Save an event to user's favorites
 * @route   POST /api/users/events/save
 * @access  Private
 */
export const saveEventToFavorites = async (req, res, next) => {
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

    const userId = req.user._id;
    const { eventId } = req.body;

    const user = await userService.saveEvent(userId, eventId);

    res.status(200).json({
      success: true,
      message: 'Event saved successfully',
      data: user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Remove an event from user's favorites
 * @route   DELETE /api/users/events/save/:id
 * @access  Private
 */
export const unsaveEventFromFavorites = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { id: eventId } = req.params;

    const user = await userService.unsaveEvent(userId, eventId);

    res.status(200).json({
      success: true,
      message: 'Event removed from favorites',
      data: user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Mark event as attending
 * @route   POST /api/users/events/attend
 * @access  Private
 */
export const markEventAttending = async (req, res, next) => {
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

    const userId = req.user._id;
    const { eventId } = req.body;

    const user = await userService.addToAttendingHistory(userId, eventId);

    res.status(200).json({
      success: true,
      message: 'Event marked as attending',
      data: user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get personalized event recommendations
 * @route   GET /api/users/recommendations
 * @access  Private
 */
export const getRecommendations = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const limit = parseInt(req.query.limit) || 10;

    const recommendations = await userService.getRecommendations(userId, limit);

    res.status(200).json({
      success: true,
      count: recommendations.length,
      data: recommendations
    });
  } catch (error) {
    next(error);
  }
};
