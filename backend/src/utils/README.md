# Error Handling and Validation

This directory contains the error handling utilities for the TrekTribe backend API.

## Custom Error Classes

All custom error classes extend from `ApiError` and provide standardized error responses with appropriate HTTP status codes.

### Available Error Classes

#### `ValidationError` (400 Bad Request)
Used when input validation fails.

```javascript
import { ValidationError } from './utils/errors.js';

throw new ValidationError('Invalid input', [
  { field: 'email', message: 'Invalid email format' }
]);
```

#### `AuthenticationError` (401 Unauthorized)
Used when authentication fails or token is invalid.

```javascript
import { AuthenticationError } from './utils/errors.js';

throw new AuthenticationError('Invalid token');
```

#### `AuthorizationError` (403 Forbidden)
Used when user lacks permission to access a resource.

```javascript
import { AuthorizationError } from './utils/errors.js';

throw new AuthorizationError('Access denied');
```

#### `NotFoundError` (404 Not Found)
Used when a requested resource doesn't exist.

```javascript
import { NotFoundError } from './utils/errors.js';

throw new NotFoundError('User not found');
```

#### `ConflictError` (409 Conflict)
Used when a resource already exists (e.g., duplicate email).

```javascript
import { ConflictError } from './utils/errors.js';

throw new ConflictError('Email already exists');
```

#### `ServerError` (500 Internal Server Error)
Used for unexpected server errors.

```javascript
import { ServerError } from './utils/errors.js';

throw new ServerError('Database connection failed');
```

## Error Response Format

All errors return a consistent JSON structure:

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

### Development Mode

In development mode (`NODE_ENV=development`), error responses include stack traces:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error message",
    "stack": "Error stack trace..."
  }
}
```

## Automatic Error Handling

The global error handler automatically handles:

- **Mongoose Validation Errors**: Converted to 400 with field-level details
- **Mongoose Duplicate Key Errors**: Converted to 409 with conflicting field info
- **Mongoose Cast Errors**: Converted to 400 for invalid ObjectIds
- **JWT Errors**: Converted to 401 for invalid or expired tokens
- **Custom API Errors**: Handled with their specified status codes
- **Generic Errors**: Converted to 500 Internal Server Error

## Usage in Services

### Throwing Errors

```javascript
import { NotFoundError, AuthorizationError } from '../utils/errors.js';

export const getEventById = async (eventId) => {
  const event = await Event.findById(eventId);
  
  if (!event) {
    throw new NotFoundError('Event not found');
  }
  
  return event;
};

export const updateEvent = async (eventId, updates, userId) => {
  const event = await Event.findById(eventId);
  
  if (!event) {
    throw new NotFoundError('Event not found');
  }
  
  if (event.createdBy.toString() !== userId) {
    throw new AuthorizationError('Not authorized to update this event');
  }
  
  Object.assign(event, updates);
  await event.save();
  
  return event;
};
```

### Using asyncHandler

The `asyncHandler` wrapper eliminates the need for try-catch blocks in route handlers:

```javascript
import { asyncHandler } from '../middlewares/errorHandler.js';

// Without asyncHandler (verbose)
router.get('/events/:id', async (req, res, next) => {
  try {
    const event = await getEventById(req.params.id);
    res.json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
});

// With asyncHandler (clean)
router.get('/events/:id', asyncHandler(async (req, res) => {
  const event = await getEventById(req.params.id);
  res.json({ success: true, data: event });
}));
```

## Validation Middleware

The validation middleware uses `express-validator` to validate request data before it reaches controllers.

### Available Validation Rules

- `authValidation.register` - User registration
- `authValidation.login` - User login
- `eventValidation.create` - Event creation
- `eventValidation.update` - Event updates
- `eventValidation.getById` - Event ID parameter
- `eventValidation.nearby` - Geolocation search
- `userValidation.updateProfile` - Profile updates
- `userValidation.updatePreferences` - Preference updates
- `userValidation.saveEvent` - Save event to favorites
- `userValidation.attendEvent` - Mark event as attending
- `organizationValidation.create` - Organization creation
- `organizationValidation.update` - Organization updates
- `organizationValidation.addMember` - Add member to organization
- `bookingValidation.create` - Booking creation
- `bookingValidation.updatePayment` - Payment status updates
- `reviewValidation.create` - Review creation
- `reviewValidation.update` - Review updates
- `adminValidation.suspendUser` - User suspension
- `adminValidation.approveEvent` - Event approval
- `aiSearchValidation.search` - AI search queries

### Usage in Routes

```javascript
import { eventValidation } from '../middlewares/validator.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

router.post('/events', 
  authenticate, 
  requireRoles(['corporate', 'admin']), 
  eventValidation.create,  // Validation middleware
  asyncHandler(async (req, res) => {
    const event = await createEvent(req.body, req.user._id);
    res.status(201).json({ success: true, data: event });
  })
);
```

## Testing

Error handling is tested at multiple levels:

1. **Unit Tests**: Test individual error classes (`src/utils/__tests__/errors.test.js`)
2. **Integration Tests**: Test error responses through API endpoints (`src/__tests__/errorHandling.integration.test.js`)

Run tests:
```bash
npm test
```
