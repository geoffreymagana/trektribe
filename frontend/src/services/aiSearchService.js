import api from './api'

/**
 * AI Search API service
 */

export const aiSearchService = {
  /**
   * Search events using natural language query
   * @param {string} query - Natural language search query
   * @returns {Promise} Search results with parsed filters and matching events
   */
  search: async (query) => {
    const response = await api.post('/ai/search', { query })
    return response.data
  },
}
