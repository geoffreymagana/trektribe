import Event from '../models/Event.js';
import User from '../models/User.js';

/**
 * Create a new event with ownership assignment
 * @param {Object} eventData - Event data
 * @param {string} createdBy - User ID of the creator
 * @returns {Promise<Object>} Created event object
 */
export const createEvent = async (eventData, createdBy) => {
  // Verify creator exists
  const creator = await User.findById(createdBy);
  if (!creator) {
    const error = new Error('Creator not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  // Set verified to true for corporate and admin users
  const verified = creator.role === 'corporate' || creator.role === 'admin';

  // If organizerType and organizer are provided, validate the organizer exists
  if (eventData.organizerType && eventData.organizer) {
    const OrganizerModel = eventData.organizerType === 'Organization' 
      ? (await import('../models/Organization.js')).default 
      : User;
    
    const organizerExists = await OrganizerModel.findById(eventData.organizer);
    if (!organizerExists) {
      const error = new Error(`${eventData.organizerType} not found`);
      error.statusCode = 404;
      error.code = 'ORGANIZER_NOT_FOUND';
      throw error;
    }
  }

  // Create event with ownership
  const event = await Event.create({
    ...eventData,
    createdBy,
    verified
  });

  return event;
};

/**
 * Get events with filter support
 * @param {Object} filters - Filter parameters
 * @param {Object} pagination - Pagination parameters
 * @returns {Promise<Object>} Events and pagination info
 */
export const getEvents = async (filters = {}, pagination = {}) => {
  const { page = 1, limit = 20 } = pagination;
  const skip = (page - 1) * limit;

  // Build query object
  const query = {};

  // Filter by event type
  if (filters.eventType) {
    query.eventType = filters.eventType;
  }

  // Filter by difficulty
  if (filters.difficulty) {
    query.difficulty = filters.difficulty;
  }

  // Filter by theme
  if (filters.theme) {
    query.theme = { $regex: filters.theme, $options: 'i' };
  }

  // Filter by snacks availability
  if (filters.snacksAvailable !== undefined) {
    query.snacksAvailable = filters.snacksAvailable;
  }

  // Filter by verified status
  if (filters.verified !== undefined) {
    query.verified = filters.verified;
  }

  // Filter by creator
  if (filters.createdBy) {
    query.createdBy = filters.createdBy;
  }

  // Filter by date range
  if (filters.startDate || filters.endDate) {
    query.eventDate = {};
    if (filters.startDate) {
      query.eventDate.$gte = new Date(filters.startDate);
    }
    if (filters.endDate) {
      query.eventDate.$lte = new Date(filters.endDate);
    }
  }

  // Execute query with pagination
  const [events, total] = await Promise.all([
    Event.find(query)
      .populate('createdBy', 'name email role')
      .populate('organizer') // Populate polymorphic organizer
      .sort({ eventDate: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Event.countDocuments(query)
  ]);

  return {
    events,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  };
};

/**
 * Get single event by ID
 * @param {string} eventId - Event ID
 * @returns {Promise<Object>} Event object
 */
export const getEventById = async (eventId) => {
  const event = await Event.findById(eventId)
    .populate('createdBy', 'name email role')
    .populate('organizer'); // Populate polymorphic organizer

  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    error.code = 'EVENT_NOT_FOUND';
    throw error;
  }

  // Increment views
  await event.incrementViews();

  return event;
};

/**
 * Update event with ownership verification
 * @param {string} eventId - Event ID
 * @param {Object} updates - Update data
 * @param {string} userId - User ID making the update
 * @returns {Promise<Object>} Updated event object
 */
export const updateEvent = async (eventId, updates, userId) => {
  const event = await Event.findById(eventId);

  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    error.code = 'EVENT_NOT_FOUND';
    throw error;
  }

  // Get user to check role
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  // Verify ownership or admin role
  if (event.createdBy.toString() !== userId && user.role !== 'admin') {
    const error = new Error('Not authorized to update this event');
    error.statusCode = 403;
    error.code = 'UNAUTHORIZED';
    throw error;
  }

  // Prevent changing ownership
  delete updates.createdBy;

  // Update event
  Object.assign(event, updates);
  await event.save();

  return event;
};

/**
 * Delete event with ownership/admin verification
 * @param {string} eventId - Event ID
 * @param {string} userId - User ID making the deletion
 * @returns {Promise<Object>} Deleted event object
 */
export const deleteEvent = async (eventId, userId) => {
  const event = await Event.findById(eventId);

  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    error.code = 'EVENT_NOT_FOUND';
    throw error;
  }

  // Get user to check role
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  // Verify ownership or admin role
  if (event.createdBy.toString() !== userId && user.role !== 'admin') {
    const error = new Error('Not authorized to delete this event');
    error.statusCode = 403;
    error.code = 'UNAUTHORIZED';
    throw error;
  }

  // Delete event
  await Event.findByIdAndDelete(eventId);

  return event;
};

/**
 * Get events by distance using MongoDB geospatial queries
 * @param {number} longitude - Longitude coordinate
 * @param {number} latitude - Latitude coordinate
 * @param {number} maxDistance - Maximum distance in meters (default: 50000m = 50km)
 * @param {Object} additionalFilters - Additional filter parameters
 * @param {Object} pagination - Pagination parameters
 * @returns {Promise<Object>} Events and pagination info
 */
export const getEventsByDistance = async (
  longitude,
  latitude,
  maxDistance = 50000,
  additionalFilters = {},
  pagination = {}
) => {
  const { page = 1, limit = 20 } = pagination;
  const skip = (page - 1) * limit;

  // Build query with geospatial filter
  const query = {
    coordinates: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [longitude, latitude]
        },
        $maxDistance: maxDistance
      }
    }
  };

  // Add additional filters
  if (additionalFilters.eventType) {
    query.eventType = additionalFilters.eventType;
  }
  if (additionalFilters.difficulty) {
    query.difficulty = additionalFilters.difficulty;
  }
  if (additionalFilters.theme) {
    query.theme = { $regex: additionalFilters.theme, $options: 'i' };
  }
  if (additionalFilters.snacksAvailable !== undefined) {
    query.snacksAvailable = additionalFilters.snacksAvailable;
  }
  if (additionalFilters.verified !== undefined) {
    query.verified = additionalFilters.verified;
  }

  // Execute query with pagination
  // Note: $near doesn't work well with skip/limit, so we fetch and slice
  const events = await Event.find(query)
    .populate('createdBy', 'name email role')
    .populate('organizer') // Populate polymorphic organizer
    .limit(limit + skip);

  const paginatedEvents = events.slice(skip, skip + limit);
  const total = events.length;

  return {
    events: paginatedEvents,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  };
};
