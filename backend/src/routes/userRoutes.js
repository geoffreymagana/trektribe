import express from 'express';
import { body } from 'express-validator';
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

const router = express.Router();

// All user routes require authentication
router.use(authenticate);

// Validation rules for profile update
const profileUpdateValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters')
];

// Validation rules for preferences update
const preferencesValidation = [
  body('eventTypes')
    .optional()
    .isArray()
    .withMessage('Event types must be an array'),
  body('eventTypes.*')
    .optional()
    .isIn(['hike', 'marathon', 'bike-ride', 'mountain-climb', 'community-impact'])
    .withMessage('Invalid event type'),
  body('difficulty')
    .optional()
    .isArray()
    .withMessage('Difficulty must be an array'),
  body('difficulty.*')
    .optional()
    .isIn(['easy', 'moderate', 'hard', 'extreme'])
    .withMessage('Invalid difficulty level'),
  body('themes')
    .optional()
    .isArray()
    .withMessage('Themes must be an array'),
  body('maxDistance')
    .optional()
    .isNumeric()
    .withMessage('Max distance must be a number')
    .isFloat({ min: 0 })
    .withMessage('Max distance cannot be negative')
];

// Validation rules for save/attend event
const eventIdValidation = [
  body('eventId')
    .notEmpty()
    .withMessage('Event ID is required')
    .isMongoId()
    .withMessage('Invalid event ID')
];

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
router.put('/profile', profileUpdateValidation, updateProfile);

/**
 * @route   PUT /api/users/preferences
 * @desc    Update user preferences
 * @access  Private
 */
router.put('/preferences', preferencesValidation, updateUserPreferences);

/**
 * @route   POST /api/users/events/save
 * @desc    Save an event to favorites
 * @access  Private
 */
router.post('/events/save', eventIdValidation, saveEventToFavorites);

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
router.post('/events/attend', eventIdValidation, markEventAttending);

/**
 * @route   GET /api/users/recommendations
 * @desc    Get personalized event recommendations
 * @access  Private
 */
router.get('/recommendations', getRecommendations);

export default router;
