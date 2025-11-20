import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const SALT_ROUNDS = 10;

/**
 * Register a new user with hashed password
 * @param {string} name - User's name
 * @param {string} email - User's email
 * @param {string} password - User's password (will be hashed)
 * @param {string} role - User's role (default: 'user')
 * @returns {Promise<Object>} Created user object (without password)
 */
export const registerUser = async (name, email, password, role = 'user') => {
  // Check if user already exists
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    const error = new Error('User with this email already exists');
    error.statusCode = 409;
    error.code = 'USER_EXISTS';
    throw error;
  }

  // Hash password with bcrypt (10 rounds)
  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  // Create new user
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password: hashedPassword,
    role
  });

  // Return user without password
  const userObject = user.toObject();
  delete userObject.password;
  
  return userObject;
};

/**
 * Login user with email and password
 * @param {string} email - User's email
 * @param {string} password - User's password
 * @returns {Promise<Object>} Object containing user and JWT token
 */
export const loginUser = async (email, password) => {
  // Find user by email and include password field
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  
  if (!user) {
    const error = new Error('Invalid credentials');
    error.statusCode = 401;
    error.code = 'INVALID_CREDENTIALS';
    throw error;
  }

  // Check if account is active
  if (!user.isActive()) {
    const error = new Error('Account is suspended or banned');
    error.statusCode = 403;
    error.code = 'ACCOUNT_SUSPENDED';
    throw error;
  }

  // Compare password with hashed password
  const isPasswordValid = await bcrypt.compare(password, user.password);
  
  if (!isPasswordValid) {
    const error = new Error('Invalid credentials');
    error.statusCode = 401;
    error.code = 'INVALID_CREDENTIALS';
    throw error;
  }

  // Generate JWT token
  const token = generateToken(user);

  // Return user without password and token
  const userObject = user.toObject();
  delete userObject.password;

  return {
    user: userObject,
    token
  };
};

/**
 * Generate JWT token with 24-hour expiration
 * @param {Object} user - User object
 * @returns {string} JWT token
 */
export const generateToken = (user) => {
  const payload = {
    userId: user._id,
    email: user.email,
    role: user.role
  };

  const token = jwt.sign(
    payload,
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '24h' }
  );

  return token;
};

/**
 * Validate JWT token
 * @param {string} token - JWT token to validate
 * @returns {Object} Decoded token payload
 */
export const validateToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded;
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      const err = new Error('Token has expired');
      err.statusCode = 401;
      err.code = 'TOKEN_EXPIRED';
      throw err;
    } else if (error.name === 'JsonWebTokenError') {
      const err = new Error('Invalid token');
      err.statusCode = 401;
      err.code = 'INVALID_TOKEN';
      throw err;
    }
    throw error;
  }
};

/**
 * Check if user has required role
 * @param {Object} user - User object
 * @param {string} requiredRole - Required role
 * @returns {boolean} True if user has required role
 */
export const checkRole = (user, requiredRole) => {
  // Admin has access to everything
  if (user.role === 'admin') {
    return true;
  }
  
  return user.role === requiredRole;
};

/**
 * Check if user has one of the required roles
 * @param {Object} user - User object
 * @param {Array<string>} requiredRoles - Array of required roles
 * @returns {boolean} True if user has one of the required roles
 */
export const checkRoles = (user, requiredRoles) => {
  // Admin has access to everything
  if (user.role === 'admin') {
    return true;
  }
  
  return requiredRoles.includes(user.role);
};
