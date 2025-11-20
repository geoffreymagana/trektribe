import { validationResult } from 'express-validator';
import * as organizationService from '../services/organizationService.js';
import Event from '../models/Event.js';

/**
 * Create a new organization
 * @route   POST /api/organizations
 * @access  Private (Corporate/Admin)
 */
export const createOrganization = async (req, res, next) => {
  try {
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

    const ownerId = req.user._id;
    const organization = await organizationService.createOrganization(req.body, ownerId);

    res.status(201).json({
      success: true,
      data: organization
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all organizations
 * @route   GET /api/organizations
 * @access  Public
 */
export const getOrganizations = async (req, res, next) => {
  try {
    const filters = {
      accountType: req.query.accountType,
      verificationStatus: req.query.verificationStatus,
      search: req.query.search
    };

    const pagination = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 20
    };

    const result = await organizationService.getOrganizations(filters, pagination);

    res.status(200).json({
      success: true,
      ...result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get organization by ID
 * @route   GET /api/organizations/:id
 * @access  Public
 */
export const getOrganizationById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const organization = await organizationService.getOrganizationById(id);

    res.status(200).json({
      success: true,
      data: organization
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update organization
 * @route   PUT /api/organizations/:id
 * @access  Private (Owner/Admin)
 */
export const updateOrganization = async (req, res, next) => {
  try {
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

    const { id } = req.params;
    const userId = req.user._id;
    const organization = await organizationService.updateOrganization(id, req.body, userId);

    res.status(200).json({
      success: true,
      data: organization
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete organization
 * @route   DELETE /api/organizations/:id
 * @access  Private (Owner/Admin)
 */
export const deleteOrganization = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    await organizationService.deleteOrganization(id, userId);

    res.status(200).json({
      success: true,
      message: 'Organization deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Add member to organization
 * @route   POST /api/organizations/:id/members
 * @access  Private (Owner/Admin)
 */
export const addMember = async (req, res, next) => {
  try {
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

    const { id } = req.params;
    const { userId } = req.body;
    const requesterId = req.user._id;

    const organization = await organizationService.addMember(id, userId, requesterId);

    res.status(200).json({
      success: true,
      message: 'Member added successfully',
      data: organization
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Remove member from organization
 * @route   DELETE /api/organizations/:id/members/:userId
 * @access  Private (Owner/Admin)
 */
export const removeMember = async (req, res, next) => {
  try {
    const { id, userId } = req.params;
    const requesterId = req.user._id;

    const organization = await organizationService.removeMember(id, userId, requesterId);

    res.status(200).json({
      success: true,
      message: 'Member removed successfully',
      data: organization
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Follow organization
 * @route   POST /api/organizations/:id/follow
 * @access  Private
 */
export const followOrganization = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const organization = await organizationService.followOrganization(id, userId);

    res.status(200).json({
      success: true,
      message: 'Following organization',
      data: organization
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Unfollow organization
 * @route   DELETE /api/organizations/:id/follow
 * @access  Private
 */
export const unfollowOrganization = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const organization = await organizationService.unfollowOrganization(id, userId);

    res.status(200).json({
      success: true,
      message: 'Unfollowed organization',
      data: organization
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get organization events
 * @route   GET /api/organizations/:id/events
 * @access  Public
 */
export const getOrganizationEvents = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { type = 'upcoming' } = req.query;
    const now = new Date();

    // Build query
    const query = {
      organizerType: 'Organization',
      organizer: id
    };

    // Filter by upcoming or past
    if (type === 'upcoming') {
      query.eventDate = { $gte: now };
    } else if (type === 'past') {
      query.eventDate = { $lt: now };
    }

    const events = await Event.find(query)
      .sort(type === 'upcoming' ? { eventDate: 1 } : { eventDate: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      count: events.length,
      data: events
    });
  } catch (error) {
    next(error);
  }
};
