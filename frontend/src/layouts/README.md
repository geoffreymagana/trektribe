# Layout Components

This directory contains layout components that provide consistent structure and navigation across different sections of the TrekTribe platform.

## Available Layouts

### 1. PublicLayout

Used for public-facing pages accessible to all visitors (authenticated or not).

**Features:**
- Header with logo and navigation links
- Authentication buttons (Login/Sign Up) or Dashboard link based on auth state
- Footer with site information and links
- Responsive design

**Usage:**
```jsx
import { PublicLayout } from '../layouts'

function HomePage() {
  return (
    <PublicLayout>
      <div>Your page content here</div>
    </PublicLayout>
  )
}
```

**Best for:**
- Home page
- Event listing page
- Event detail page
- Organization pages
- Login/Register pages

---

### 2. AuthenticatedLayout

Used for regular authenticated user pages.

**Features:**
- Sidebar navigation (desktop) with user menu items
- Mobile-responsive hamburger menu
- User profile section with avatar and logout button
- Green color scheme for user interface

**Navigation Items:**
- Dashboard
- Browse Events
- Saved Events
- My Bookings
- Profile

**Usage:**
```jsx
import { AuthenticatedLayout } from '../layouts'

function Dashboard() {
  return (
    <AuthenticatedLayout>
      <div>Your dashboard content here</div>
    </AuthenticatedLayout>
  )
}
```

**Best for:**
- User dashboard
- Profile pages
- Saved events
- Bookings management

---

### 3. CorporateLayout

Used for corporate/organization user pages.

**Features:**
- Sidebar navigation with corporate-specific menu items
- Blue color scheme to distinguish from regular users
- "Corporate" badge in header
- Event management and organization tools
- Mobile-responsive design

**Navigation Items:**
- Dashboard
- Manage Events
- Create Event
- Organization
- Browse Events
- Profile

**Usage:**
```jsx
import { CorporateLayout } from '../layouts'

function CorporateDashboard() {
  return (
    <CorporateLayout>
      <div>Your corporate dashboard content here</div>
    </CorporateLayout>
  )
}
```

**Best for:**
- Corporate dashboard
- Event management pages
- Event creation
- Organization management

---

### 4. AdminLayout

Used for administrator pages.

**Features:**
- Dark sidebar with admin-specific navigation
- Red accent color scheme for admin interface
- "Admin" badge in header
- User and event moderation tools
- Analytics access
- Mobile-responsive design

**Navigation Items:**
- Dashboard
- User Management
- Event Moderation
- Analytics
- Browse Events

**Usage:**
```jsx
import { AdminLayout } from '../layouts'

function AdminDashboard() {
  return (
    <AdminLayout>
      <div>Your admin dashboard content here</div>
    </AdminLayout>
  )
}
```

**Best for:**
- Admin dashboard
- User management
- Event moderation
- Platform analytics

---

## Design Principles

### Color Schemes
- **Public**: Green (#10B981) - Represents nature and outdoor activities
- **User**: Green (#10B981) - Consistent with public branding
- **Corporate**: Blue (#2563EB) - Professional and trustworthy
- **Admin**: Red (#DC2626) with dark background - Authority and caution

### Responsive Behavior
All layouts are fully responsive:
- **Desktop (lg+)**: Sidebar navigation visible
- **Mobile/Tablet**: Hamburger menu with slide-out navigation

### Navigation State
Active routes are highlighted with:
- Background color matching the theme
- Visual indicator for current page

### User Profile Display
All authenticated layouts show:
- User avatar (first letter of name)
- User name and email
- Role badge (where applicable)
- Logout button

---

## Integration with App.jsx

To use these layouts in your application, wrap your route components:

```jsx
import { PublicLayout, AuthenticatedLayout, CorporateLayout, AdminLayout } from './layouts'

// Public route
<Route path="/" element={
  <PublicLayout>
    <HomePage />
  </PublicLayout>
} />

// User route
<Route path="/dashboard" element={
  <ProtectedRoute>
    <AuthenticatedLayout>
      <Dashboard />
    </AuthenticatedLayout>
  </ProtectedRoute>
} />

// Corporate route
<Route path="/corporate" element={
  <ProtectedRoute allowedRoles={['corporate', 'admin']}>
    <CorporateLayout>
      <CorporateDashboard />
    </CorporateLayout>
  </ProtectedRoute>
} />

// Admin route
<Route path="/admin" element={
  <ProtectedRoute allowedRoles={['admin']}>
    <AdminLayout>
      <AdminDashboard />
    </AdminLayout>
  </ProtectedRoute>
} />
```

---

## Customization

### Adding Navigation Items

To add a new navigation item to any layout, update the `navigationItems` array:

```jsx
const navigationItems = [
  { path: '/new-page', label: 'New Page', icon: '🆕' },
  // ... existing items
]
```

### Changing Colors

Color schemes are defined using Tailwind CSS classes. To change colors:
- Update `bg-{color}-{shade}` classes for backgrounds
- Update `text-{color}-{shade}` classes for text
- Maintain consistency across hover states

---

## Requirements Satisfied

These layouts satisfy the following requirements from the TrekTribe specification:

- **Requirement 8.1**: Public event discovery interface with navigation
- **Requirement 8.4**: Role-based navigation and interface separation
- **Requirement 1.3**: Role-based access control visualization
- **Requirement 6.1-6.5**: Admin console interface structure
- **Requirement 7.1-7.5**: Corporate portal interface structure

---

## Notes

- All layouts use the `useAuth` hook to access user information
- Logout functionality is built into all authenticated layouts
- Mobile menus automatically close when navigating to a new page
- Layouts handle responsive design automatically
