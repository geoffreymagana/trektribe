import User from '../models/User.js';
import Event from '../models/Event.js';

/**
 * Get all users with role and status filtering
 * @param {Object} filters - Filter parameters
 * @param {string} filters.role - Filter by user role
 * @param {string} filters.accountStatus - Filter by account status
 * @param {Object} pagination - Pagination parameters
 * @returns {Promise<Object>} Users and pagination info
 */
export const getAllUsers = async (filters = {}, pagination = {}) => {
  const { page = 1, limit = 20 } = pagination;
  const skip = (page - 1) * limit;

  // Build query object
  const query = {};

  // Filter by role
  if (filters.role) {
    query.role = filters.role;
  }

  // Filter by account status
  if (filters.accountStatus) {
    query.accountStatus = filters.accountStatus;
  }

  // Execute query with pagination
  const [users, total] = await Promise.all([
    User.find(query)
      .select('-password') // Exclude password field
      .populate('organization', 'name accountType')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(query)
  ]);

  return {
    users,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  };
};

/**
 * Suspend a user account
 * @param {string} userId - User ID to suspend
 * @param {string} reason - Reason for suspension
 * @returns {Promise<Object>} Updated user object
 */
export const suspendUser = async (userId, reason = '') => {
  const user = await User.findById(userId);

  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  // Prevent suspending admin accounts
  if (user.role === 'admin') {
    const error = new Error('Cannot suspend admin accounts');
    error.statusCode = 403;
    error.code = 'CANNOT_SUSPEND_ADMIN';
    throw error;
  }

  // Update account status
  user.accountStatus = 'suspended';
  await user.save();

  // Return user without password
  const userObject = user.toObject();
  delete userObject.password;

  return userObject;
};

/**
 * Approve an event (set verified field to true)
 * @param {string} eventId - Event ID to approve
 * @returns {Promise<Object>} Updated event object
 */
export const approveEvent = async (eventId) => {
  const event = await Event.findById(eventId);

  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    error.code = 'EVENT_NOT_FOUND';
    throw error;
  }

  // Set verified to true
  event.verified = true;
  await event.save();

  return event;
};

/**
 * Remove an event with creator notification
 * @param {string} eventId - Event ID to remove
 * @param {string} reason - Reason for removal
 * @returns {Promise<Object>} Deleted event object with creator info
 */
export const removeEvent = async (eventId, reason = '') => {
  const event = await Event.findById(eventId).populate('createdBy', 'name email');

  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    error.code = 'EVENT_NOT_FOUND';
    throw error;
  }

  // Store creator info before deletion
  const creatorInfo = {
    name: event.createdBy.name,
    email: event.createdBy.email
  };

  // Delete event
  await Event.findByIdAndDelete(eventId);

  // Return event info with creator for notification purposes
  return {
    event: event.toObject(),
    creator: creatorInfo,
    reason
  };
};

/**
 * Get platform analytics and statistics
 * @returns {Promise<Object>} Platform analytics data
 */
export const getAnalytics = async () => {
  // Get total users count
  const totalUsers = await User.countDocuments();

  // Get users by role
  const usersByRole = await User.aggregate([
    {
      $group: {
        _id: '$role',
        count: { $sum: 1 }
      }
    }
  ]);

  // Get total events count
  const totalEvents = await Event.countDocuments();

  // Get verified vs unverified events
  const verifiedEvents = await Event.countDocuments({ verified: true });
  const unverifiedEvents = await Event.countDocuments({ verified: false });

  // Get trending event categories (top 5 event types)
  const trendingCategories = await Event.aggregate([
    {
      $group: {
        _id: '$eventType',
        count: { $sum: 1 }
      }
    },
    {
      $sort: { count: -1 }
    },
    {
      $limit: 5
    },
    {
      $project: {
        eventType: '$_id',
        count: 1,
        _id: 0
      }
    }
  ]);

  // Get trending themes (top 5 themes)
  const trendingThemes = await Event.aggregate([
    {
      $group: {
        _id: '$theme',
        count: { $sum: 1 }
      }
    },
    {
      $sort: { count: -1 }
    },
    {
      $limit: 5
    },
    {
      $project: {
        theme: '$_id',
        count: 1,
        _id: 0
      }
    }
  ]);

  // Get events created in the last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const recentEvents = await Event.countDocuments({
    createdAt: { $gte: thirtyDaysAgo }
  });

  // Get users registered in the last 30 days
  const recentUsers = await User.countDocuments({
    createdAt: { $gte: thirtyDaysAgo }
  });

  // Get account status breakdown
  const accountStatusBreakdown = await User.aggregate([
    {
      $group: {
        _id: '$accountStatus',
        count: { $sum: 1 }
      }
    }
  ]);

  return {
    users: {
      total: totalUsers,
      byRole: usersByRole.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      byStatus: accountStatusBreakdown.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      recentRegistrations: recentUsers
    },
    events: {
      total: totalEvents,
      verified: verifiedEvents,
      unverified: unverifiedEvents,
      recentlyCreated: recentEvents
    },
    trending: {
      categories: trendingCategories,
      themes: trendingThemes
    }
  };
};
