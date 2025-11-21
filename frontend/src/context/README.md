# Authentication Context

This directory contains the authentication context and provider for the TrekTribe application.

## AuthContext

The `AuthContext` provides authentication state and methods throughout the application.

### Features

- User registration with automatic login
- User login with JWT token management
- Token storage in localStorage
- Automatic token attachment to API requests via axios interceptor
- Token expiration handling with automatic redirect
- User logout functionality

### Usage

#### 1. Wrap your app with AuthProvider

```jsx
import { AuthProvider } from './context/AuthContext'

function App() {
  return (
    <AuthProvider>
      {/* Your app components */}
    </AuthProvider>
  )
}
```

#### 2. Use the useAuth hook in components

```jsx
import { useAuth } from '../context/AuthContext'

function MyComponent() {
  const { user, login, logout, register, isAuthenticated, loading } = useAuth()

  // Check if user is authenticated
  if (loading) return <div>Loading...</div>
  if (!isAuthenticated) return <div>Please log in</div>

  return (
    <div>
      <p>Welcome, {user.name}!</p>
      <button onClick={logout}>Logout</button>
    </div>
  )
}
```

#### 3. Make authenticated API requests

```jsx
import { useAuth } from '../context/AuthContext'

function MyComponent() {
  const { api } = useAuth()

  const fetchData = async () => {
    try {
      const response = await api.get('/events')
      console.log(response.data)
    } catch (error) {
      console.error('Error fetching data:', error)
    }
  }

  return <button onClick={fetchData}>Fetch Data</button>
}
```

### API

#### State

- `user`: Current user object or null
- `loading`: Boolean indicating if auth state is being loaded
- `error`: Error message from last auth operation
- `isAuthenticated`: Boolean indicating if user is logged in

#### Methods

- `register(name, email, password, role)`: Register a new user and automatically log in
- `login(email, password)`: Log in a user
- `logout()`: Log out the current user
- `updateUser(userData)`: Update user data in state and localStorage
- `api`: Configured axios instance with automatic token attachment

### Token Management

- Tokens are stored in localStorage under the key `token`
- User data is stored in localStorage under the key `user`
- Tokens are automatically attached to all API requests via axios interceptor
- On 401 responses, the user is automatically logged out and redirected to login

### Error Handling

Authentication errors are stored in the `error` state and can be displayed to users:

```jsx
const { error } = useAuth()

{error && <div className="error">{error}</div>}
```
