import User from '../models/User.js';
import Event from '../models/Event.js';

/**
 * Get user profile with populated saved events
 * @param {string} userId - User ID
 * @returns {Promise<Object>} User profile with populated savedEvents
 */
export const getUserProfile = async (userId) => {
  const user = await User.findById(userId)
    .populate('savedEvents')
    .populate('attendingHistory');

  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  // Return user without password
  const userObject = user.toObject();
  delete userObject.password;

  return userObject;
};

/**
 * Update user preferences
 * @param {string} userId - User ID
 * @param {Object} preferences - User preferences object
 * @param {Array<string>} preferences.eventTypes - Preferred event types
 * @param {Array<string>} preferences.difficulty - Preferred difficulty levels
 * @param {Array<string>} preferences.themes - Preferred themes
 * @param {number} preferences.maxDistance - Maximum distance preference
 * @returns {Promise<Object>} Updated user object
 */
export const updatePreferences = async (userId, preferences) => {
  const user = await User.findById(userId);

  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  // Update preferences
  if (preferences.eventTypes !== undefined) {
    user.preferences.eventTypes = preferences.eventTypes;
  }
  if (preferences.difficulty !== undefined) {
    user.preferences.difficulty = preferences.difficulty;
  }
  if (preferences.themes !== undefined) {
    user.preferences.themes = preferences.themes;
  }
  if (preferences.maxDistance !== undefined) {
    user.preferences.maxDistance = preferences.maxDistance;
  }

  await user.save();

  // Return user without password
  const userObject = user.toObject();
  delete userObject.password;

  return userObject;
};

/**
 * Save an event to user's savedEvents array
 * @param {string} userId - User ID
 * @param {string} eventId - Event ID to save
 * @returns {Promise<Object>} Updated user object
 */
export const saveEvent = async (userId, eventId) => {
  const user = await User.findById(userId);

  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  // Check if event exists
  const event = await Event.findById(eventId);
  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    error.code = 'EVENT_NOT_FOUND';
    throw error;
  }

  // Check if event is already saved
  if (user.savedEvents.includes(eventId)) {
    const error = new Error('Event already saved');
    error.statusCode = 409;
    error.code = 'EVENT_ALREADY_SAVED';
    throw error;
  }

  // Add event to savedEvents
  user.savedEvents.push(eventId);
  await user.save();

  // Return user without password
  const userObject = user.toObject();
  delete userObject.password;

  return userObject;
};

/**
 * Remove an event from user's savedEvents array
 * @param {string} userId - User ID
 * @param {string} eventId - Event ID to unsave
 * @returns {Promise<Object>} Updated user object
 */
export const unsaveEvent = async (userId, eventId) => {
  const user = await User.findById(userId);

  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  // Check if event is in savedEvents
  const eventIndex = user.savedEvents.indexOf(eventId);
  if (eventIndex === -1) {
    const error = new Error('Event not in saved events');
    error.statusCode = 404;
    error.code = 'EVENT_NOT_SAVED';
    throw error;
  }

  // Remove event from savedEvents
  user.savedEvents.splice(eventIndex, 1);
  await user.save();

  // Return user without password
  const userObject = user.toObject();
  delete userObject.password;

  return userObject;
};

/**
 * Add an event to user's attending history
 * @param {string} userId - User ID
 * @param {string} eventId - Event ID to add to attending history
 * @returns {Promise<Object>} Updated user object
 */
export const addToAttendingHistory = async (userId, eventId) => {
  const user = await User.findById(userId);

  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  // Check if event exists
  const event = await Event.findById(eventId);
  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    error.code = 'EVENT_NOT_FOUND';
    throw error;
  }

  // Check if event is already in attending history
  if (user.attendingHistory.includes(eventId)) {
    const error = new Error('Event already in attending history');
    error.statusCode = 409;
    error.code = 'EVENT_ALREADY_ATTENDING';
    throw error;
  }

  // Add event to attendingHistory
  user.attendingHistory.push(eventId);
  await user.save();

  // Return user without password
  const userObject = user.toObject();
  delete userObject.password;

  return userObject;
};

/**
 * Get personalized event recommendations for a user
 * @param {string} userId - User ID
 * @param {number} limit - Maximum number of recommendations (default: 10)
 * @returns {Promise<Array>} Array of recommended events
 */
export const getRecommendations = async (userId, limit = 10) => {
  const user = await User.findById(userId);

  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  // Build query based on user preferences
  const query = {};

  // Filter by preferred event types
  if (user.preferences.eventTypes && user.preferences.eventTypes.length > 0) {
    query.eventType = { $in: user.preferences.eventTypes };
  }

  // Filter by preferred difficulty levels
  if (user.preferences.difficulty && user.preferences.difficulty.length > 0) {
    query.difficulty = { $in: user.preferences.difficulty };
  }

  // Filter by preferred themes
  if (user.preferences.themes && user.preferences.themes.length > 0) {
    query.theme = { $in: user.preferences.themes };
  }

  // Exclude events already in attending history
  if (user.attendingHistory && user.attendingHistory.length > 0) {
    query._id = { $nin: user.attendingHistory };
  }

  // Only show verified events or events with upcoming dates
  query.$or = [
    { verified: true },
    { eventDate: { $gte: new Date() } }
  ];

  // Fetch events matching preferences
  let recommendations = await Event.find(query)
    .sort({ createdAt: -1 }) // Most recent first
    .limit(limit * 2); // Fetch more to allow for scoring

  // Calculate relevance score for each event
  recommendations = recommendations.map(event => {
    let score = 0;

    // Score based on matching preferences
    if (user.preferences.eventTypes && user.preferences.eventTypes.includes(event.eventType)) {
      score += 3;
    }

    if (user.preferences.difficulty && user.preferences.difficulty.includes(event.difficulty)) {
      score += 2;
    }

    if (user.preferences.themes && user.preferences.themes.includes(event.theme)) {
      score += 2;
    }

    // Boost verified events
    if (event.verified) {
      score += 1;
    }

    // Boost events with upcoming dates
    if (event.eventDate && event.eventDate > new Date()) {
      score += 1;
    }

    return {
      event: event.toObject(),
      score
    };
  });

  // Sort by relevance score (highest first)
  recommendations.sort((a, b) => b.score - a.score);

  // Return top recommendations without scores
  return recommendations.slice(0, limit).map(rec => rec.event);
};
