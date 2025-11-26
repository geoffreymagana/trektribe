import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import { AuthProvider, useAuth } from '../AuthContext'
import axios from 'axios'

// Mock axios
vi.mock('axios')

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}
global.localStorage = localStorageMock

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorageMock.getItem.mockReturnValue(null)
  })

  const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>

  describe('Authentication Flow', () => {
    it('should register a new user successfully', async () => {
      const mockUser = { id: '1', name: 'Test User', email: 'test@example.com', role: 'user' }
      const mockToken = 'mock-jwt-token'

      // Mock register response
      axios.create.mockReturnValue({
        post: vi.fn()
          .mockResolvedValueOnce({ data: { success: true } }) // register
          .mockResolvedValueOnce({ data: { data: { token: mockToken, user: mockUser } } }), // login
        get: vi.fn(),
        interceptors: {
          request: { use: vi.fn() },
          response: { use: vi.fn() },
        },
      })

      const { result } = renderHook(() => useAuth(), { wrapper })

      let registerResult
      await act(async () => {
        registerResult = await result.current.register('Test User', 'test@example.com', 'password123')
      })

      expect(registerResult.success).toBe(true)
      expect(localStorageMock.setItem).toHaveBeenCalledWith('token', mockToken)
      expect(localStorageMock.setItem).toHaveBeenCalledWith('user', JSON.stringify(mockUser))
    })

    it('should login user successfully', async () => {
      const mockUser = { id: '1', name: 'Test User', email: 'test@example.com', role: 'user' }
      const mockToken = 'mock-jwt-token'

      axios.create.mockReturnValue({
        post: vi.fn().mockResolvedValue({
          data: { data: { token: mockToken, user: mockUser } },
        }),
        get: vi.fn(),
        interceptors: {
          request: { use: vi.fn() },
          response: { use: vi.fn() },
        },
      })

      const { result } = renderHook(() => useAuth(), { wrapper })

      let loginResult
      await act(async () => {
        loginResult = await result.current.login('test@example.com', 'password123')
      })

      expect(loginResult.success).toBe(true)
      expect(loginResult.user).toEqual(mockUser)
      expect(localStorageMock.setItem).toHaveBeenCalledWith('token', mockToken)
      expect(localStorageMock.setItem).toHaveBeenCalledWith('user', JSON.stringify(mockUser))
    })

    it('should handle login failure', async () => {
      const errorMessage = 'Invalid credentials'

      axios.create.mockReturnValue({
        post: vi.fn().mockRejectedValue({
          response: { data: { error: { message: errorMessage } } },
        }),
        get: vi.fn(),
        interceptors: {
          request: { use: vi.fn() },
          response: { use: vi.fn() },
        },
      })

      const { result } = renderHook(() => useAuth(), { wrapper })

      let loginResult
      await act(async () => {
        loginResult = await result.current.login('test@example.com', 'wrongpassword')
      })

      expect(loginResult.success).toBe(false)
      expect(loginResult.error).toBe(errorMessage)
      expect(result.current.error).toBe(errorMessage)
    })

    it('should logout user and clear storage', async () => {
      const mockUser = { id: '1', name: 'Test User', email: 'test@example.com', role: 'user' }

      axios.create.mockReturnValue({
        post: vi.fn().mockResolvedValue({
          data: { data: { token: 'token', user: mockUser } },
        }),
        get: vi.fn(),
        interceptors: {
          request: { use: vi.fn() },
          response: { use: vi.fn() },
        },
      })

      const { result } = renderHook(() => useAuth(), { wrapper })

      // Login first
      await act(async () => {
        await result.current.login('test@example.com', 'password123')
      })

      // Then logout
      act(() => {
        result.current.logout()
      })

      expect(localStorageMock.removeItem).toHaveBeenCalledWith('token')
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('user')
      expect(result.current.user).toBeNull()
    })

    it('should set isAuthenticated to true when user is logged in', async () => {
      const mockUser = { id: '1', name: 'Test User', email: 'test@example.com', role: 'user' }

      axios.create.mockReturnValue({
        post: vi.fn().mockResolvedValue({
          data: { data: { token: 'token', user: mockUser } },
        }),
        get: vi.fn(),
        interceptors: {
          request: { use: vi.fn() },
          response: { use: vi.fn() },
        },
      })

      const { result } = renderHook(() => useAuth(), { wrapper })

      expect(result.current.isAuthenticated).toBe(false)

      await act(async () => {
        await result.current.login('test@example.com', 'password123')
      })

      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(true)
      })
    })
  })
})
