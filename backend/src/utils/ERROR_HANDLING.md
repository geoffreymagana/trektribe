# Error Handling Guide

This document explains how to use the standardized error handling system in the TrekTribe backend.

## Custom Error Classes

The system provides several custom error classes located in `utils/errors.js`:

### Available Error Classes

1. **ValidationError** (400 Bad Request)
   - Use when input data fails validation
   - Can include detailed validation errors

2. **AuthenticationError** (401 Unauthorized)
   - Use when authentication fails or credentials are invalid

3. **AuthorizationError** (403 Forbidden)
   - Use when user lacks permission to access a resource

4. **NotFoundError** (404 Not Found)
   - Use when a requested resource does not exist

5. **ConflictError** (409 Conflict)
   - Use when a resource already exists or there's a conflict

6. **ServerError** (500 Internal Server Error)
   - Use for unexpected server errors

## Usage in Services

```javascript
import { NotFoundError, AuthorizationError } from '../utils/errors.js';

export const getEventById = async (eventId) => {
  const event = await Event.findById(eventId);
  
  if (!event) {
    throw new NotFoundError('Event not found');
  }
  
  return event;
};

export const deleteEvent = async (eventId, userId, userRole) => {
  const event = await Event.findById(eventId);
  
  if (!event) {
    throw new NotFoundError('Event not found');
  }
  
  // Check ownership
  if (event.createdBy.toString() !== userId.toString() && userRole !== 'admin') {
    throw new AuthorizationError('You do not have permission to delete this event');
  }
  
  await event.deleteOne();
  return { message: 'Event deleted successfully' };
};
```

## Usage in Controllers

Controllers should wrap service calls in try-catch and pass errors to the error middleware:

```javascript
export const getEvent = async (req, res, next) => {
  try {
    const event = await getEventById(req.params.id);
    
    res.status(200).json({
      success: true,
      data: { event }
    });
  } catch (error) {
    next(error); // Pass error to error middleware
  }
};
```

## Validation Middleware

### Using the Validation Middleware

The `validate` middleware works with `express-validator` to check for validation errors:

```javascript
import { body } from 'express-validator';
import { validate } from '../middlewares/validationMiddleware.js';

const createEventValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),
  body('theme')
    .trim()
    .notEmpty()
    .withMessage('Theme is required')
];

// Use in route
router.post('/events', createEventValidation, validate, createEvent);
```

### Pre-defined Validation Rules

Common validation rules are available in `middlewares/validationRules.js`:

```javascript
import { 
  createEventValidation,
  updateEventValidation,
  mongoIdValidation 
} from '../middlewares/validationRules.js';
import { validate } from '../middlewares/validationMiddleware.js';

router.post('/events', createEventValidation, validate, createEvent);
router.put('/events/:id', mongoIdValidation, updateEventValidation, validate, updateEvent);
```

## Error Response Format

All errors follow a standardized format:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {} // Optional, for validation errors
  }
}
```

### Example Responses

**Validation Error:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": [
      {
        "field": "email",
        "message": "Please provide a valid email address",
        "value": "invalid-email"
      }
    ]
  }
}
```

**Authentication Error:**
```json
{
  "success": false,
  "error": {
    "code": "AUTHENTICATION_ERROR",
    "message": "Invalid credentials"
  }
}
```

**Not Found Error:**
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Event not found"
  }
}
```

## Automatic Error Handling

The global error handler automatically handles:

1. **Mongoose Validation Errors** - Converted to ValidationError (400)
2. **Mongoose Duplicate Key Errors** - Converted to ConflictError (409)
3. **Mongoose CastErrors** (invalid ObjectId) - Converted to ValidationError (400)
4. **JWT Errors** - Converted to AuthenticationError (401)
5. **Generic Errors** - Returned as ServerError (500)

## Async Handler Wrapper

For routes that don't use try-catch, you can use the `asyncHandler` wrapper:

```javascript
import { asyncHandler } from '../middlewares/errorMiddleware.js';

router.get('/events/:id', asyncHandler(async (req, res) => {
  const event = await getEventById(req.params.id);
  
  res.status(200).json({
    success: true,
    data: { event }
  });
}));
```

## Development vs Production

- **Development**: Error responses include stack traces for debugging
- **Production**: Stack traces are omitted for security

Set `NODE_ENV=production` in production environments.

## Best Practices

1. **Always use custom error classes** instead of generic `Error`
2. **Provide meaningful error messages** that help users understand what went wrong
3. **Use validation middleware** for all POST/PUT routes
4. **Pass errors to next()** in controllers instead of handling them directly
5. **Don't expose sensitive information** in error messages
6. **Log errors** in production for monitoring (handled by error middleware)
