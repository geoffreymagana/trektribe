import { Link, useLocation } from 'react-router-dom'
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from './ui/breadcrumb'
import { Home } from 'lucide-react'

// Route name mappings for better breadcrumb labels
const routeNameMap = {
  // User routes
  dashboard: 'Dashboard',
  profile: 'Profile',
  bookings: 'My Bookings',
  'saved-events': 'Saved Events',
  
  // Corporate routes
  corporate: 'Corporate Dashboard',
  events: 'Events',
  create: 'Create Event',
  organization: 'Organization',
  
  // Admin routes
  admin: 'Admin Dashboard',
  users: 'User Management',
  analytics: 'Analytics',
  
  // Public routes
  organizations: 'Organizations',
  login: 'Login',
  register: 'Register',
}

const Breadcrumbs = () => {
  const location = useLocation()
  const pathnames = location.pathname.split('/').filter((x) => x)

  // Don't show breadcrumbs on home page or single-level pages
  if (pathnames.length <= 1) {
    return null
  }

  // Build breadcrumb items
  const breadcrumbItems = pathnames.map((value, index) => {
    const to = `/${pathnames.slice(0, index + 1).join('/')}`
    const isLast = index === pathnames.length - 1
    const label = routeNameMap[value] || value.charAt(0).toUpperCase() + value.slice(1)

    return {
      to,
      label,
      isLast,
    }
  })

  return (
    <Breadcrumb className="mb-4">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link to="/" className="flex items-center">
              <Home className="w-4 h-4" />
            </Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        {breadcrumbItems.map((item, index) => (
          <div key={item.to} className="flex items-center">
            <BreadcrumbItem>
              {item.isLast ? (
                <BreadcrumbPage>{item.label}</BreadcrumbPage>
              ) : (
                <BreadcrumbLink asChild>
                  <Link to={item.to}>{item.label}</Link>
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
            {!item.isLast && <BreadcrumbSeparator />}
          </div>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  )
}

export default Breadcrumbs
