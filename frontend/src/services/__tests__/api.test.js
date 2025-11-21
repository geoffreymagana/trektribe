import { describe, it, expect, beforeEach, vi } from 'vitest'
import api from '../api'

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}
global.localStorage = localStorageMock

describe('API Service', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    vi.clearAllMocks()
  })

  it('should create axios instance with correct base URL', () => {
    expect(api.defaults.baseURL).toBeDefined()
    expect(api.defaults.timeout).toBe(10000)
    expect(api.defaults.headers['Content-Type']).toBe('application/json')
  })

  it('should attach JWT token to requests when available', async () => {
    const token = 'test-jwt-token'
    localStorageMock.getItem.mockReturnValue(token)

    // Mock the request interceptor
    const config = { headers: {} }
    const interceptor = api.interceptors.request.handlers[0]
    const result = interceptor.fulfilled(config)

    expect(localStorageMock.getItem).toHaveBeenCalledWith('token')
    expect(result.headers.Authorization).toBe(`Bearer ${token}`)
  })

  it('should not attach Authorization header when token is not available', async () => {
    localStorageMock.getItem.mockReturnValue(null)

    const config = { headers: {} }
    const interceptor = api.interceptors.request.handlers[0]
    const result = interceptor.fulfilled(config)

    expect(result.headers.Authorization).toBeUndefined()
  })
})
