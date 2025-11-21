/**
 * Query keys for React Query cache management
 * Organized by feature domain for easy invalidation
 */

export const queryKeys = {
  // Authentication
  auth: {
    me: ['auth', 'me'],
  },

  // Events
  events: {
    all: ['events'],
    list: (filters) => ['events', 'list', filters],
    detail: (id) => ['events', 'detail', id],
    nearby: (coordinates, radius) => ['events', 'nearby', coordinates, radius],
  },

  // AI Search
  aiSearch: {
    all: ['ai-search'],
    query: (searchQuery) => ['ai-search', 'query', searchQuery],
  },

  // Users
  users: {
    profile: ['users', 'profile'],
    preferences: ['users', 'preferences'],
    savedEvents: ['users', 'saved-events'],
    attendingEvents: ['users', 'attending-events'],
    recommendations: ['users', 'recommendations'],
  },

  // Admin
  admin: {
    users: (filters) => ['admin', 'users', filters],
    events: (filters) => ['admin', 'events', filters],
    analytics: ['admin', 'analytics'],
  },

  // Corporate
  corporate: {
    events: ['corporate', 'events'],
    eventAnalytics: (eventId) => ['corporate', 'event-analytics', eventId],
  },

  // Organizations
  organizations: {
    all: ['organizations'],
    list: (filters) => ['organizations', 'list', filters],
    detail: (id) => ['organizations', 'detail', id],
    events: (id, type) => ['organizations', id, 'events', type],
    members: (id) => ['organizations', id, 'members'],
  },

  // Bookings
  bookings: {
    all: ['bookings'],
    list: ['bookings', 'list'],
    detail: (id) => ['bookings', 'detail', id],
    eventBookings: (eventId) => ['bookings', 'event', eventId],
  },

  // Reviews
  reviews: {
    all: ['reviews'],
    eventReviews: (eventId, page) => ['reviews', 'event', eventId, page],
    userReviews: (userId) => ['reviews', 'user', userId],
  },
}
