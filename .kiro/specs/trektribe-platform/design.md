# TrekTribe Platform Design Document

## Overview

TrekTribe is a full-stack MERN application that connects outdoor enthusiasts with events through AI-powered search and role-based access control. The architecture separates concerns between a Node.js/Express backend with MongoDB and a React frontend with Tailwind CSS. The system supports four user roles (visitor, registered user, corporate, admin) with distinct capabilities and interfaces.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph Frontend
        A[React App + Vite]
        B[Public Pages]
        C[User Dashboard]
        D[Corporate Portal]
        E[Admin Console]
    end
    
    subgraph Backend
        F[Express API Server]
        G[Auth Middleware]
        H[Route Handlers]
        I[Service Layer]
        J[MongoDB + Mongoose]
    end
    
    subgraph External
        K[AI Search Service]
    end
    
    A --> B
    A --> C
    A --> D
    A --> E
    
    B --> F
    C --> F
    D --> F
    E --> F
    
    F --> G
    G --> H
    H --> I
    I --> J
    I --> K
```

### Technology Stack

**Backend:**
- Node.js + Express.js for API server
- MongoDB with Mongoose ODM for data persistence
- JWT for stateless authentication
- bcrypt for password hashing
- Express middleware for validation and error handling

**Frontend:**
- React 18 with Vite for fast development
- Tailwind CSS for styling
- React Query for server state management
- Context API for global auth state
- Axios for HTTP requests
- React Router for navigation

## Components and Interfaces

### Backend Components

#### 1. Authentication Service

**Responsibilities:**
- User registration with password hashing
- Login with JWT generation
- Token validation and refresh
- Role-based access control

**Key Methods:**
```javascript
registerUser(name, email, password, role)
loginUser(email, password)
validateToken(token)
checkRole(user, requiredRole)
```

**JWT Payload Structure:**
```javascript
{
  userId: ObjectId,
  email: String,
  role: String,
  iat: Number,
  exp: Number
}
```

#### 2. Event Service

**Responsibilities:**
- CRUD operations for events
- Geolocation-based filtering
- Event verification management
- Analytics aggregation

**Key Methods:**
```javascript
createEvent(eventData, createdBy)
getEvents(filters, pagination)
getEventById(eventId)
updateEvent(eventId, updates, userId)
deleteEvent(eventId, userId)
getEventsByDistance(coordinates, radius)
```

#### 3. AI Search Service

**Responsibilities:**
- Parse natural language queries
- Extract event type, theme, difficulty, amenities
- Build structured filter objects
- Return formatted search results

**Key Methods:**
```javascript
parseQuery(naturalLanguageQuery)
extractEventType(query)
extractTheme(query)
extractAmenities(query)
buildFilterObject(parsedData)
```

**AI Parsing Strategy:**
- Keyword matching for event types (hike, marathon, bike, climb)
- Theme detection (GBV, environmental, charity, community)
- Amenity extraction (snacks, food, refreshments)
- Distance parsing (short, long, specific km/miles)
- Difficulty mapping (easy, moderate, hard, challenging)

#### 4. User Service

**Responsibilities:**
- User profile management
- Preferences storage and retrieval
- Saved events management
- Attendance history tracking

**Key Methods:**
```javascript
getUserProfile(userId)
updatePreferences(userId, preferences)
saveEvent(userId, eventId)
unsaveEvent(userId, eventId)
addToAttendingHistory(userId, eventId)
```

#### 5. Admin Service

**Responsibilities:**
- User management and moderation
- Event approval workflow
- Account suspension/banning
- Platform analytics generation

**Key Methods:**
```javascript
getAllUsers(filters)
suspendUser(userId, reason)
approveEvent(eventId)
removeEvent(eventId, reason)
getAnalytics()
```

#### 6. Organization Service

**Responsibilities:**
- Organization CRUD operations
- Member management
- Organization verification workflow
- Follower tracking

**Key Methods:**
```javascript
createOrganization(organizationData, ownerId)
getOrganizationById(organizationId)
updateOrganization(organizationId, updates, userId)
deleteOrganization(organizationId, userId)
addMember(organizationId, userId)
removeMember(organizationId, userId)
followOrganization(organizationId, userId)
unfollowOrganization(organizationId, userId)
```

#### 7. Booking Service

**Responsibilities:**
- Booking creation and management
- Payment status tracking
- Transaction recording
- Participant count updates

**Key Methods:**
```javascript
createBooking(userId, eventId, quantity, totalAmount)
getBookingById(bookingId)
getUserBookings(userId)
getEventBookings(eventId)
updatePaymentStatus(bookingId, status, transactionId)
cancelBooking(bookingId, userId)
```

#### 8. Review Service

**Responsibilities:**
- Review creation and management
- Rating aggregation
- Review moderation

**Key Methods:**
```javascript
createReview(userId, eventId, rating, comment)
getEventReviews(eventId, pagination)
getUserReviews(userId)
updateReview(reviewId, updates, userId)
deleteReview(reviewId, userId)
getEventAverageRating(eventId)
```

### Frontend Components

#### 1. Public Pages

**Components:**
- `HomePage`: Hero banner with search box
- `EventListPage`: Browsable event grid with filters
- `EventDetailPage`: Full event information display
- `SearchBar`: Input for AI-powered search

#### 2. User Dashboard

**Components:**
- `Dashboard`: Overview of saved and attending events
- `RecommendationsSection`: AI-curated event suggestions
- `ProfileSettings`: User preferences and profile management
- `SavedEvents`: List of bookmarked events
- `AttendingEvents`: Registered events with dates

#### 3. Corporate Portal

**Components:**
- `CorporateEventManager`: List of created events
- `EventCreationForm`: Multi-step form for event details
- `EventAnalytics`: Charts showing engagement metrics
- `PaymentIntegrationForm`: Payment and registration fields

#### 4. Admin Console

**Components:**
- `UserManagement`: Table with user actions
- `EventModeration`: Pending approvals queue
- `PlatformAnalytics`: Dashboard with system metrics
- `CorporateAccountManager`: Verification and suspension tools

### API Endpoints

#### Authentication Routes (`/api/auth`)
```
POST   /register          - Create new user account
POST   /login             - Authenticate and get JWT
GET    /me                - Get current user profile
POST   /refresh           - Refresh JWT token
```

#### Event Routes (`/api/events`)
```
POST   /                  - Create event (corporate/admin)
GET    /                  - List events with filters
GET    /:id               - Get single event details
PUT    /:id               - Update event (owner only)
DELETE /:id               - Delete event (owner/admin)
GET    /nearby            - Get events by geolocation
```

#### AI Search Routes (`/api/ai`)
```
POST   /search            - Natural language event search
```

#### User Routes (`/api/users`)
```
GET    /profile           - Get user profile
PUT    /profile           - Update profile
PUT    /preferences       - Update preferences
POST   /events/save       - Save event to favorites
DELETE /events/save/:id   - Remove saved event
POST   /events/attend     - Mark attending event
```

#### Admin Routes (`/api/admin`)
```
GET    /users             - List all users
PATCH  /users/:id/suspend - Suspend user account
GET    /events            - List all events
PATCH  /events/:id/approve - Approve event
DELETE /events/:id        - Remove event
GET    /analytics         - Platform statistics
```

#### Corporate Routes (`/api/corporate`)
```
GET    /events            - List corporate's events
GET    /events/:id/analytics - Event-specific metrics
```

#### Organization Routes (`/api/organizations`)
```
POST   /                  - Create organization (corporate/admin)
GET    /                  - List all organizations
GET    /:id               - Get organization details
PUT    /:id               - Update organization (owner/admin)
DELETE /:id               - Delete organization (owner/admin)
POST   /:id/members       - Add member to organization
DELETE /:id/members/:userId - Remove member from organization
POST   /:id/follow        - Follow organization
DELETE /:id/follow        - Unfollow organization
GET    /:id/events        - Get organization's events (upcoming/past)
```

#### Booking Routes (`/api/bookings`)
```
POST   /                  - Create booking for event
GET    /                  - Get user's bookings
GET    /:id               - Get booking details
PATCH  /:id/payment       - Update payment status (webhook)
DELETE /:id               - Cancel booking
GET    /event/:eventId    - Get event bookings (organizer only)
```

#### Review Routes (`/api/reviews`)
```
POST   /                  - Create review for event
GET    /event/:eventId    - Get event reviews
GET    /user/:userId      - Get user's reviews
PUT    /:id               - Update review (author only)
DELETE /:id               - Delete review (author/admin)
```

## Data Models

### User Schema
```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  role: String (enum: ['visitor', 'user', 'corporate', 'admin'], default: 'user'),
  organization: ObjectId (ref: 'Organization', default: null), // Only for corporate users
  avatarUrl: String (default: ''),
  preferences: {
    eventTypes: [String],
    difficulty: [String],
    themes: [String],
    maxDistance: Number
  },
  savedEvents: [ObjectId] (ref: 'Event'),
  attendingHistory: [ObjectId] (ref: 'Event'),
  accountStatus: String (enum: ['active', 'suspended', 'banned'], default: 'active'),
  createdAt: Date,
  updatedAt: Date
}
```

### Organization Schema
```javascript
{
  name: String (required, unique),
  description: String,
  owner: ObjectId (ref: 'User', required),
  members: [ObjectId] (ref: 'User'),
  websiteUrl: String,
  avatarUrl: String,
  bannerUrl: String,
  accountType: String (enum: ['Corporate', 'NGO', 'Community', 'Non-profit'], required),
  verificationStatus: String (enum: ['unverified', 'pending', 'verified-blue', 'verified-gold'], default: 'unverified'),
  followers: [ObjectId] (ref: 'User'),
  followerCount: Number (default: 0),
  createdAt: Date,
  updatedAt: Date
}
```

### Event Schema
```javascript
{
  title: String (required),
  organizerType: String (enum: ['User', 'Organization'], required),
  organizer: ObjectId (refPath: 'organizerType', required), // Polymorphic reference
  coordinates: {
    type: String (default: 'Point'),
    coordinates: [Number] // [longitude, latitude]
  },
  theme: String (required),
  cause: String,
  difficulty: String (enum: ['easy', 'moderate', 'hard', 'extreme']),
  distance: Number (in kilometers),
  snacksAvailable: Boolean (default: false),
  price: Number (default: 0),
  registrationLink: String,
  paymentDetails: {
    method: String,
    instructions: String
  },
  verified: Boolean (default: false),
  isPromoted: Boolean (default: false),
  createdBy: ObjectId (ref: 'User', required),
  eventType: String (enum: ['hike', 'marathon', 'bike-ride', 'mountain-climb', 'community-impact']),
  eventDate: Date,
  maxParticipants: Number,
  currentParticipants: Number (default: 0),
  description: String,
  views: Number (default: 0),
  createdAt: Date,
  updatedAt: Date
}
```

### Booking Schema
```javascript
{
  event: ObjectId (ref: 'Event', required),
  user: ObjectId (ref: 'User', required),
  quantity: Number (required, min: 1, default: 1),
  totalAmount: Number (required, min: 0),
  currency: String (default: 'KES'),
  paymentStatus: String (enum: ['pending', 'completed', 'failed', 'refunded'], default: 'pending'),
  transactionId: String, // Payment provider transaction ID
  createdAt: Date,
  updatedAt: Date
}
```

### Review Schema
```javascript
{
  event: ObjectId (ref: 'Event', required),
  user: ObjectId (ref: 'User', required),
  rating: Number (required, min: 1, max: 5),
  comment: String (maxlength: 1000),
  createdAt: Date,
  updatedAt: Date
}
```

### Indexes
```javascript
// User indexes
{ email: 1 } (unique)
{ role: 1 }
{ organization: 1 }
{ accountStatus: 1 }

// Organization indexes
{ name: 1 } (unique)
{ owner: 1 }

// Event indexes
{ coordinates: '2dsphere' } (geospatial)
{ eventType: 1, difficulty: 1 }
{ theme: 1 }
{ verified: 1 }
{ createdBy: 1 }
{ eventDate: 1 }
{ organizerType: 1, organizer: 1 }
{ isPromoted: 1 }

// Booking indexes
{ event: 1, user: 1 } (unique - one booking per user per event)
{ transactionId: 1 }

// Review indexes
{ event: 1, user: 1 } (unique - one review per user per event)
{ event: 1 }
```

## Error Handling

### Backend Error Strategy

**Error Types:**
1. `ValidationError` - Invalid input data (400)
2. `AuthenticationError` - Invalid credentials or token (401)
3. `AuthorizationError` - Insufficient permissions (403)
4. `NotFoundError` - Resource doesn't exist (404)
5. `ConflictError` - Duplicate resource (409)
6. `ServerError` - Internal server issues (500)

**Error Response Format:**
```javascript
{
  success: false,
  error: {
    code: String,
    message: String,
    details: Object (optional)
  }
}
```

**Global Error Middleware:**
```javascript
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    error: {
      code: err.code || 'INTERNAL_ERROR',
      message: err.message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    }
  });
});
```

### Frontend Error Handling

**Strategy:**
- React Query error boundaries for API failures
- Toast notifications for user-facing errors
- Fallback UI components for critical failures
- Retry logic for transient network errors
- Form validation with real-time feedback

## Testing Strategy

### Backend Testing

**Unit Tests:**
- Service layer methods with mocked database
- Utility functions (password hashing, token generation)
- AI query parser logic
- Filter builder functions

**Integration Tests:**
- API endpoint responses
- Authentication middleware
- Database operations with test database
- Role-based access control

**Test Tools:**
- Jest for test runner
- Supertest for API testing
- MongoDB Memory Server for isolated tests

### Frontend Testing

**Component Tests:**
- User interactions (form submissions, clicks)
- Conditional rendering based on auth state
- Props and state management
- Event handlers

**Integration Tests:**
- Complete user flows (registration → login → event search)
- API integration with mocked responses
- Navigation and routing

**Test Tools:**
- Vitest for test runner
- React Testing Library for component tests
- MSW (Mock Service Worker) for API mocking

### End-to-End Testing

**Critical Flows:**
- User registration and login
- Event creation by corporate user
- AI search query to results
- Event filtering and detail view
- Admin event approval workflow

**Test Tool:**
- Playwright or Cypress for E2E tests

## Security Considerations

1. **Authentication:**
   - Passwords hashed with bcrypt (10 rounds)
   - JWT tokens with 24-hour expiration
   - HTTP-only cookies for token storage (optional)
   - Refresh token rotation

2. **Authorization:**
   - Role-based middleware on protected routes
   - Resource ownership validation
   - Admin-only endpoints properly guarded

3. **Input Validation:**
   - Express-validator for request validation
   - Mongoose schema validation
   - XSS prevention with sanitization
   - SQL injection prevention (NoSQL context)

4. **API Security:**
   - Rate limiting on authentication endpoints
   - CORS configuration for frontend origin
   - Helmet.js for security headers
   - Request size limits

5. **Data Protection:**
   - Environment variables for secrets
   - No sensitive data in JWT payload
   - Secure password reset flow
   - HTTPS in production

## Performance Optimization

1. **Database:**
   - Proper indexing on frequently queried fields
   - Pagination for large result sets
   - Aggregation pipelines for analytics
   - Connection pooling

2. **API:**
   - Response caching for public endpoints
   - Compression middleware (gzip)
   - Efficient query projections
   - Batch operations where applicable

3. **Frontend:**
   - Code splitting by route
   - Lazy loading for heavy components
   - Image optimization
   - React Query caching strategy
   - Debounced search inputs

## Deployment Architecture

**Backend:**
- Node.js server on cloud platform (Heroku, Railway, Render)
- MongoDB Atlas for database
- Environment-based configuration
- PM2 for process management

**Frontend:**
- Static hosting (Vercel, Netlify)
- CDN for asset delivery
- Environment variables for API endpoints

**CI/CD:**
- GitHub Actions for automated testing
- Automated deployment on main branch merge
- Separate staging and production environments
