# Components

## ProtectedRoute

A wrapper component that protects routes from unauthorized access.

### Features

- Checks if user is authenticated before rendering children
- Supports role-based access control
- Redirects unauthenticated users to login page
- Redirects unauthorized users to unauthorized page
- Shows loading state while checking authentication

### Usage

#### Basic Protection (Authenticated Users Only)

```jsx
import ProtectedRoute from './components/ProtectedRoute'
import Dashboard from './pages/Dashboard'

<Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  }
/>
```

#### Role-Based Protection (Single Role)

```jsx
<Route
  path="/admin"
  element={
    <ProtectedRoute allowedRoles="admin">
      <AdminPanel />
    </ProtectedRoute>
  }
/>
```

#### Role-Based Protection (Multiple Roles)

```jsx
<Route
  path="/events/create"
  element={
    <ProtectedRoute allowedRoles={['corporate', 'admin']}>
      <CreateEvent />
    </ProtectedRoute>
  }
/>
```

#### Custom Redirect Path

```jsx
<Route
  path="/profile"
  element={
    <ProtectedRoute redirectTo="/welcome">
      <Profile />
    </ProtectedRoute>
  }
/>
```

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` | ReactNode | required | Components to render if authorized |
| `allowedRoles` | string \| string[] | undefined | Role(s) required to access route |
| `redirectTo` | string | '/login' | Path to redirect unauthenticated users |

### Behavior

1. **Loading State**: Shows a loading spinner while checking authentication
2. **Not Authenticated**: Redirects to login page (or custom `redirectTo` path)
3. **Authenticated but Wrong Role**: Redirects to `/unauthorized` page
4. **Authenticated and Authorized**: Renders children components

### Examples

#### Public Route (No Protection)
```jsx
<Route path="/about" element={<About />} />
```

#### Protected Route (Any Authenticated User)
```jsx
<Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  }
/>
```

#### Admin Only Route
```jsx
<Route
  path="/admin/users"
  element={
    <ProtectedRoute allowedRoles="admin">
      <UserManagement />
    </ProtectedRoute>
  }
/>
```

#### Corporate or Admin Route
```jsx
<Route
  path="/events/create"
  element={
    <ProtectedRoute allowedRoles={['corporate', 'admin']}>
      <CreateEvent />
    </ProtectedRoute>
  }
/>
```

### Location State

When redirecting unauthenticated users, the component preserves the attempted location in state, allowing the login page to redirect back after successful authentication:

```jsx
// In LoginPage.jsx
const location = useLocation()
const from = location.state?.from?.pathname || '/dashboard'

// After successful login
navigate(from, { replace: true })
```
