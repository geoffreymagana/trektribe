import express from 'express';
import { authenticate, requireRoles } from '../middlewares/authMiddleware.js';
import {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getEventsByDistance
} from '../services/eventService.js';

const router = express.Router();

/**
 * POST /api/events
 * Create a new event (corporate/admin only)
 */
router.post('/', authenticate, requireRoles(['corporate', 'admin']), async (req, res, next) => {
  try {
    const event = await createEvent(req.body, req.user._id.toString());
    
    res.status(201).json({
      success: true,
      data: event
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/events
 * Get events with query parameter filtering and pagination
 */
router.get('/', async (req, res, next) => {
  try {
    const filters = {
      eventType: req.query.eventType,
      difficulty: req.query.difficulty,
      theme: req.query.theme,
      snacksAvailable: req.query.snacksAvailable === 'true' ? true : 
                       req.query.snacksAvailable === 'false' ? false : undefined,
      verified: req.query.verified === 'true' ? true :
                req.query.verified === 'false' ? false : undefined,
      createdBy: req.query.createdBy,
      startDate: req.query.startDate,
      endDate: req.query.endDate
    };

    // Remove undefined values
    Object.keys(filters).forEach(key => 
      filters[key] === undefined && delete filters[key]
    );

    const pagination = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 20
    };

    const result = await getEvents(filters, pagination);

    res.status(200).json({
      success: true,
      data: result.events,
      pagination: result.pagination
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/events/nearby
 * Get events by geolocation filtering
 */
router.get('/nearby', async (req, res, next) => {
  try {
    const { longitude, latitude, maxDistance } = req.query;

    if (!longitude || !latitude) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_COORDINATES',
          message: 'Longitude and latitude are required'
        }
      });
    }

    const lon = parseFloat(longitude);
    const lat = parseFloat(latitude);
    const distance = maxDistance ? parseFloat(maxDistance) : 50000; // Default 50km

    if (isNaN(lon) || isNaN(lat) || lon < -180 || lon > 180 || lat < -90 || lat > 90) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_COORDINATES',
          message: 'Invalid coordinates provided'
        }
      });
    }

    const additionalFilters = {
      eventType: req.query.eventType,
      difficulty: req.query.difficulty,
      theme: req.query.theme,
      snacksAvailable: req.query.snacksAvailable === 'true' ? true :
                       req.query.snacksAvailable === 'false' ? false : undefined,
      verified: req.query.verified === 'true' ? true :
                req.query.verified === 'false' ? false : undefined
    };

    // Remove undefined values
    Object.keys(additionalFilters).forEach(key =>
      additionalFilters[key] === undefined && delete additionalFilters[key]
    );

    const pagination = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 20
    };

    const result = await getEventsByDistance(lon, lat, distance, additionalFilters, pagination);

    res.status(200).json({
      success: true,
      data: result.events,
      pagination: result.pagination
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/events/:id
 * Get single event details
 */
router.get('/:id', async (req, res, next) => {
  try {
    const event = await getEventById(req.params.id);

    res.status(200).json({
      success: true,
      data: event
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/events/:id
 * Update event with ownership check
 */
router.put('/:id', authenticate, async (req, res, next) => {
  try {
    const event = await updateEvent(req.params.id, req.body, req.user._id.toString());

    res.status(200).json({
      success: true,
      data: event
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/events/:id
 * Delete event with ownership/admin check
 */
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const event = await deleteEvent(req.params.id, req.user._id.toString());

    res.status(200).json({
      success: true,
      data: event,
      message: 'Event deleted successfully'
    });
  } catch (error) {
    next(error);
  }
});

export default router;
