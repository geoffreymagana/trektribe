import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import ProtectedRoute from './components/ProtectedRoute'

// Layouts
import PublicLayout from './layouts/PublicLayout'
import AuthenticatedLayout from './layouts/AuthenticatedLayout'
import CorporateLayout from './layouts/CorporateLayout'
import AdminLayout from './layouts/AdminLayout'

// Public pages
import HomePage from './pages/public/HomePage'
import LoginPage from './pages/public/LoginPage'
import RegisterPage from './pages/public/RegisterPage'
import Unauthorized from './pages/public/Unauthorized'
import EventListPage from './pages/public/EventListPage'
import EventDetailPage from './pages/public/EventDetailPage'
import OrganizationListPage from './pages/public/OrganizationListPage'
import OrganizationDetailPage from './pages/public/OrganizationDetailPage'
import NotFoundPage from './pages/public/NotFoundPage'

// User pages
import Dashboard from './pages/user/Dashboard'
import ProfilePage from './pages/user/ProfilePage'
import BookingsPage from './pages/user/BookingsPage'
import SavedEventsPage from './pages/user/SavedEventsPage'

// Corporate pages
import CorporateDashboard from './pages/corporate/CorporateDashboard'
import EventManagementPage from './pages/corporate/EventManagementPage'
import CreateEventPage from './pages/corporate/CreateEventPage'
import OrganizationManagementPage from './pages/corporate/OrganizationManagementPage'

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard'
import UserManagementPage from './pages/admin/UserManagementPage'
import EventModerationPage from './pages/admin/EventModerationPage'
import AnalyticsPage from './pages/admin/AnalyticsPage'

// Dev only
import ComponentShowcase from './pages/ComponentShowcase'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <Router>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
              <Route path="/login" element={<PublicLayout><LoginPage /></PublicLayout>} />
              <Route path="/register" element={<PublicLayout><RegisterPage /></PublicLayout>} />
              <Route path="/unauthorized" element={<PublicLayout><Unauthorized /></PublicLayout>} />
              <Route path="/events" element={<PublicLayout><EventListPage /></PublicLayout>} />
              <Route path="/events/:id" element={<PublicLayout><EventDetailPage /></PublicLayout>} />
              <Route path="/organizations" element={<PublicLayout><OrganizationListPage /></PublicLayout>} />
              <Route path="/organizations/:id" element={<PublicLayout><OrganizationDetailPage /></PublicLayout>} />
              
              {/* User protected routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <AuthenticatedLayout>
                      <Dashboard />
                    </AuthenticatedLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <AuthenticatedLayout>
                      <ProfilePage />
                    </AuthenticatedLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/bookings"
                element={
                  <ProtectedRoute>
                    <AuthenticatedLayout>
                      <BookingsPage />
                    </AuthenticatedLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/saved-events"
                element={
                  <ProtectedRoute>
                    <AuthenticatedLayout>
                      <SavedEventsPage />
                    </AuthenticatedLayout>
                  </ProtectedRoute>
                }
              />
              
              {/* Corporate protected routes */}
              <Route
                path="/corporate"
                element={
                  <ProtectedRoute allowedRoles={['corporate', 'admin']}>
                    <CorporateLayout>
                      <CorporateDashboard />
                    </CorporateLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/corporate/events"
                element={
                  <ProtectedRoute allowedRoles={['corporate', 'admin']}>
                    <CorporateLayout>
                      <EventManagementPage />
                    </CorporateLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/corporate/events/create"
                element={
                  <ProtectedRoute allowedRoles={['corporate', 'admin']}>
                    <CorporateLayout>
                      <CreateEventPage />
                    </CorporateLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/corporate/organization"
                element={
                  <ProtectedRoute allowedRoles={['corporate', 'admin']}>
                    <CorporateLayout>
                      <OrganizationManagementPage />
                    </CorporateLayout>
                  </ProtectedRoute>
                }
              />
              
              {/* Admin protected routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminLayout>
                      <AdminDashboard />
                    </AdminLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminLayout>
                      <UserManagementPage />
                    </AdminLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/events"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminLayout>
                      <EventModerationPage />
                    </AdminLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/analytics"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminLayout>
                      <AnalyticsPage />
                    </AdminLayout>
                  </ProtectedRoute>
                }
              />
              
              {/* Dev only */}
              <Route path="/showcase" element={<ComponentShowcase />} />
              
              {/* 404 - Not Found */}
              <Route path="*" element={<PublicLayout><NotFoundPage /></PublicLayout>} />
            </Routes>
          </Router>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  )
}

export default App
