import express from 'express';
import { parseQuery } from '../services/aiSearchService.js';
import { getEvents } from '../services/eventService.js';

const router = express.Router();

/**
 * POST /api/ai/search
 * Natural language event search endpoint
 */
router.post('/search', async (req, res, next) => {
  try {
    const startTime = Date.now();
    
    const { query } = req.body;

    // Validate query
    if (!query || typeof query !== 'string' || query.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_QUERY',
          message: 'Query must be a non-empty string'
        }
      });
    }

    // Parse natural language query into filters
    const filters = parseQuery(query);

    // Get pagination from request
    const pagination = {
      page: parseInt(req.body.page) || 1,
      limit: parseInt(req.body.limit) || 20
    };

    // Search events using parsed filters
    const result = await getEvents(filters, pagination);

    // Calculate response time
    const responseTime = Date.now() - startTime;

    // Return formatted search results with metadata
    res.status(200).json({
      success: true,
      data: {
        query: query,
        parsedFilters: filters,
        events: result.events,
        pagination: result.pagination
      },
      metadata: {
        responseTime: `${responseTime}ms`,
        resultsCount: result.events.length
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
