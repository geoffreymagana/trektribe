# Implementation Plan

- [x] 1. Initialize project structure and dependencies
  - Create backend folder with Express.js boilerplate and folder structure (config, models, controllers, services, routes, middlewares, utils)
  - Create frontend folder with Vite + React + Tailwind CSS setup
  - Install backend dependencies: express, mongoose, jsonwebtoken, bcrypt, dotenv, cors, helmet, express-validator
  - Install frontend dependencies: react-router-dom, axios, @tanstack/react-query, tailwindcss
  - Configure environment variables for MongoDB connection, JWT secret, and API URLs
  - _Requirements: 1.1, 1.2, 1.3_

- [x] 2. Implement database models and schemas
  - [x] 2.1 Create User model with Mongoose schema
    - Define User schema with name, email, password, role, preferences, savedEvents, attendingHistory fields
    - Add email uniqueness constraint and role enum validation
    - Create indexes on email and role fields
    - _Requirements: 1.1, 1.3, 5.1_
  
  - [x] 2.2 Create Event model with Mongoose schema
    - Define Event schema with all required fields (title, organizer, coordinates, theme, difficulty, etc.)
    - Add geospatial 2dsphere index on coordinates field
    - Create compound indexes on eventType, difficulty, theme, verified, and eventDate
    - Add enum validation for eventType and difficulty fields
    - _Requirements: 2.1, 2.3, 4.1, 4.2_

- [x] 3. Build authentication service and middleware
  - [x] 3.1 Implement authentication service methods
    - Write registerUser function with bcrypt password hashing (10 rounds)
    - Write loginUser function with password comparison and JWT generation
    - Implement JWT token generation with 24-hour expiration
    - Create validateToken function for token verification
    - _Requirements: 1.1, 1.2_
  
  - [x] 3.2 Create authentication middleware
    - Write authenticate middleware to verify JWT from Authorization header
    - Implement role-checking middleware (requireRole) for route protection
    - Add error handling for invalid/expired tokens
    - _Requirements: 1.3, 1.4_
  
  - [x] 3.3 Build authentication routes
    - Create POST /api/auth/register endpoint with input validation
    - Create POST /api/auth/login endpoint returning JWT token
    - Create GET /api/auth/me endpoint for current user profile
    - Add express-validator rules for email and password validation
    - _Requirements: 1.1, 1.2, 1.5_

- [x] 4. Implement event service and CRUD operations
  - [x] 4.1 Create event service methods
    - Write createEvent function with ownership assignment
    - Write getEvents function with filter support (type, distance, difficulty, theme, snacks)
    - Implement getEventById for single event retrieval
    - Write updateEvent with ownership verification
    - Write deleteEvent with ownership/admin verification
    - Implement getEventsByDistance using MongoDB geospatial queries
    - _Requirements: 2.1, 2.2, 2.3, 4.1, 4.4_
  
  - [x] 4.2 Build event routes with authorization
    - Create POST /api/events endpoint (corporate/admin only)
    - Create GET /api/events endpoint with query parameter filtering
    - Create GET /api/events/:id endpoint for event details
    - Create PUT /api/events/:id endpoint with ownership check
    - Create DELETE /api/events/:id endpoint with ownership/admin check
    - Create GET /api/events/nearby endpoint with geolocation filtering
    - Add pagination support (20 events per page)
    - _Requirements: 2.1, 2.4, 4.1, 4.2, 4.4, 8.1_
  
  - [x] 4.3 Write unit tests for event service
    - Test createEvent with valid and invalid data
    - Test getEvents with various filter combinations
    - Test geolocation filtering accuracy
    - Test ownership verification in update/delete operations
    - _Requirements: 2.1, 4.1, 4.4_

- [x] 5. Build AI search service and endpoint
  - [x] 5.1 Implement AI query parser
    - Write parseQuery function to extract keywords from natural language
    - Implement extractEventType to identify hike, marathon, bike-ride, mountain-climb keywords
    - Implement extractTheme to detect GBV, environmental, charity, community keywords
    - Implement extractAmenities to map snacks/food/refreshments to snacksAvailable filter
    - Write buildFilterObject to construct MongoDB query from parsed data
    - _Requirements: 3.1, 3.2, 3.3, 3.4_
  
  - [x] 5.2 Create AI search route
    - Create POST /api/ai/search endpoint accepting natural language query
    - Integrate parseQuery with event service getEvents method
    - Return formatted search results with metadata
    - Add response time optimization (target < 3 seconds)
    - _Requirements: 3.1, 3.5_
  
  - [x] 5.3 Test AI search parsing accuracy
    - Test query: "short hike with snacks" → {eventType: 'hike', snacksAvailable: true}
    - Test query: "marathon for GBV cause" → {eventType: 'marathon', theme: 'GBV'}
    - Test query: "easy bike ride with food" → {eventType: 'bike-ride', difficulty: 'easy', snacksAvailable: true}
    - Test edge cases with ambiguous queries
    - _Requirements: 3.2, 3.3, 3.4_

- [x] 6. Implement user service and personalization
  - [x] 6.1 Create user service methods
    - Write getUserProfile function to retrieve user data with populated savedEvents
    - Write updatePreferences function to store user event preferences
    - Implement saveEvent to add event to savedEvents array
    - Implement unsaveEvent to remove event from savedEvents
    - Write addToAttendingHistory to track event attendance
    - _Requirements: 5.1, 5.3, 2.5_
  
  - [x] 6.2 Build user routes
    - Create GET /api/users/profile endpoint with authentication
    - Create PUT /api/users/profile endpoint for profile updates
    - Create PUT /api/users/preferences endpoint for preference updates
    - Create POST /api/users/events/save endpoint to save events
    - Create DELETE /api/users/events/save/:id endpoint to unsave events
    - Create POST /api/users/events/attend endpoint to mark attendance
    - _Requirements: 5.1, 5.2, 5.3, 5.4_
  
  - [x] 6.3 Implement recommendation logic
    - Write getRecommendations function using user preferences and attendance history
    - Query events matching user's preferred eventTypes, difficulty, and themes
    - Sort recommendations by relevance score
    - Exclude already attended events from recommendations
    - _Requirements: 5.2, 5.5_

- [x] 7. Build admin service and moderation features
  - [x] 7.1 Create admin service methods
    - Write getAllUsers function with role and status filtering
    - Implement suspendUser to update user account status
    - Write approveEvent to set verified field to true
    - Implement removeEvent with creator notification
    - Write getAnalytics to aggregate platform statistics (total users, events, trending categories)
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_
  
  - [x] 7.2 Build admin routes with authorization
    - Create GET /api/admin/users endpoint (admin only)
    - Create PATCH /api/admin/users/:id/suspend endpoint (admin only)
    - Create GET /api/admin/events endpoint (admin only)
    - Create PATCH /api/admin/events/:id/approve endpoint (admin only)
    - Create DELETE /api/admin/events/:id endpoint (admin only)
    - Create GET /api/admin/analytics endpoint (admin only)
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [x] 8. Implement corporate portal features
  - [x] 8.1 Create corporate service methods
    - Write getCorporateEvents to retrieve events created by corporate user
    - Implement getEventAnalytics to calculate registration count, views, and reach
    - Write updatePaymentDetails for event payment integration
    - _Requirements: 4.5, 7.2, 7.4, 7.5_
  
  - [x] 8.2 Build corporate routes
    - Create GET /api/corporate/events endpoint (corporate only)
    - Create GET /api/corporate/events/:id/analytics endpoint (corporate only)
    - Ensure verified status is set to true for corporate-created events
    - _Requirements: 7.1, 7.2, 7.4_

- [x] 9. Add error handling and validation middleware
  - Create global error handler middleware with standardized error response format
  - Implement validation middleware using express-validator for all POST/PUT routes
  - Add custom error classes (ValidationError, AuthenticationError, AuthorizationError, NotFoundError)
  - Configure error responses with appropriate HTTP status codes
  - _Requirements: 1.5, 4.1, 6.5_

- [x] 10. Configure security and performance middleware
  - Add helmet.js for security headers
  - Configure CORS for frontend origin
  - Implement rate limiting on /api/auth routes (5 requests per minute)
  - Add express.json() with request size limits (10mb)
  - Configure compression middleware for response optimization
  - _Requirements: 1.1, 1.2, 3.5_

- [x] 11. Build frontend authentication context and hooks
  - [x] 11.1 Create auth context and provider
    - Write AuthContext with user state and authentication methods
    - Implement login, logout, and register functions calling backend API
    - Store JWT token in localStorage
    - Add axios interceptor to attach token to requests
    - _Requirements: 1.1, 1.2_
  
  - [x] 11.2 Create protected route component
    - Write ProtectedRoute component checking authentication status
    - Redirect unauthenticated users to login page
    - Implement role-based route protection
    - _Requirements: 1.3_
  
  - [x] 11.3 Build authentication pages
    - Create LoginPage with email/password form
    - Create RegisterPage with name, email, password, role selection
    - Add form validation and error display
    - Redirect to dashboard after successful authentication
    - _Requirements: 1.1, 1.2, 1.5_

- [-] 12. Build public pages and event discovery UI



  - [ ] 12.1 Create home page with hero section
    - Build HomePage component with hero banner
    - Add search box input for AI search
    - Create call-to-action buttons for registration
    - _Requirements: 8.2_
  
  - [ ] 12.2 Build event list page with filters
    - Create EventListPage component with grid layout
    - Add filter sidebar for type, difficulty, theme, distance, snacks
    - Implement pagination controls (20 events per page)
    - Use React Query for data fetching and caching
    - _Requirements: 2.1, 2.4, 8.1_
  
  - [ ] 12.3 Create event detail page
    - Build EventDetailPage showing all event information
    - Add save and attend buttons (authenticated users only)
    - Display registration link and payment details
    - Show map with event location coordinates
    - _Requirements: 2.3, 8.3_
  
  - [ ] 12.4 Implement AI search interface
    - Create SearchBar component with natural language input
    - Add ChatGPT-style UI for search queries
    - Display loading state during search
    - Show search results with highlighting
    - Handle empty results gracefully
    - _Requirements: 3.1, 3.5, 8.2_

- [ ] 13. Build user dashboard and personalization features
  - [ ] 13.1 Enhance user dashboard layout
    - Expand Dashboard component with sections for saved, attending, and recommended events
    - Display user profile summary with avatar
    - Add navigation to profile settings and preferences
    - _Requirements: 5.4_
  
  - [ ] 13.2 Implement recommendations section
    - Create RecommendationsSection component fetching AI-curated events
    - Display events matching user preferences
    - Add quick save and attend actions
    - _Requirements: 5.2_
  
  - [ ] 13.3 Build profile and preferences pages
    - Create ProfileSettings page for user information updates
    - Build PreferencesForm with event type, difficulty, theme, and distance selectors
    - Save preferences to backend on form submission
    - _Requirements: 5.1, 5.5_
  
  - [ ] 13.4 Create saved and attending event lists
    - Build SavedEvents component displaying bookmarked events
    - Create AttendingEvents component showing registered events with dates
    - Add remove/unsave actions
    - _Requirements: 2.5, 5.3, 5.4_

- [ ] 14. Build corporate portal interface
  - [ ] 14.1 Create corporate event management page
    - Build CorporateEventManager component listing created events
    - Add edit and delete actions for each event
    - Display event status (verified, pending)
    - _Requirements: 7.2, 4.4_
  
  - [ ] 14.2 Build event creation form
    - Create EventCreationForm with multi-step wizard
    - Add fields for title, organizer, location, theme, difficulty, distance, snacks, price
    - Implement map picker for coordinates selection
    - Add payment integration fields (method, instructions, registration link)
    - Validate all required fields before submission
    - _Requirements: 4.1, 4.2, 4.3, 7.3_
  
  - [ ] 14.3 Implement event analytics dashboard
    - Create EventAnalytics component with charts
    - Display registration count, views, and geographic reach
    - Show engagement metrics over time
    - _Requirements: 4.5, 7.4_

- [ ] 15. Build admin console interface
  - [ ] 15.1 Create user management page
    - Build UserManagement component with user table
    - Add filtering by role and account status
    - Implement suspend/ban actions with confirmation dialogs
    - _Requirements: 6.1, 6.3_
  
  - [ ] 15.2 Build event moderation interface
    - Create EventModeration component showing pending approvals
    - Add approve and remove actions
    - Display event details for review
    - _Requirements: 6.2, 6.5_
  
  - [ ] 15.3 Implement platform analytics dashboard
    - Create PlatformAnalytics component with system metrics
    - Display total users, events posted, trending categories
    - Add charts for user growth and event creation trends
    - _Requirements: 6.4_

- [x] 16. Implement API service layer and React Query setup
  - Create axios instance with base URL and interceptors
  - Write API service functions for all endpoints (auth, events, users, admin, corporate, AI search)
  - Configure React Query client with caching strategy
  - Add query keys for cache invalidation
  - Implement optimistic updates for save/unsave actions
  - _Requirements: 2.1, 3.1, 5.1_

- [x] 17. Add responsive design and styling
  - Configure Tailwind CSS with custom theme colors
  - Implement responsive layouts for mobile, tablet, and desktop
  - Create reusable UI components (Button, Card, Input, Select, Modal, Badge, Skeleton)
  - Add loading skeletons for async content
  - Implement toast notifications for user feedback
  - _Requirements: 8.1, 8.2_

- [ ] 18. Configure routing and navigation
  - [x] 18.1 Set up comprehensive routing
    - Expand React Router with all route definitions (home, events, event detail, user dashboard, corporate portal, admin console)
    - Add routes for organizations, bookings, and reviews
    - Configure 404 page for invalid routes
    - _Requirements: 8.1, 8.4_
  
  - [x] 18.2 Create layout components
    - Build PublicLayout with header and footer
    - Create AuthenticatedLayout with navigation sidebar
    - Build AdminLayout with admin-specific navigation
    - Implement CorporateLayout for corporate users
    - _Requirements: 8.1, 8.4_
  
  - [x] 18.3 Implement navigation menu


    - Create responsive navigation menu with role-based visibility
    - Add breadcrumbs for nested pages
    - Implement mobile menu with hamburger icon
    - _Requirements: 8.1, 8.4_

- [-] 19. Write frontend component tests




  - Test authentication flow (login, register, logout)
  - Test event filtering and search functionality
  - Test save/unsave event actions
  - Test form validations
  - Test role-based component rendering
  - _Requirements: 1.1, 2.1, 3.1_

- [ ]* 20. Set up end-to-end testing
  - Configure Playwright or Cypress
  - Write E2E test for user registration and login flow
  - Write E2E test for event creation by corporate user
  - Write E2E test for AI search query to results
  - Write E2E test for admin event approval workflow
  - _Requirements: 1.1, 3.1, 4.1, 6.2_

- [ ] 21. Configure deployment and environment setup
  - Create production environment variables template
  - Set up MongoDB Atlas database
  - Configure backend deployment (Heroku/Railway/Render)
  - Configure frontend deployment (Vercel/Netlify)
  - Set up CORS for production frontend URL
  - Add health check endpoint for monitoring
  - _Requirements: 1.1, 2.1_

- [x] 22. Implement Organization model and service
  - [x] 22.1 Create Organization model with Mongoose schema
    - Define Organization schema with name, description, owner, members, accountType fields
    - Add websiteUrl, avatarUrl, bannerUrl fields for branding
    - Implement verificationStatus enum (unverified, pending, verified-blue, verified-gold)
    - Add followers array and followerCount for social features
    - Create indexes on name and owner fields
    - _Requirements: 9.1, 9.2, 9.3, 9.5_
  
  - [x] 22.2 Create organization service methods
    - Write createOrganization function with owner assignment
    - Write getOrganizationById for single organization retrieval
    - Implement updateOrganization with owner verification
    - Write deleteOrganization with owner/admin verification
    - Implement addMember and removeMember for team management
    - Write followOrganization and unfollowOrganization for social features
    - _Requirements: 9.1, 9.3, 9.4_
  
  - [x] 22.3 Build organization routes with authorization
    - Create POST /api/organizations endpoint (corporate/admin only)
    - Create GET /api/organizations endpoint for listing
    - Create GET /api/organizations/:id endpoint for details
    - Create PUT /api/organizations/:id endpoint with owner check
    - CREATE DELETE /api/organizations/:id endpoint with owner/admin check
    - Create POST /api/organizations/:id/members endpoint for adding members
    - Create DELETE /api/organizations/:id/members/:userId endpoint
    - Create POST /api/organizations/:id/follow endpoint
    - Create DELETE /api/organizations/:id/follow endpoint
    - Create GET /api/organizations/:id/events endpoint with type filter (upcoming/past)
    - _Requirements: 9.1, 9.3, 9.4_
  
  - [ ]* 22.4 Write unit tests for organization service
    - Test createOrganization with valid and invalid data
    - Test member management (add/remove)
    - Test follow/unfollow functionality
    - Test ownership verification in update/delete operations
    - _Requirements: 9.1, 9.3, 9.4_

- [x] 23. Update User and Event models for Organizations
  - [x] 23.1 Update User model with organization reference
    - Add organization field (ObjectId ref to Organization)
    - Add avatarUrl field for profile pictures
    - Update indexes to include organization field
    - _Requirements: 9.2_
  
  - [x] 23.2 Update Event model for polymorphic organizers
    - Add organizerType field (enum: User, Organization)
    - Update organizer field to use refPath for polymorphic reference
    - Add isPromoted field for featured events
    - Update event service to handle polymorphic organizers
    - Update event queries to populate organizer based on type
    - _Requirements: 12.1, 12.2, 12.3_
  
  - [ ]* 23.3 Write migration script for existing data
    - Create script to add organizerType to existing events
    - Set organizerType to 'User' for all existing events
    - Test migration on development database
    - _Requirements: 12.1_

- [x] 24. Implement Booking model and service
  - [x] 24.1 Create Booking model with Mongoose schema
    - Define Booking schema with event, user, quantity, totalAmount fields
    - Add paymentStatus enum (pending, completed, failed, refunded)
    - Add transactionId field for payment provider integration
    - Add currency field (default: KES)
    - Create unique compound index on event and user
    - Create index on transactionId
    - _Requirements: 10.1, 10.2, 10.3, 10.4_
  
  - [x] 24.2 Create booking service methods
    - Write createBooking function with event validation
    - Write getBookingById for single booking retrieval
    - Implement getUserBookings to list user's bookings
    - Write getEventBookings for organizer view (with authorization)
    - Implement updatePaymentStatus for payment webhook integration
    - Write cancelBooking with refund logic
    - Update event currentParticipants count on booking completion
    - _Requirements: 10.1, 10.2, 10.3, 10.5_
  
  - [x] 24.3 Build booking routes with authorization
    - Create POST /api/bookings endpoint (authenticated users)
    - Create GET /api/bookings endpoint for user's bookings
    - Create GET /api/bookings/:id endpoint for booking details
    - Create PATCH /api/bookings/:id/payment endpoint for payment updates
    - Create DELETE /api/bookings/:id endpoint for cancellation
    - Create GET /api/bookings/event/:eventId endpoint (organizer only)
    - Add validation for quantity, totalAmount, and payment fields
    - _Requirements: 10.1, 10.2, 10.3, 10.4_
  
  - [ ]* 24.4 Write unit tests for booking service
    - Test createBooking with valid and invalid data
    - Test unique booking constraint (one per user per event)
    - Test payment status updates
    - Test participant count updates
    - Test booking cancellation
    - _Requirements: 10.1, 10.2, 10.5_

- [x] 25. Implement Review model and service
  - [x] 25.1 Create Review model with Mongoose schema
    - Define Review schema with event, user, rating, comment fields
    - Add rating validation (min: 1, max: 5)
    - Add comment maxlength validation (1000 characters)
    - Create unique compound index on event and user
    - Create index on event for efficient review queries
    - _Requirements: 11.1, 11.2, 11.3, 11.5_
  
  - [x] 25.2 Create review service methods
    - Write createReview function with event attendance validation
    - Write getEventReviews with pagination
    - Implement getUserReviews to list user's reviews
    - Write updateReview with author verification
    - Implement deleteReview with author/admin verification
    - Write getEventAverageRating for rating aggregation
    - _Requirements: 11.1, 11.2, 11.3, 11.4_
  
  - [x] 25.3 Build review routes with authorization
    - Create POST /api/reviews endpoint (authenticated users)
    - Create GET /api/reviews/event/:eventId endpoint with pagination
    - Create GET /api/reviews/user/:userId endpoint
    - Create PUT /api/reviews/:id endpoint (author only)
    - CREATE DELETE /api/reviews/:id endpoint (author/admin)
    - Add validation for rating (1-5) and comment length
    - _Requirements: 11.1, 11.2, 11.3_
  
  - [ ]* 25.4 Write unit tests for review service
    - Test createReview with valid and invalid ratings
    - Test unique review constraint (one per user per event)
    - Test comment length validation
    - Test average rating calculation
    - Test author verification in update/delete
    - _Requirements: 11.1, 11.2, 11.3, 11.5_

- [ ] 26. Update Event detail page to show reviews and ratings
  - Add average rating display on event cards
  - Create ReviewList component for event detail page
  - Add review submission form for attended events
  - Display review count and rating distribution
  - Implement pagination for reviews
  - _Requirements: 11.4_

- [ ] 27. Build Organization profile pages
  - [ ] 27.1 Create organization profile page
    - Build OrganizationProfile component showing details
    - Display organization events (upcoming and past tabs)
    - Show follower count and follow/unfollow button
    - Display organization members
    - Add verification badge based on verificationStatus
    - _Requirements: 9.1, 9.4, 9.5_
  
  - [ ] 27.2 Build organization management interface
    - Create OrganizationSettings page for owners
    - Add member management interface (add/remove members)
    - Implement organization profile editing
    - Add organization branding upload (avatar, banner)
    - _Requirements: 9.3, 9.4_

- [ ] 28. Implement booking and payment flow
  - [ ] 28.1 Add booking interface to event detail page
    - Create BookingForm component with quantity selector
    - Display total amount calculation
    - Add payment method selection
    - Show booking confirmation modal
    - _Requirements: 10.1, 10.2_
  
  - [ ] 28.2 Build user bookings page
    - Create MyBookings component listing user's bookings
    - Display booking status (pending, completed, failed)
    - Add cancel booking functionality
    - Show transaction details
    - Filter by upcoming and past bookings
    - _Requirements: 10.1, 10.2, 10.4_
  
  - [ ] 28.3 Integrate payment gateway (M-Pesa/Stripe)
    - Set up payment provider SDK
    - Implement payment initiation flow
    - Create webhook endpoint for payment status updates
    - Handle payment success and failure scenarios
    - Update booking status based on payment result
    - _Requirements: 10.2, 10.3_
