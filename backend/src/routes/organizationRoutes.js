import express from 'express';
import { body } from 'express-validator';
import {
  createOrganization,
  getOrganizations,
  getOrganizationById,
  updateOrganization,
  deleteOrganization,
  addMember,
  removeMember,
  followOrganization,
  unfollowOrganization,
  getOrganizationEvents
} from '../controllers/organizationController.js';
import { authenticate, requireRoles, optionalAuth } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Validation rules for organization creation
const createOrganizationValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Organization name is required')
    .isLength({ min: 2, max: 200 })
    .withMessage('Organization name must be between 2 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  body('websiteUrl')
    .optional()
    .trim()
    .isURL()
    .withMessage('Please provide a valid website URL'),
  body('accountType')
    .notEmpty()
    .withMessage('Account type is required')
    .isIn(['Corporate', 'NGO', 'Community', 'Non-profit'])
    .withMessage('Invalid account type'),
  body('avatarUrl')
    .optional()
    .trim()
    .isURL()
    .withMessage('Please provide a valid avatar URL'),
  body('bannerUrl')
    .optional()
    .trim()
    .isURL()
    .withMessage('Please provide a valid banner URL')
];

// Validation rules for organization update
const updateOrganizationValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Organization name must be between 2 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  body('websiteUrl')
    .optional()
    .trim()
    .isURL()
    .withMessage('Please provide a valid website URL'),
  body('accountType')
    .optional()
    .isIn(['Corporate', 'NGO', 'Community', 'Non-profit'])
    .withMessage('Invalid account type'),
  body('avatarUrl')
    .optional()
    .trim()
    .isURL()
    .withMessage('Please provide a valid avatar URL'),
  body('bannerUrl')
    .optional()
    .trim()
    .isURL()
    .withMessage('Please provide a valid banner URL')
];

// Validation rules for adding member
const addMemberValidation = [
  body('userId')
    .notEmpty()
    .withMessage('User ID is required')
    .isMongoId()
    .withMessage('Invalid user ID')
];

/**
 * @route   POST /api/organizations
 * @desc    Create a new organization
 * @access  Private (Corporate/Admin)
 */
router.post(
  '/',
  authenticate,
  requireRoles(['corporate', 'admin']),
  createOrganizationValidation,
  createOrganization
);

/**
 * @route   GET /api/organizations
 * @desc    Get all organizations with optional filters
 * @access  Public
 */
router.get('/', getOrganizations);

/**
 * @route   GET /api/organizations/:id
 * @desc    Get organization by ID
 * @access  Public
 */
router.get('/:id', getOrganizationById);

/**
 * @route   PUT /api/organizations/:id
 * @desc    Update organization
 * @access  Private (Owner/Admin)
 */
router.put(
  '/:id',
  authenticate,
  updateOrganizationValidation,
  updateOrganization
);

/**
 * @route   DELETE /api/organizations/:id
 * @desc    Delete organization
 * @access  Private (Owner/Admin)
 */
router.delete('/:id', authenticate, deleteOrganization);

/**
 * @route   POST /api/organizations/:id/members
 * @desc    Add member to organization
 * @access  Private (Owner/Admin)
 */
router.post(
  '/:id/members',
  authenticate,
  addMemberValidation,
  addMember
);

/**
 * @route   DELETE /api/organizations/:id/members/:userId
 * @desc    Remove member from organization
 * @access  Private (Owner/Admin)
 */
router.delete('/:id/members/:userId', authenticate, removeMember);

/**
 * @route   POST /api/organizations/:id/follow
 * @desc    Follow organization
 * @access  Private
 */
router.post('/:id/follow', authenticate, followOrganization);

/**
 * @route   DELETE /api/organizations/:id/follow
 * @desc    Unfollow organization
 * @access  Private
 */
router.delete('/:id/follow', authenticate, unfollowOrganization);

/**
 * @route   GET /api/organizations/:id/events
 * @desc    Get organization events (upcoming or past)
 * @access  Public
 */
router.get('/:id/events', getOrganizationEvents);

export default router;
