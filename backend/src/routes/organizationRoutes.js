import express from 'express';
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
import { organizationValidation } from '../middlewares/validator.js';

const router = express.Router();

/**
 * @route   POST /api/organizations
 * @desc    Create a new organization
 * @access  Private (Corporate/Admin)
 */
router.post(
  '/',
  authenticate,
  requireRoles(['corporate', 'admin']),
  organizationValidation.create,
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
  organizationValidation.update,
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
  organizationValidation.addMember,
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
