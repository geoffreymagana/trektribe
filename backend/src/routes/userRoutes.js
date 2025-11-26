import express from 'express';
import {
  getProfile,
  updateProfile,
  updateUserPreferences,
  saveEventToFavorites,
  unsaveEventFromFavorites,
  markEventAttending,
  getRecommendations
} from '../controllers/userController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
import { userValidation } from '../middlewares/validator.js';

const router = express.Router();

// All user routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/users/profile
 * @desc    Get current user profile with populated saved events
 * @access  Private
 */
router.get('/profile', getProfile);

/**
 * @route   PUT /api/users/profile
 * @desc    Update user profile
 * @access  Private
 */
router.put('/profile', userValidation.updateProfile, updateProfile);

/**
 * @route   PUT /api/users/preferences
 * @desc    Update user preferences
 * @access  Private
 */
router.put('/preferences', userValidation.updatePreferences, updateUserPreferences);

/**
 * @route   POST /api/users/events/save
 * @desc    Save an event to favorites
 * @access  Private
 */
router.post('/events/save', userValidation.saveEvent, saveEventToFavorites);

/**
 * @route   DELETE /api/users/events/save/:id
 * @desc    Remove an event from favorites
 * @access  Private
 */
router.delete('/events/save/:id', unsaveEventFromFavorites);

/**
 * @route   POST /api/users/events/attend
 * @desc    Mark event as attending
 * @access  Private
 */
router.post('/events/attend', userValidation.attendEvent, markEventAttending);

/**
 * @route   GET /api/users/recommendations
 * @desc    Get personalized event recommendations
 * @access  Private
 */
router.get('/recommendations', getRecommendations);

export default router;
