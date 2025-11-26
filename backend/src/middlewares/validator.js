/**
 * Validation Middleware using express-validator
 * Provides reusable validation rules for all POST/PUT routes
 */

import { body, param, query, validationResult } from 'express-validator';
import { ValidationError } from '../utils/errors.js';

/**
 * Middleware to check validation results and throw error if validation fails
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const details = errors.array().map(error => ({
      field: error.path || error.param,
      message: error.msg,
      value: error.value
    }));
    throw new ValidationError('Validation failed', details);
  }
  next();
};

/**
 * Authentication validation rules
 */
const authValidation = {
  register: [
    body('name')
      .trim()
      .notEmpty().withMessage('Name is required')
      .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
    body('email')
      .trim()
      .notEmpty().withMessage('Email is required')
      .isEmail().withMessage('Invalid email format')
      .normalizeEmail(),
    body('password')
      .notEmpty().withMessage('Password is required')
      .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role')
      .optional()
      .isIn(['user', 'corporate', 'admin']).withMessage('Invalid role'),
    validate
  ],
  login: [
    body('email')
      .trim()
      .notEmpty().withMessage('Email is required')
      .isEmail().withMessage('Invalid email format')
      .normalizeEmail(),
    body('password')
      .notEmpty().withMessage('Password is required'),
    validate
  ]
};

/**
 * Event validation rules
 */
const eventValidation = {
  create: [
    body('title')
      .trim()
      .notEmpty().withMessage('Title is required')
      .isLength({ min: 3, max: 200 }).withMessage('Title must be between 3 and 200 characters'),
    body('organizerType')
      .notEmpty().withMessage('Organizer type is required')
      .isIn(['User', 'Organization']).withMessage('Organizer type must be User or Organization'),
    body('organizer')
      .notEmpty().withMessage('Organizer is required')
      .isMongoId().withMessage('Invalid organizer ID'),
    body('coordinates.coordinates')
      .isArray({ min: 2, max: 2 }).withMessage('Coordinates must be an array of [longitude, latitude]')
      .custom((value) => {
        const [lng, lat] = value;
        if (lng < -180 || lng > 180) throw new Error('Longitude must be between -180 and 180');
        if (lat < -90 || lat > 90) throw new Error('Latitude must be between -90 and 90');
        return true;
      }),
    body('theme')
      .trim()
      .notEmpty().withMessage('Theme is required'),
    body('difficulty')
      .optional()
      .isIn(['easy', 'moderate', 'hard', 'extreme']).withMessage('Invalid difficulty level'),
    body('distance')
      .optional()
      .isFloat({ min: 0 }).withMessage('Distance must be a positive number'),
    body('snacksAvailable')
      .optional()
      .isBoolean().withMessage('Snacks available must be a boolean'),
    body('price')
      .optional()
      .isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('eventType')
      .optional()
      .isIn(['hike', 'marathon', 'bike-ride', 'mountain-climb', 'community-impact']).withMessage('Invalid event type'),
    body('eventDate')
      .optional()
      .isISO8601().withMessage('Invalid date format'),
    body('maxParticipants')
      .optional()
      .isInt({ min: 1 }).withMessage('Max participants must be at least 1'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 2000 }).withMessage('Description must not exceed 2000 characters'),
    validate
  ],
  update: [
    param('id')
      .isMongoId().withMessage('Invalid event ID'),
    body('title')
      .optional()
      .trim()
      .isLength({ min: 3, max: 200 }).withMessage('Title must be between 3 and 200 characters'),
    body('coordinates.coordinates')
      .optional()
      .isArray({ min: 2, max: 2 }).withMessage('Coordinates must be an array of [longitude, latitude]'),
    body('difficulty')
      .optional()
      .isIn(['easy', 'moderate', 'hard', 'extreme']).withMessage('Invalid difficulty level'),
    body('distance')
      .optional()
      .isFloat({ min: 0 }).withMessage('Distance must be a positive number'),
    body('price')
      .optional()
      .isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('eventType')
      .optional()
      .isIn(['hike', 'marathon', 'bike-ride', 'mountain-climb', 'community-impact']).withMessage('Invalid event type'),
    body('maxParticipants')
      .optional()
      .isInt({ min: 1 }).withMessage('Max participants must be at least 1'),
    validate
  ],
  getById: [
    param('id')
      .isMongoId().withMessage('Invalid event ID'),
    validate
  ],
  nearby: [
    query('longitude')
      .notEmpty().withMessage('Longitude is required')
      .isFloat({ min: -180, max: 180 }).withMessage('Longitude must be between -180 and 180'),
    query('latitude')
      .notEmpty().withMessage('Latitude is required')
      .isFloat({ min: -90, max: 90 }).withMessage('Latitude must be between -90 and 90'),
    query('radius')
      .optional()
      .isFloat({ min: 0 }).withMessage('Radius must be a positive number'),
    validate
  ]
};

/**
 * User validation rules
 */
const userValidation = {
  updateProfile: [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
    body('email')
      .optional()
      .trim()
      .isEmail().withMessage('Invalid email format')
      .normalizeEmail(),
    body('avatarUrl')
      .optional()
      .isURL().withMessage('Invalid avatar URL'),
    validate
  ],
  updatePreferences: [
    body('eventTypes')
      .optional()
      .isArray().withMessage('Event types must be an array'),
    body('difficulty')
      .optional()
      .isArray().withMessage('Difficulty must be an array'),
    body('themes')
      .optional()
      .isArray().withMessage('Themes must be an array'),
    body('maxDistance')
      .optional()
      .isFloat({ min: 0 }).withMessage('Max distance must be a positive number'),
    validate
  ],
  saveEvent: [
    body('eventId')
      .notEmpty().withMessage('Event ID is required')
      .isMongoId().withMessage('Invalid event ID'),
    validate
  ],
  attendEvent: [
    body('eventId')
      .notEmpty().withMessage('Event ID is required')
      .isMongoId().withMessage('Invalid event ID'),
    validate
  ]
};

/**
 * Organization validation rules
 */
const organizationValidation = {
  create: [
    body('name')
      .trim()
      .notEmpty().withMessage('Organization name is required')
      .isLength({ min: 2, max: 200 }).withMessage('Name must be between 2 and 200 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 1000 }).withMessage('Description must not exceed 1000 characters'),
    body('accountType')
      .notEmpty().withMessage('Account type is required')
      .isIn(['Corporate', 'NGO', 'Community', 'Non-profit']).withMessage('Invalid account type'),
    body('websiteUrl')
      .optional()
      .isURL().withMessage('Invalid website URL'),
    validate
  ],
  update: [
    param('id')
      .isMongoId().withMessage('Invalid organization ID'),
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 200 }).withMessage('Name must be between 2 and 200 characters'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 1000 }).withMessage('Description must not exceed 1000 characters'),
    body('websiteUrl')
      .optional()
      .isURL().withMessage('Invalid website URL'),
    validate
  ],
  addMember: [
    param('id')
      .isMongoId().withMessage('Invalid organization ID'),
    body('userId')
      .notEmpty().withMessage('User ID is required')
      .isMongoId().withMessage('Invalid user ID'),
    validate
  ]
};

/**
 * Booking validation rules
 */
const bookingValidation = {
  create: [
    body('eventId')
      .notEmpty().withMessage('Event ID is required')
      .isMongoId().withMessage('Invalid event ID'),
    body('quantity')
      .notEmpty().withMessage('Quantity is required')
      .isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
    body('totalAmount')
      .notEmpty().withMessage('Total amount is required')
      .isFloat({ min: 0 }).withMessage('Total amount must be a positive number'),
    body('currency')
      .optional()
      .isLength({ min: 3, max: 3 }).withMessage('Currency must be a 3-letter code'),
    validate
  ],
  updatePayment: [
    param('id')
      .isMongoId().withMessage('Invalid booking ID'),
    body('paymentStatus')
      .notEmpty().withMessage('Payment status is required')
      .isIn(['pending', 'completed', 'failed', 'refunded']).withMessage('Invalid payment status'),
    body('transactionId')
      .optional()
      .trim()
      .notEmpty().withMessage('Transaction ID cannot be empty'),
    validate
  ]
};

/**
 * Review validation rules
 */
const reviewValidation = {
  create: [
    body('eventId')
      .notEmpty().withMessage('Event ID is required')
      .isMongoId().withMessage('Invalid event ID'),
    body('rating')
      .notEmpty().withMessage('Rating is required')
      .isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment')
      .optional()
      .trim()
      .isLength({ max: 1000 }).withMessage('Comment must not exceed 1000 characters'),
    validate
  ],
  update: [
    param('id')
      .isMongoId().withMessage('Invalid review ID'),
    body('rating')
      .optional()
      .isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment')
      .optional()
      .trim()
      .isLength({ max: 1000 }).withMessage('Comment must not exceed 1000 characters'),
    validate
  ]
};

/**
 * Admin validation rules
 */
const adminValidation = {
  suspendUser: [
    param('id')
      .isMongoId().withMessage('Invalid user ID'),
    body('reason')
      .optional()
      .trim()
      .isLength({ max: 500 }).withMessage('Reason must not exceed 500 characters'),
    validate
  ],
  approveEvent: [
    param('id')
      .isMongoId().withMessage('Invalid event ID'),
    validate
  ]
};

/**
 * AI Search validation rules
 */
const aiSearchValidation = {
  search: [
    body('query')
      .trim()
      .notEmpty().withMessage('Search query is required')
      .isLength({ min: 3, max: 500 }).withMessage('Query must be between 3 and 500 characters'),
    validate
  ]
};

export {
  validate,
  authValidation,
  eventValidation,
  userValidation,
  organizationValidation,
  bookingValidation,
  reviewValidation,
  adminValidation,
  aiSearchValidation
};
