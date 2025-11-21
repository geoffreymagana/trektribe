# Google OAuth Authentication Design Document

## Overview

This design document outlines the implementation of Google OAuth 2.0 authentication for the TrekTribe platform. The solution integrates with the existing JWT-based authentication system, allowing users to sign up and log in using their Google accounts. The implementation includes backend OAuth flow handling using Passport.js, frontend UI components based on shadcn/ui templates with custom TrekTribe branding, and seamless state management through React Context API.

## Architecture

### High-Level Architecture

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    participant Google
    participant Database

    User->>Frontend: Click "Sign in with Google"
    Frontend->>Backend: GET /api/auth/google
    Backend->>Google: Redirect to Google OAuth
    Google->>User: Show consent screen
    User->>Google: Grant permission
    Google->>Backend: Callback with auth code
    Backend->>Google: Exchange code for token
    Google->>Backend: Return access token
    Backend->>Google: Fetch user profile
    Google->>Backend: Return user profile
    Backend->>Database: Create/Update user
    Database->>Backend: User data
    Backend->>Backend: Generate JWT token
    Backend->>Frontend: Redirect with JWT token
    Frontend->>Frontend: Store token in localStorage
    Frontend->>User: Redirect to dashboard
```

### Technology Stack

**Backend:**
- Passport.js with passport-google-oauth20 strategy
- Existing Express.js API server
- MongoDB with Mongoose ODM
- JWT for session management
- bcrypt for password hashing (existing users)

**Frontend:**
- React 18 with Vite
- shadcn/ui components (login-04, signup-04)
- Tailwind CSS with custom TrekTribe theme
- React Context API for auth state
- React Router for navigation
- Axios for HTTP requests

## Components and Interfaces

### Backend Components

#### 1. Google OAuth Strategy Configuration

**File:** `backend/src/config/passport.js`

**Responsibilities:**
- Configure Passport.js with Google OAuth 2.0 strategy
- Define OAuth callback logic
- Handle user profile retrieval and account creation/linking

**Configuration:**
```javascript
{
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: process.env.GOOGLE_CALLBACK_URL,
  scope: ['profile', 'email']
}
```

**Key Methods:**
```javascript
configureGoogleStrategy()
serializeUser(user, done)
deserializeUser(id, done)
```

#### 2. OAuth Service

**File:** `backend/src/services/oauthService.js`

**Responsibilities:**
- Find or create user from Google profile
- Link Google account to existing user
- Update user profile with Google information
- Generate JWT token for OAuth users

**Key Methods:**
```javascript
findOrCreateGoogleUser(profile, accessToken)
linkGoogleAccount(userId, googleId, profile)
updateUserProfileFromGoogle(user, profile)
generateOAuthToken(user)
```

#### 3. OAuth Routes

**File:** `backend/src/routes/oauthRoutes.js`

**Endpoints:**
```
GET  /api/auth/google           - Initiate Google OAuth flow
GET  /api/auth/google/callback  - Handle OAuth callback
POST /api/auth/google/link      - Link Google to existing account
```

#### 4. OAuth Controller

**File:** `backend/src/controllers/oauthController.js`

**Responsibilities:**
- Handle OAuth initiation
- Process OAuth callbacks
- Manage OAuth errors
- Generate redirect URLs with tokens

**Key Methods:**
```javascript
initiateGoogleAuth(req, res, next)
handleGoogleCallback(req, res, next)
handleOAuthError(req, res, error)
linkGoogleAccount(req, res, next)
```

### Frontend Components

#### 1. Auth Context Provider

**File:** `frontend/src/context/AuthContext.jsx`

**Responsibilities:**
- Manage authentication state
- Provide login/logout methods
- Handle OAuth popup/redirect flow
- Store and retrieve JWT tokens
- Manage user profile state

**Context API:**
```javascript
{
  user: User | null,
  token: string | null,
  isAuthenticated: boolean,
  isLoading: boolean,
  login: (email, password) => Promise<void>,
  loginWithGoogle: () => Promise<void>,
  signup: (userData) => Promise<void>,
  signupWithGoogle: (role) => Promise<void>,
  logout: () => void,
  updateUser: (userData) => void
}
```

#### 2. Login Component

**File:** `frontend/src/pages/public/LoginPage.jsx`

**Based on:** shadcn/ui login-04 template

**Features:**
- Email/password login form
- "Sign in with Google" button
- Remember me checkbox
- Forgot password link
- Link to signup page
- Loading states
- Error message display
- TrekTribe branding

**Props:**
```javascript
{
  redirectTo?: string,
  onSuccess?: () => void
}
```

#### 3. Signup Component

**File:** `frontend/src/pages/public/SignupPage.jsx`

**Based on:** shadcn/ui signup-04 template

**Features:**
- Name, email, password fields
- Role selection dropdown
- "Sign up with Google" button
- Terms and conditions checkbox
- Link to login page
- Loading states
- Validation error display
- TrekTribe branding

**Props:**
```javascript
{
  defaultRole?: string,
  redirectTo?: string,
  onSuccess?: () => void
}
```

#### 4. OAuth Callback Handler

**File:** `frontend/src/pages/public/OAuthCallbackPage.jsx`

**Responsibilities:**
- Extract JWT token from URL parameters
- Store token in localStorage
- Update auth context
- Redirect to appropriate dashboard
- Handle OAuth errors

#### 5. Google Sign-In Button Component

**File:** `frontend/src/components/GoogleSignInButton.jsx`

**Features:**
- Google branding compliance
- Loading state
- Error handling
- Customizable text
- Accessible

**Props:**
```javascript
{
  mode: 'signin' | 'signup',
  onSuccess?: () => void,
  onError?: (error) => void,
  disabled?: boolean
}
```

### API Endpoints

#### OAuth Routes (`/api/auth`)

```
GET    /google
  - Initiates Google OAuth flow
  - Redirects to Google consent screen
  - Query params: state (CSRF token)

GET    /google/callback
  - Handles OAuth callback from Google
  - Exchanges auth code for access token
  - Creates/updates user account
  - Redirects to frontend with JWT token
  - Query params: code, state

POST   /google/link
  - Links Google account to existing user
  - Requires authentication
  - Body: { googleToken: string }
  - Returns: { success: boolean, user: User }
```

## Data Models

### Updated User Schema

```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (optional), // Optional for OAuth-only users
  role: String (enum: ['visitor', 'user', 'corporate', 'admin'], default: 'user'),
  organization: ObjectId (ref: 'Organization', default: null),
  avatarUrl: String (default: ''),
  
  // OAuth fields
  googleId: String (unique, sparse), // Google user ID
  authProvider: String (enum: ['local', 'google', 'hybrid'], default: 'local'),
  googleProfile: {
    email: String,
    name: String,
    picture: String,
    emailVerified: Boolean
  },
  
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

### Indexes

```javascript
// Existing indexes
{ email: 1 } (unique)
{ role: 1 }
{ organization: 1 }
{ accountStatus: 1 }

// New indexes for OAuth
{ googleId: 1 } (unique, sparse)
{ authProvider: 1 }
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: OAuth Token Exchange Success
*For any* valid Google authorization code, exchanging it with Google OAuth provider should return a valid OAuth access token
**Validates: Requirements 1.1**

### Property 2: User Profile Retrieval
*For any* valid OAuth access token, fetching user profile from Google should return profile data containing email and name
**Validates: Requirements 1.2**

### Property 3: User Account Creation or Update
*For any* Google user profile, the system should either create a new user account or update an existing one, never creating duplicates for the same Google ID
**Validates: Requirements 1.3**

### Property 4: JWT Token Generation for OAuth Users
*For any* user created or authenticated via Google OAuth, the system should generate a JWT token with 24-hour expiration
**Validates: Requirements 1.4**

### Property 5: Google ID Storage
*For any* successful Google OAuth authentication, the user's Google ID should be stored in the database
**Validates: Requirements 1.5**

### Property 6: First-Time Google Sign-In Creates Account
*For any* Google user profile not matching an existing user, signing in should create a new user account with information from the Google profile
**Validates: Requirements 2.1**

### Property 7: Account Linking by Email
*For any* existing user with matching email, signing in with Google should link the Google account to the existing user rather than creating a duplicate
**Validates: Requirements 2.2**

### Property 8: Profile Picture Update from Google
*For any* user without an avatarUrl, signing in with Google should update the avatarUrl with the Google profile picture
**Validates: Requirements 2.3**

### Property 9: Google ID Separate from Email
*For any* user authenticated via Google, both googleId and email fields should be independently stored and retrievable
**Validates: Requirements 2.4**

### Property 10: Default Role Assignment
*For any* new user created via Google OAuth, the role should be set to 'user' by default
**Validates: Requirements 2.5**

### Property 11: Successful OAuth Callback Redirect
*For any* successful OAuth authentication, the callback should redirect to the frontend with a valid JWT token in the URL
**Validates: Requirements 3.1**

### Property 12: OAuth Error Redirect
*For any* error response from Google OAuth provider, the system should redirect to the login page with an error message
**Validates: Requirements 3.2**

### Property 13: Network Error Handling
*For any* network error during token exchange, the system should return HTTP 503 status code
**Validates: Requirements 3.3**

### Property 14: CSRF State Validation
*For any* OAuth callback, the state parameter should be validated against the session state before processing
**Validates: Requirements 3.5, 7.2**

### Property 15: Loading State Display
*For any* authentication request in the Login Component, a loading state should be displayed until the request completes
**Validates: Requirements 4.5**

### Property 16: Email Verification Skip for Google Signup
*For any* user signing up via Google OAuth, the email verification step should be skipped
**Validates: Requirements 5.3**

### Property 17: Role Selection for Google Signup
*For any* Google OAuth signup flow, role selection should be available before completing registration
**Validates: Requirements 5.5**

### Property 18: Token Storage on OAuth Success
*For any* successful Google OAuth completion, the JWT token should be stored in localStorage
**Validates: Requirements 6.2**

### Property 19: User State Update on OAuth Success
*For any* successful Google OAuth completion, the Auth Context user state should be updated with authenticated user information
**Validates: Requirements 6.3**

### Property 20: Logout Clears All Auth Data
*For any* logout action, both JWT token in localStorage and user state in Auth Context should be cleared
**Validates: Requirements 6.5**

### Property 21: Expired Token Requires Re-authentication
*For any* expired JWT token, attempting to access protected resources should require re-authentication
**Validates: Requirements 7.5**

### Property 22: Authentication Error Messages
*For any* failed authentication attempt in the Login Component, a helpful error message should be displayed
**Validates: Requirements 8.3**

### Property 23: Inline Validation Errors
*For any* validation error in the Signup Component, the error should be displayed inline with the corresponding form field
**Validates: Requirements 8.4**

### Property 24: Role-Based Redirect
*For any* successful authentication, the redirect URL should match the user's role (user → dashboard, corporate → corporate portal, admin → admin console)
**Validates: Requirements 8.5**

### Property 25: Missing Environment Variable Error
*For any* missing OAuth environment variable (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_CALLBACK_URL), the system should provide a clear error message
**Validates: Requirements 9.4**

### Property 26: Keyboard Navigation Support
*For any* keyboard interaction (tab, enter) in Login and Signup Components, the components should respond appropriately
**Validates: Requirements 10.5**

## Error Handling

### Backend Error Scenarios

**OAuth Errors:**
1. `OAUTH_CODE_EXCHANGE_FAILED` - Failed to exchange auth code for token (500)
2. `OAUTH_PROFILE_FETCH_FAILED` - Failed to fetch user profile from Google (500)
3. `OAUTH_STATE_MISMATCH` - CSRF state validation failed (403)
4. `OAUTH_USER_CANCELLED` - User cancelled OAuth flow (redirects to login)
5. `OAUTH_NETWORK_ERROR` - Network error during OAuth flow (503)

**User Account Errors:**
1. `GOOGLE_ACCOUNT_ALREADY_LINKED` - Google account already linked to another user (409)
2. `EMAIL_ALREADY_EXISTS` - Email from Google profile already exists with different auth method (409)
3. `INVALID_GOOGLE_TOKEN` - Invalid or expired Google token (401)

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

### Frontend Error Handling

**Strategy:**
- Display user-friendly error messages
- Log detailed errors to console in development
- Retry logic for transient network errors
- Fallback to traditional login on OAuth failure
- Clear error states on new attempts

## Testing Strategy

### Backend Testing

**Unit Tests:**
- OAuth service methods with mocked Google API
- User creation and linking logic
- JWT token generation for OAuth users
- State parameter validation
- Error handling for various OAuth failures

**Integration Tests:**
- Complete OAuth flow with test Google account
- Account linking scenarios
- Callback handling with valid/invalid codes
- CSRF protection validation
- Database operations for OAuth users

**Property-Based Tests:**
- Token exchange for any valid authorization code
- User profile retrieval for any valid token
- Account creation/update for any Google profile
- JWT generation for any OAuth user
- State validation for any callback

**Test Tools:**
- Jest for test runner
- Supertest for API testing
- MongoDB Memory Server for isolated tests
- Nock for mocking Google OAuth API

### Frontend Testing

**Component Tests:**
- Login component rendering and interactions
- Signup component rendering and interactions
- Google Sign-In button functionality
- OAuth callback handling
- Auth context state management

**Integration Tests:**
- Complete OAuth flow from button click to redirect
- Token storage and retrieval
- Error handling and display
- Role-based redirects

**E2E Tests:**
- User signs up with Google
- User logs in with Google
- User links Google account to existing account
- OAuth error scenarios

**Test Tools:**
- Vitest for test runner
- React Testing Library for component tests
- MSW for API mocking
- Playwright for E2E tests

## Security Considerations

### 1. OAuth Security

**CSRF Protection:**
- Generate random state parameter for each OAuth request
- Store state in session
- Validate state on callback
- Reject mismatched states

**Token Security:**
- Never expose Google Client Secret in frontend
- Use environment variables for OAuth credentials
- Validate OAuth tokens before use
- Implement token expiration

### 2. Account Security

**Account Linking:**
- Require authentication before linking Google account
- Prevent linking same Google account to multiple users
- Verify email ownership before linking

**Password Handling:**
- Allow OAuth users to set password later
- Maintain existing password for hybrid users
- Require password for sensitive operations

### 3. Data Protection

**User Data:**
- Store minimal Google profile data
- Don't store Google access tokens long-term
- Respect user privacy preferences
- Allow users to unlink Google account

### 4. API Security

**Rate Limiting:**
- Limit OAuth callback attempts
- Prevent OAuth flow abuse
- Monitor for suspicious patterns

**HTTPS:**
- Require HTTPS for all OAuth redirects in production
- Validate redirect URLs
- Prevent open redirect vulnerabilities

## Performance Optimization

### 1. OAuth Flow

**Optimization Strategies:**
- Use OAuth popup instead of redirect for better UX
- Cache Google public keys for token validation
- Implement connection pooling for Google API calls
- Use async/await for non-blocking operations

### 2. Frontend

**Optimization Strategies:**
- Lazy load OAuth components
- Debounce form validation
- Optimize re-renders with React.memo
- Use React Query for caching user data

### 3. Database

**Optimization Strategies:**
- Index googleId field for fast lookups
- Use sparse index for optional googleId
- Optimize user queries with projections
- Implement caching for frequently accessed users

## Deployment Configuration

### Environment Variables

**Backend (.env):**
```
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
FRONTEND_URL=http://localhost:5173
JWT_SECRET=your_jwt_secret
JWT_EXPIRE=24h
```

**Frontend (.env):**
```
VITE_API_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

### Google Cloud Console Setup

1. Create new project in Google Cloud Console
2. Enable Google+ API
3. Configure OAuth consent screen
4. Create OAuth 2.0 credentials
5. Add authorized redirect URIs
6. Add authorized JavaScript origins

### Production Considerations

- Use different OAuth credentials for each environment
- Configure proper CORS settings
- Set up monitoring for OAuth failures
- Implement logging for OAuth events
- Configure proper redirect URLs for production domain

## UI/UX Design

### Color Scheme (TrekTribe Branding)

```css
:root {
  --primary: 346.8 77.2% 49.8%;        /* Pink/Red primary */
  --primary-foreground: 355.7 100% 97.3%;
  --secondary: 240 4.8% 95.9%;
  --accent: 340 90% 94%;               /* Light pink accent */
  --background: 0 0% 100%;
  --foreground: 240 10% 3.9%;
  --border: 240 5.9% 90%;
  --input: 240 5.9% 90%;
  --ring: 346.8 77.2% 49.8%;           /* Focus ring matches primary */
}
```

### Component Styling

**Login Component:**
- Centered card layout
- TrekTribe logo at top
- Email/password fields with icons
- Primary button for login
- Google button with Google logo
- Links in accent color
- Subtle shadows and borders

**Signup Component:**
- Similar layout to login
- Additional fields for name and role
- Role selector dropdown
- Terms checkbox
- Google button prominent
- Progress indicator for multi-step

**Google Sign-In Button:**
- White background with Google logo
- Border matching TrekTribe theme
- Hover state with subtle shadow
- Loading spinner when active
- Follows Google branding guidelines

### Responsive Breakpoints

```css
/* Mobile */
@media (max-width: 640px) {
  /* Stack form elements */
  /* Full-width buttons */
}

/* Tablet */
@media (min-width: 641px) and (max-width: 1024px) {
  /* Optimize for tablet layout */
}

/* Desktop */
@media (min-width: 1025px) {
  /* Side-by-side layouts where appropriate */
}
```

## Migration Strategy

### Database Migration

**Steps:**
1. Add new fields to User schema (googleId, authProvider, googleProfile)
2. Create indexes for new fields
3. Set default authProvider to 'local' for existing users
4. Run migration script to update existing users

**Migration Script:**
```javascript
// Set authProvider for existing users
await User.updateMany(
  { authProvider: { $exists: false } },
  { $set: { authProvider: 'local' } }
);
```

### Rollout Plan

**Phase 1: Backend Implementation**
- Implement OAuth service and routes
- Add OAuth fields to User model
- Test with development Google OAuth credentials

**Phase 2: Frontend Implementation**
- Install shadcn/ui components
- Implement Auth Context with OAuth support
- Create login and signup pages
- Test OAuth flow end-to-end

**Phase 3: Testing**
- Run all unit and integration tests
- Perform E2E testing
- Security audit
- Performance testing

**Phase 4: Deployment**
- Deploy to staging environment
- Configure production Google OAuth credentials
- User acceptance testing
- Deploy to production
- Monitor for issues

## Future Enhancements

1. **Additional OAuth Providers:**
   - Facebook Login
   - GitHub Login
   - Apple Sign In

2. **Enhanced Account Management:**
   - Allow users to unlink OAuth accounts
   - Support multiple OAuth providers per account
   - OAuth account recovery options

3. **Advanced Features:**
   - Remember device for OAuth
   - Biometric authentication
   - Two-factor authentication with OAuth

4. **Analytics:**
   - Track OAuth vs traditional login rates
   - Monitor OAuth success/failure rates
   - User preference analytics
