import { validationResult } from 'express-validator';
import { ValidationError } from '../utils/errors.js';

/**
 * Validation Middleware
 * Checks for validation errors from express-validator and throws ValidationError if any exist
 * 
 * Usage: Add this middleware after express-validator validation rules
 * Example: router.post('/endpoint', validationRules, validate, controller)
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    // Format validation errors
    const formattedErrors = errors.array().map(error => ({
      field: error.path || error.param,
      message: error.msg,
      value: error.value
    }));

    // Throw ValidationError with formatted details
    throw new ValidationError('Invalid input data', formattedErrors);
  }

  next();
};

export default validate;
