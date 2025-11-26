import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useSaveEvent, useUnsaveEvent } from '../useUser'
import { userService } from '../../services'

// Mock user service
vi.mock('../../services', () => ({
  userService: {
    saveEvent: vi.fn(),
    unsaveEvent: vi.fn(),
    getProfile: vi.fn(),
    updateProfile: vi.fn(),
    updatePreferences: vi.fn(),
    attendEvent: vi.fn(),
    getRecommendations: vi.fn(),
  },
}))

describe('useUser hooks - Save/Unsave Events', () => {
  let queryClient

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    })
    vi.clearAllMocks()
  })

  const wrapper = ({ children }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )

  describe('useSaveEvent', () => {
    it('should save an event successfully', async () => {
      userService.saveEvent.mockResolvedValue({ data: { success: true } })

      const { result } = renderHook(() => useSaveEvent(), { wrapper })

      await act(async () => {
        await result.current.mutateAsync('event-123')
      })

      expect(userService.saveEvent).toHaveBeenCalledWith('event-123')
      expect(result.current.isSuccess).toBe(true)
    })

    it('should handle optimistic update for save event', async () => {
      userService.saveEvent.mockResolvedValue({ data: { success: true } })

      // Set initial saved events data
      queryClient.setQueryData(['users', 'savedEvents'], {
        data: { savedEvents: ['event-1', 'event-2'] },
      })

      const { result } = renderHook(() => useSaveEvent(), { wrapper })

      await act(async () => {
        result.current.mutate('event-3')
      })

      // Check optimistic update happened
      await waitFor(() => {
        const savedEvents = queryClient.getQueryData(['users', 'savedEvents'])
        expect(savedEvents.data.savedEvents).toContain('event-3')
      })
    })

    it('should rollback on error', async () => {
      const errorMessage = 'Failed to save event'
      userService.saveEvent.mockRejectedValue(new Error(errorMessage))

      // Set initial saved events data
      queryClient.setQueryData(['users', 'savedEvents'], {
        data: { savedEvents: ['event-1', 'event-2'] },
      })

      const { result } = renderHook(() => useSaveEvent(), { wrapper })

      await act(async () => {
        try {
          await result.current.mutateAsync('event-3')
        } catch (error) {
          // Expected error
        }
      })

      await waitFor(() => {
        expect(result.current.isError).toBe(true)
      })

      // Check rollback happened
      const savedEvents = queryClient.getQueryData(['users', 'savedEvents'])
      expect(savedEvents.data.savedEvents).toEqual(['event-1', 'event-2'])
      expect(savedEvents.data.savedEvents).not.toContain('event-3')
    })
  })

  describe('useUnsaveEvent', () => {
    it('should unsave an event successfully', async () => {
      userService.unsaveEvent.mockResolvedValue({ data: { success: true } })

      const { result } = renderHook(() => useUnsaveEvent(), { wrapper })

      await act(async () => {
        await result.current.mutateAsync('event-123')
      })

      expect(userService.unsaveEvent).toHaveBeenCalledWith('event-123')
      expect(result.current.isSuccess).toBe(true)
    })

    it('should handle optimistic update for unsave event', async () => {
      userService.unsaveEvent.mockResolvedValue({ data: { success: true } })

      // Set initial saved events data
      queryClient.setQueryData(['users', 'savedEvents'], {
        data: { savedEvents: ['event-1', 'event-2', 'event-3'] },
      })

      const { result } = renderHook(() => useUnsaveEvent(), { wrapper })

      await act(async () => {
        result.current.mutate('event-2')
      })

      // Check optimistic update happened
      await waitFor(() => {
        const savedEvents = queryClient.getQueryData(['users', 'savedEvents'])
        expect(savedEvents.data.savedEvents).not.toContain('event-2')
        expect(savedEvents.data.savedEvents).toEqual(['event-1', 'event-3'])
      })
    })

    it('should rollback on error', async () => {
      const errorMessage = 'Failed to unsave event'
      userService.unsaveEvent.mockRejectedValue(new Error(errorMessage))

      // Set initial saved events data
      queryClient.setQueryData(['users', 'savedEvents'], {
        data: { savedEvents: ['event-1', 'event-2', 'event-3'] },
      })

      const { result } = renderHook(() => useUnsaveEvent(), { wrapper })

      await act(async () => {
        try {
          await result.current.mutateAsync('event-2')
        } catch (error) {
          // Expected error
        }
      })

      await waitFor(() => {
        expect(result.current.isError).toBe(true)
      })

      // Check rollback happened
      const savedEvents = queryClient.getQueryData(['users', 'savedEvents'])
      expect(savedEvents.data.savedEvents).toEqual(['event-1', 'event-2', 'event-3'])
    })

    it('should handle unsaving from empty list gracefully', async () => {
      userService.unsaveEvent.mockResolvedValue({ data: { success: true } })

      // Set initial empty saved events data
      queryClient.setQueryData(['users', 'savedEvents'], {
        data: { savedEvents: [] },
      })

      const { result } = renderHook(() => useUnsaveEvent(), { wrapper })

      await act(async () => {
        await result.current.mutateAsync('event-1')
      })

      const savedEvents = queryClient.getQueryData(['users', 'savedEvents'])
      expect(savedEvents.data.savedEvents).toEqual([])
    })
  })
})
