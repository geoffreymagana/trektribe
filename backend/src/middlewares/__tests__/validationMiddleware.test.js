import { ValidationError } from '../../utils/errors.js';

describe('Validation Middleware', () => {
  describe('ValidationError formatting', () => {
    it('should create ValidationError with formatted details', () => {
      const mockErrors = [
        { path: 'email', msg: 'Invalid email', value: 'test@' },
        { path: 'name', msg: 'Name is required', value: '' }
      ];

      const formattedErrors = mockErrors.map(error => ({
        field: error.path || error.param,
        message: error.msg,
        value: error.value
      }));

      const validationError = new ValidationError('Invalid input data', formattedErrors);

      expect(validationError).toBeInstanceOf(ValidationError);
      expect(validationError.message).toBe('Invalid input data');
      expect(validationError.statusCode).toBe(400);
      expect(validationError.code).toBe('VALIDATION_ERROR');
      expect(validationError.details).toEqual([
        { field: 'email', message: 'Invalid email', value: 'test@' },
        { field: 'name', message: 'Name is required', value: '' }
      ]);
    });

    it('should handle errors with param field instead of path', () => {
      const mockErrors = [
        { param: 'userId', msg: 'Invalid user ID', value: 'abc' }
      ];

      const formattedErrors = mockErrors.map(error => ({
        field: error.path || error.param,
        message: error.msg,
        value: error.value
      }));

      const validationError = new ValidationError('Invalid input data', formattedErrors);

      expect(validationError.details).toEqual([
        { field: 'userId', message: 'Invalid user ID', value: 'abc' }
      ]);
    });
  });
});
