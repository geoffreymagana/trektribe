import {
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ConflictError,
  ServerError,
  formatErrorResponse
} from '../errors.js';

describe('Custom Error Classes', () => {
  describe('ValidationError', () => {
    it('should create validation error with correct properties', () => {
      const error = new ValidationError('Invalid data', [{ field: 'email', message: 'Invalid email' }]);
      
      expect(error.message).toBe('Invalid data');
      expect(error.statusCode).toBe(400);
      expect(error.code).toBe('VALIDATION_ERROR');
      expect(error.details).toEqual([{ field: 'email', message: 'Invalid email' }]);
      expect(error.isOperational).toBe(true);
    });

    it('should use default message when none provided', () => {
      const error = new ValidationError();
      expect(error.message).toBe('Invalid input data');
    });
  });

  describe('AuthenticationError', () => {
    it('should create authentication error with correct properties', () => {
      const error = new AuthenticationError('Invalid credentials');
      
      expect(error.message).toBe('Invalid credentials');
      expect(error.statusCode).toBe(401);
      expect(error.code).toBe('AUTHENTICATION_ERROR');
      expect(error.isOperational).toBe(true);
    });

    it('should use default message when none provided', () => {
      const error = new AuthenticationError();
      expect(error.message).toBe('Authentication failed');
    });
  });

  describe('AuthorizationError', () => {
    it('should create authorization error with correct properties', () => {
      const error = new AuthorizationError('Access denied');
      
      expect(error.message).toBe('Access denied');
      expect(error.statusCode).toBe(403);
      expect(error.code).toBe('AUTHORIZATION_ERROR');
      expect(error.isOperational).toBe(true);
    });

    it('should use default message when none provided', () => {
      const error = new AuthorizationError();
      expect(error.message).toBe('You do not have permission to perform this action');
    });
  });

  describe('NotFoundError', () => {
    it('should create not found error with correct properties', () => {
      const error = new NotFoundError('User not found');
      
      expect(error.message).toBe('User not found');
      expect(error.statusCode).toBe(404);
      expect(error.code).toBe('NOT_FOUND');
      expect(error.isOperational).toBe(true);
    });

    it('should use default message when none provided', () => {
      const error = new NotFoundError();
      expect(error.message).toBe('Resource not found');
    });
  });

  describe('ConflictError', () => {
    it('should create conflict error with correct properties', () => {
      const error = new ConflictError('User already exists');
      
      expect(error.message).toBe('User already exists');
      expect(error.statusCode).toBe(409);
      expect(error.code).toBe('CONFLICT_ERROR');
      expect(error.isOperational).toBe(true);
    });

    it('should use default message when none provided', () => {
      const error = new ConflictError();
      expect(error.message).toBe('Resource already exists');
    });
  });

  describe('ServerError', () => {
    it('should create server error with correct properties', () => {
      const error = new ServerError('Database connection failed');
      
      expect(error.message).toBe('Database connection failed');
      expect(error.statusCode).toBe(500);
      expect(error.code).toBe('INTERNAL_ERROR');
      expect(error.isOperational).toBe(true);
    });

    it('should use default message when none provided', () => {
      const error = new ServerError();
      expect(error.message).toBe('Internal server error');
    });
  });

  describe('formatErrorResponse', () => {
    it('should format error response without stack trace', () => {
      const error = new ValidationError('Invalid data', [{ field: 'email' }]);
      const response = formatErrorResponse(error, false);
      
      expect(response).toEqual({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid data',
          details: [{ field: 'email' }]
        }
      });
      expect(response.error.stack).toBeUndefined();
    });

    it('should format error response with stack trace', () => {
      const error = new AuthenticationError('Invalid token');
      error.stack = 'Error stack trace';
      const response = formatErrorResponse(error, true);
      
      expect(response).toEqual({
        success: false,
        error: {
          code: 'AUTHENTICATION_ERROR',
          message: 'Invalid token',
          stack: 'Error stack trace'
        }
      });
    });

    it('should handle errors without details', () => {
      const error = new NotFoundError('Resource not found');
      const response = formatErrorResponse(error, false);
      
      expect(response).toEqual({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Resource not found'
        }
      });
      expect(response.error.details).toBeUndefined();
    });

    it('should handle generic errors', () => {
      const error = new Error('Something went wrong');
      const response = formatErrorResponse(error, false);
      
      expect(response).toEqual({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Something went wrong'
        }
      });
    });
  });
});
