/**
 * Custom Error Classes for TrekTribe Platform
 * Provides standardized error handling with appropriate HTTP status codes
 */

/**
 * Base Application Error
 */
class AppError extends Error {
  constructor(message, statusCode, code) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Validation Error - 400 Bad Request
 * Used when input data fails validation
 */
export class ValidationError extends AppError {
  constructor(message = 'Invalid input data', details = null) {
    super(message, 400, 'VALIDATION_ERROR');
    this.details = details;
  }
}

/**
 * Authentication Error - 401 Unauthorized
 * Used when authentication fails or credentials are invalid
 */
export class AuthenticationError extends AppError {
  constructor(message = 'Authentication failed') {
    super(message, 401, 'AUTHENTICATION_ERROR');
  }
}

/**
 * Authorization Error - 403 Forbidden
 * Used when user lacks permission to access a resource
 */
export class AuthorizationError extends AppError {
  constructor(message = 'You do not have permission to perform this action') {
    super(message, 403, 'AUTHORIZATION_ERROR');
  }
}

/**
 * Not Found Error - 404 Not Found
 * Used when a requested resource does not exist
 */
export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(message, 404, 'NOT_FOUND');
  }
}

/**
 * Conflict Error - 409 Conflict
 * Used when a resource already exists or there's a conflict
 */
export class ConflictError extends AppError {
  constructor(message = 'Resource already exists') {
    super(message, 409, 'CONFLICT_ERROR');
  }
}

/**
 * Server Error - 500 Internal Server Error
 * Used for unexpected server errors
 */
export class ServerError extends AppError {
  constructor(message = 'Internal server error') {
    super(message, 500, 'INTERNAL_ERROR');
  }
}

/**
 * Helper function to create error response object
 * @param {Error} error - Error object
 * @param {boolean} includeStack - Whether to include stack trace
 * @returns {Object} Formatted error response
 */
export const formatErrorResponse = (error, includeStack = false) => {
  const response = {
    success: false,
    error: {
      code: error.code || 'INTERNAL_ERROR',
      message: error.message || 'An unexpected error occurred'
    }
  };

  // Add details if available (for validation errors)
  if (error.details) {
    response.error.details = error.details;
  }

  // Add stack trace in development mode
  if (includeStack && error.stack) {
    response.error.stack = error.stack;
  }

  return response;
};

export default AppError;
