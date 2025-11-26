import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useEvents, useEvent, useNearbyEvents } from '../useEvents'
import { eventService } from '../../services'

// Mock event service
vi.mock('../../services', () => ({
  eventService: {
    getEvents: vi.fn(),
    getEventById: vi.fn(),
    getNearbyEvents: vi.fn(),
    createEvent: vi.fn(),
    updateEvent: vi.fn(),
    deleteEvent: vi.fn(),
  },
}))

describe('useEvents hooks', () => {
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

  describe('useEvents', () => {
    it('should fetch events with filters', async () => {
      const mockEvents = [
        { id: '1', title: 'Mountain Hike', eventType: 'hike' },
        { id: '2', title: 'City Marathon', eventType: 'marathon' },
      ]

      eventService.getEvents.mockResolvedValue({ data: mockEvents })

      const filters = { eventType: 'hike', difficulty: 'moderate' }
      const { result } = renderHook(() => useEvents(filters), { wrapper })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(eventService.getEvents).toHaveBeenCalledWith(filters)
      expect(result.current.data).toEqual(mockEvents)
    })

    it('should handle empty filters', async () => {
      const mockEvents = []
      eventService.getEvents.mockResolvedValue({ data: mockEvents })

      const { result } = renderHook(() => useEvents(), { wrapper })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(eventService.getEvents).toHaveBeenCalledWith({})
      expect(result.current.data).toEqual(mockEvents)
    })

    it('should handle errors when fetching events', async () => {
      const errorMessage = 'Failed to fetch events'
      eventService.getEvents.mockRejectedValue(new Error(errorMessage))

      const { result } = renderHook(() => useEvents(), { wrapper })

      await waitFor(() => {
        expect(result.current.isError).toBe(true)
      })

      expect(result.current.error.message).toBe(errorMessage)
    })
  })

  describe('useEvent', () => {
    it('should fetch single event by ID', async () => {
      const mockEvent = { id: '1', title: 'Mountain Hike', eventType: 'hike' }
      eventService.getEventById.mockResolvedValue({ data: mockEvent })

      const { result } = renderHook(() => useEvent('1'), { wrapper })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(eventService.getEventById).toHaveBeenCalledWith('1')
      expect(result.current.data).toEqual(mockEvent)
    })

    it('should not fetch when eventId is not provided', async () => {
      const { result } = renderHook(() => useEvent(null), { wrapper })

      await waitFor(() => {
        expect(result.current.isFetching).toBe(false)
      })

      expect(eventService.getEventById).not.toHaveBeenCalled()
    })
  })

  describe('useNearbyEvents', () => {
    it('should fetch nearby events with coordinates', async () => {
      const mockEvents = [
        { id: '1', title: 'Nearby Hike', distance: 5 },
        { id: '2', title: 'Local Marathon', distance: 10 },
      ]

      eventService.getNearbyEvents.mockResolvedValue({ data: mockEvents })

      const { result } = renderHook(
        () => useNearbyEvents(-1.2921, 36.8219, 20),
        { wrapper }
      )

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(eventService.getNearbyEvents).toHaveBeenCalledWith(-1.2921, 36.8219, 20)
      expect(result.current.data).toEqual(mockEvents)
    })

    it('should not fetch when coordinates are not provided', async () => {
      const { result } = renderHook(() => useNearbyEvents(null, null), { wrapper })

      await waitFor(() => {
        expect(result.current.isFetching).toBe(false)
      })

      expect(eventService.getNearbyEvents).not.toHaveBeenCalled()
    })

    it('should use default radius when not provided', async () => {
      const mockEvents = []
      eventService.getNearbyEvents.mockResolvedValue({ data: mockEvents })

      const { result } = renderHook(() => useNearbyEvents(-1.2921, 36.8219), { wrapper })

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true)
      })

      expect(eventService.getNearbyEvents).toHaveBeenCalledWith(-1.2921, 36.8219, 50)
    })
  })
})
