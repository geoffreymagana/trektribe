# TrekTribe Frontend - Quick Start Guide

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Backend server running on http://localhost:5000

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
# Copy the example env file
cp .env.example .env

# Or create .env manually with:
VITE_API_URL=http://localhost:5000/api
```

## Running the Application

### Development Mode

```bash
npm run dev
```

The application will be available at http://localhost:5173

### Production Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Testing the Authentication

### 1. Start the Backend Server

Make sure the backend is running:
```bash
cd ../backend
npm start
```

### 2. Start the Frontend

```bash
npm run dev
```

### 3. Test Registration

1. Navigate to http://localhost:5173
2. You'll be redirected to the login page
3. Click "create a new account"
4. Fill in the registration form:
   - Name: Your Name
   - Email: test@example.com
   - Password: password123
   - Confirm Password: password123
   - Account Type: Regular User or Corporate/Organization
5. Click "Create account"
6. You should be automatically logged in and redirected to the dashboard

### 4. Test Login

1. Click "Logout" from the dashboard
2. You'll be redirected to the login page
3. Enter your credentials:
   - Email: test@example.com
   - Password: password123
4. Click "Sign in"
5. You should be redirected to the dashboard

### 5. Test Protected Routes

1. While logged out, try to access http://localhost:5173/dashboard
2. You should be redirected to the login page
3. After logging in, you'll be redirected back to the dashboard

### 6. Test Role-Based Access

1. Register/login as a regular user
2. Try to access admin or corporate routes (when implemented)
3. You should see the "Access Denied" page

## Available Routes

### Public Routes (No Authentication Required)
- `/login` - Login page
- `/register` - Registration page
- `/unauthorized` - Access denied page

### Protected Routes (Authentication Required)
- `/dashboard` - User dashboard (any authenticated user)

### Future Routes
- `/events` - Browse events
- `/events/:id` - Event details
- `/profile` - User profile
- `/admin/*` - Admin console (admin only)
- `/corporate/*` - Corporate portal (corporate/admin only)

## Troubleshooting

### "Network Error" or "Failed to fetch"

**Problem:** Cannot connect to backend API

**Solution:**
1. Ensure backend server is running on port 5000
2. Check `.env` file has correct `VITE_API_URL`
3. Check browser console for CORS errors

### "Invalid credentials" on login

**Problem:** Cannot log in with registered account

**Solution:**
1. Ensure you're using the correct email and password
2. Check backend logs for errors
3. Verify MongoDB is running and connected

### Token expired errors

**Problem:** Getting logged out unexpectedly

**Solution:**
1. JWT tokens expire after 24 hours
2. Log in again to get a new token
3. Check backend JWT_EXPIRE configuration

### Page not found (404)

**Problem:** Routes not working

**Solution:**
1. Ensure you're using the correct URL
2. Check that React Router is properly configured
3. Clear browser cache and reload

## Development Tips

### Hot Module Replacement (HMR)

Vite provides fast HMR. Changes to React components will be reflected immediately without full page reload.

### React DevTools

Install React DevTools browser extension to inspect component state and props.

### Network Tab

Use browser DevTools Network tab to inspect API requests and responses.

### Console Logging

The AuthContext logs errors to console. Check browser console for debugging information.

## Project Structure

```
frontend/
├── src/
│   ├── components/       # Reusable components
│   │   └── ProtectedRoute.jsx
│   ├── context/          # React contexts
│   │   └── AuthContext.jsx
│   ├── pages/            # Page components
│   │   ├── public/       # Public pages
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   └── Unauthorized.jsx
│   │   └── user/         # User pages
│   │       └── Dashboard.jsx
│   ├── App.jsx           # Main app component with routing
│   ├── main.jsx          # Entry point
│   └── index.css         # Global styles
├── .env                  # Environment variables
├── package.json          # Dependencies
├── vite.config.js        # Vite configuration
└── tailwind.config.js    # Tailwind CSS configuration
```

## Next Steps

After verifying authentication works:

1. Implement event browsing pages
2. Add event creation for corporate users
3. Build admin console
4. Add user profile and preferences
5. Implement AI search interface
6. Add booking and payment flow
7. Build organization management
8. Add reviews and ratings

## Support

For issues or questions:
1. Check the AUTHENTICATION_IMPLEMENTATION.md for detailed documentation
2. Review the README.md files in src/context/ and src/components/
3. Check backend logs for API errors
4. Verify environment variables are set correctly
