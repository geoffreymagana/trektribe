import { validateToken } from '../services/authService.js';
import User from '../models/User.js';
import { AuthenticationError, AuthorizationError, NotFoundError } from '../utils/errors.js';

/**
 * Middleware to authenticate user via JWT token
 * Extracts token from Authorization header and validates it
 * Attaches user object to req.user
 */
export const authenticate = async (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthenticationError('No authentication token provided');
    }

    // Extract token
    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Validate token
    const decoded = validateToken(token);

    // Get user from database
    const user = await User.findById(decoded.userId);

    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Check if account is active
    if (!user.isActive()) {
      throw new AuthorizationError('Account is suspended or banned');
    }

    // Attach user to request object
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Middleware to check if user has required role
 * Must be used after authenticate middleware
 * @param {string} role - Required role
 */
export const requireRole = (role) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        throw new AuthenticationError('User not authenticated');
      }

      // Admin has access to everything
      if (req.user.role === 'admin') {
        return next();
      }

      if (req.user.role !== role) {
        throw new AuthorizationError(`This action requires ${role} role`);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Middleware to check if user has one of the required roles
 * Must be used after authenticate middleware
 * @param {Array<string>} roles - Array of required roles
 */
export const requireRoles = (roles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        throw new AuthenticationError('User not authenticated');
      }

      // Admin has access to everything
      if (req.user.role === 'admin') {
        return next();
      }

      if (!roles.includes(req.user.role)) {
        throw new AuthorizationError(`This action requires one of the following roles: ${roles.join(', ')}`);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Optional authentication middleware
 * Attaches user to req.user if token is valid, but doesn't fail if no token
 * Useful for routes that work differently for authenticated vs unauthenticated users
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.substring(7);
    const decoded = validateToken(token);
    const user = await User.findById(decoded.userId);

    if (user && user.isActive()) {
      req.user = user;
    }

    next();
  } catch (error) {
    // If token is invalid, just continue without user
    next();
  }
};
