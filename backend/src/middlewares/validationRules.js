import { body, param, query } from 'express-validator';

/**
 * Common Validation Rules
 * Reusable validation rules for express-validator
 */

// Auth validation rules
export const registerValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('role')
    .optional()
    .isIn(['visitor', 'user', 'corporate', 'admin'])
    .withMessage('Invalid role')
];

export const loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

// Event validation rules
export const createEventValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),
  body('organizerType')
    .notEmpty()
    .withMessage('Organizer type is required')
    .isIn(['User', 'Organization'])
    .withMessage('Organizer type must be User or Organization'),
  body('organizer')
    .notEmpty()
    .withMessage('Organizer is required')
    .isMongoId()
    .withMessage('Invalid organizer ID'),
  body('coordinates.coordinates')
    .isArray({ min: 2, max: 2 })
    .withMessage('Coordinates must be an array of [longitude, latitude]'),
  body('coordinates.coordinates.*')
    .isFloat()
    .withMessage('Coordinates must be valid numbers'),
  body('theme')
    .trim()
    .notEmpty()
    .withMessage('Theme is required'),
  body('difficulty')
    .optional()
    .isIn(['easy', 'moderate', 'hard', 'extreme'])
    .withMessage('Invalid difficulty level'),
  body('distance')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Distance must be a positive number'),
  body('eventType')
    .optional()
    .isIn(['hike', 'marathon', 'bike-ride', 'mountain-climb', 'community-impact'])
    .withMessage('Invalid event type'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('maxParticipants')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Max participants must be at least 1'),
  body('eventDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid event date format')
];

export const updateEventValidation = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),
  body('difficulty')
    .optional()
    .isIn(['easy', 'moderate', 'hard', 'extreme'])
    .withMessage('Invalid difficulty level'),
  body('distance')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Distance must be a positive number'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('maxParticipants')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Max participants must be at least 1')
];

// Organization validation rules
export const createOrganizationValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Organization name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('accountType')
    .notEmpty()
    .withMessage('Account type is required')
    .isIn(['Corporate', 'NGO', 'Community', 'Non-profit'])
    .withMessage('Invalid account type'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must not exceed 1000 characters'),
  body('websiteUrl')
    .optional()
    .trim()
    .isURL()
    .withMessage('Invalid website URL')
];

// Booking validation rules
export const createBookingValidation = [
  body('event')
    .notEmpty()
    .withMessage('Event ID is required')
    .isMongoId()
    .withMessage('Invalid event ID'),
  body('quantity')
    .notEmpty()
    .withMessage('Quantity is required')
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
  body('totalAmount')
    .notEmpty()
    .withMessage('Total amount is required')
    .isFloat({ min: 0 })
    .withMessage('Total amount must be a positive number')
];

export const updatePaymentStatusValidation = [
  body('paymentStatus')
    .notEmpty()
    .withMessage('Payment status is required')
    .isIn(['pending', 'completed', 'failed', 'refunded'])
    .withMessage('Invalid payment status'),
  body('transactionId')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Transaction ID cannot be empty if provided')
];

// Review validation rules
export const createReviewValidation = [
  body('event')
    .notEmpty()
    .withMessage('Event ID is required')
    .isMongoId()
    .withMessage('Invalid event ID'),
  body('rating')
    .notEmpty()
    .withMessage('Rating is required')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Comment must not exceed 1000 characters')
];

export const updateReviewValidation = [
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Comment must not exceed 1000 characters')
];

// User validation rules
export const updatePreferencesValidation = [
  body('preferences.eventTypes')
    .optional()
    .isArray()
    .withMessage('Event types must be an array'),
  body('preferences.difficulty')
    .optional()
    .isArray()
    .withMessage('Difficulty must be an array'),
  body('preferences.themes')
    .optional()
    .isArray()
    .withMessage('Themes must be an array'),
  body('preferences.maxDistance')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Max distance must be a positive number')
];

// Common parameter validations
export const mongoIdValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid ID format')
];

export const eventIdValidation = [
  param('eventId')
    .isMongoId()
    .withMessage('Invalid event ID format')
];

export const userIdValidation = [
  param('userId')
    .isMongoId()
    .withMessage('Invalid user ID format')
];

// Query parameter validations
export const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
];
