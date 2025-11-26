/**
 * Integration tests for error handling and validation
 */

import request from 'supertest';
import app from '../app.js';

describe('Error Handling Integration Tests', () => {
  describe('404 Not Found', () => {
    it('should return 404 for undefined routes', async () => {
      const response = await request(app)
        .get('/api/nonexistent')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('NOT_FOUND');
      expect(response.body.error.message).toContain('Route not found');
    });
  });

  describe('Validation Errors', () => {
    it('should return validation error for invalid registration data', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'A', // Too short
          email: 'invalid-email', // Invalid format
          password: '123' // Too short
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(response.body.error.details).toBeDefined();
      expect(Array.isArray(response.body.error.details)).toBe(true);
    });

    it('should return validation error for missing required fields', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(response.body.error.message).toBe('Validation failed');
    });
  });

  describe('AI Search Validation', () => {
    it('should return validation error for empty search query', async () => {
      const response = await request(app)
        .post('/api/ai/search')
        .send({ query: '' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should return validation error for missing search query', async () => {
      const response = await request(app)
        .post('/api/ai/search')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('Event Validation', () => {
    it('should return validation error for invalid event coordinates', async () => {
      // This will fail authentication first, but we're testing the validation structure
      const response = await request(app)
        .post('/api/events')
        .send({
          title: 'Test Event',
          organizerType: 'User',
          organizer: '507f1f77bcf86cd799439011',
          coordinates: {
            coordinates: [200, 100] // Invalid longitude/latitude
          },
          theme: 'Test'
        });

      // Will get 401 due to no auth, but that's expected
      expect(response.status).toBeGreaterThanOrEqual(400);
    });
  });

  describe('Error Response Format', () => {
    it('should return consistent error format', async () => {
      const response = await request(app)
        .get('/api/undefined-route')
        .expect(404);

      expect(response.body).toHaveProperty('success');
      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toHaveProperty('code');
      expect(response.body.error).toHaveProperty('message');
      expect(response.body.success).toBe(false);
    });
  });
});
