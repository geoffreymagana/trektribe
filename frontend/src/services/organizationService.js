import api from './api'

/**
 * Organization API service
 */

export const organizationService = {
  /**
   * Get list of organizations
   * @param {Object} filters - Filter parameters
   * @returns {Promise} List of organizations
   */
  getOrganizations: async (filters = {}) => {
    const response = await api.get('/organizations', { params: filters })
    return response.data
  },

  /**
   * Get single organization by ID
   * @param {string} organizationId - Organization ID
   * @returns {Promise} Organization details
   */
  getOrganizationById: async (organizationId) => {
    const response = await api.get(`/organizations/${organizationId}`)
    return response.data
  },

  /**
   * Create a new organization
   * @param {Object} organizationData - Organization data
   * @returns {Promise} Created organization
   */
  createOrganization: async (organizationData) => {
    const response = await api.post('/organizations', organizationData)
    return response.data
  },

  /**
   * Update an organization
   * @param {string} organizationId - Organization ID
   * @param {Object} updates - Updated organization data
   * @returns {Promise} Updated organization
   */
  updateOrganization: async (organizationId, updates) => {
    const response = await api.put(`/organizations/${organizationId}`, updates)
    return response.data
  },

  /**
   * Delete an organization
   * @param {string} organizationId - Organization ID
   * @returns {Promise} Deletion confirmation
   */
  deleteOrganization: async (organizationId) => {
    const response = await api.delete(`/organizations/${organizationId}`)
    return response.data
  },

  /**
   * Add a member to an organization
   * @param {string} organizationId - Organization ID
   * @param {string} userId - User ID to add
   * @returns {Promise} Updated organization
   */
  addMember: async (organizationId, userId) => {
    const response = await api.post(`/organizations/${organizationId}/members`, {
      userId,
    })
    return response.data
  },

  /**
   * Remove a member from an organization
   * @param {string} organizationId - Organization ID
   * @param {string} userId - User ID to remove
   * @returns {Promise} Updated organization
   */
  removeMember: async (organizationId, userId) => {
    const response = await api.delete(
      `/organizations/${organizationId}/members/${userId}`
    )
    return response.data
  },

  /**
   * Follow an organization
   * @param {string} organizationId - Organization ID
   * @returns {Promise} Updated organization
   */
  followOrganization: async (organizationId) => {
    const response = await api.post(`/organizations/${organizationId}/follow`)
    return response.data
  },

  /**
   * Unfollow an organization
   * @param {string} organizationId - Organization ID
   * @returns {Promise} Updated organization
   */
  unfollowOrganization: async (organizationId) => {
    const response = await api.delete(`/organizations/${organizationId}/follow`)
    return response.data
  },

  /**
   * Get organization's events
   * @param {string} organizationId - Organization ID
   * @param {string} type - Event type filter (upcoming/past)
   * @returns {Promise} List of organization events
   */
  getOrganizationEvents: async (organizationId, type = 'upcoming') => {
    const response = await api.get(`/organizations/${organizationId}/events`, {
      params: { type },
    })
    return response.data
  },
}
