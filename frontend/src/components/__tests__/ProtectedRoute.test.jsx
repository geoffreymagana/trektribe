import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import ProtectedRoute from '../ProtectedRoute'
import { AuthProvider } from '../../context/AuthContext'

// Mock useAuth hook
vi.mock('../../context/AuthContext', async () => {
  const actual = await vi.importActual('../../context/AuthContext')
  return {
    ...actual,
    useAuth: vi.fn(),
  }
})

import { useAuth } from '../../context/AuthContext'

describe('ProtectedRoute', () => {
  const TestComponent = () => <div>Protected Content</div>
  const LoginComponent = () => <div>Login Page</div>
  const UnauthorizedComponent = () => <div>Unauthorized</div>

  const renderWithRouter = (component, initialRoute = '/') => {
    return render(
      <BrowserRouter>
        <Routes>
          <Route path="/" element={component} />
          <Route path="/login" element={<LoginComponent />} />
          <Route path="/unauthorized" element={<UnauthorizedComponent />} />
        </Routes>
      </BrowserRouter>
    )
  }

  it('should show loading state while checking authentication', () => {
    useAuth.mockReturnValue({
      user: null,
      loading: true,
    })

    renderWithRouter(
      <ProtectedRoute>
        <TestComponent />
      </ProtectedRoute>
    )

    expect(screen.getByText('Loading...')).toBeInTheDocument()
  })

  it('should redirect to login when user is not authenticated', () => {
    useAuth.mockReturnValue({
      user: null,
      loading: false,
    })

    renderWithRouter(
      <ProtectedRoute>
        <TestComponent />
      </ProtectedRoute>
    )

    expect(screen.getByText('Login Page')).toBeInTheDocument()
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
  })

  it('should render children when user is authenticated', () => {
    useAuth.mockReturnValue({
      user: { id: '1', name: 'Test User', role: 'user' },
      loading: false,
    })

    renderWithRouter(
      <ProtectedRoute>
        <TestComponent />
      </ProtectedRoute>
    )

    expect(screen.getByText('Protected Content')).toBeInTheDocument()
  })

  it('should allow access when user has required role', () => {
    useAuth.mockReturnValue({
      user: { id: '1', name: 'Admin User', role: 'admin' },
      loading: false,
    })

    renderWithRouter(
      <ProtectedRoute allowedRoles="admin">
        <TestComponent />
      </ProtectedRoute>
    )

    expect(screen.getByText('Protected Content')).toBeInTheDocument()
  })

  it('should redirect to unauthorized when user lacks required role', () => {
    useAuth.mockReturnValue({
      user: { id: '1', name: 'Regular User', role: 'user' },
      loading: false,
    })

    renderWithRouter(
      <ProtectedRoute allowedRoles="admin">
        <TestComponent />
      </ProtectedRoute>
    )

    expect(screen.getByText('Unauthorized')).toBeInTheDocument()
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
  })

  it('should allow access when user has one of multiple allowed roles', () => {
    useAuth.mockReturnValue({
      user: { id: '1', name: 'Corporate User', role: 'corporate' },
      loading: false,
    })

    renderWithRouter(
      <ProtectedRoute allowedRoles={['admin', 'corporate']}>
        <TestComponent />
      </ProtectedRoute>
    )

    expect(screen.getByText('Protected Content')).toBeInTheDocument()
  })
})
