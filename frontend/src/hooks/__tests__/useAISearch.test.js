import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useAISearch } from '../useAISearch'
import { aiSearchService } from '../../services'

// Mock AI search service
vi.mock('../../services', () => ({
  aiSearchService: {
    search: vi.fn(),
  },
}))

describe('useAISearch hook', () => {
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

  describe('AI Search Functionality', () => {
    it('should perform AI search with natural language query', async () => {
      const mockResults = [
        { id: '1', title: 'Easy Hike with Snacks', eventType: 'hike', snacksAvailable: true },
        { id: '2', title: 'Beginner Trail', eventType: 'hike', difficulty: 'easy' },
      ]

      aiSearchService.search.mockResolvedValue({ data: mockResults })

      const { result } = renderHook(() => useAISearch(), { wrapper })

      await act(async () => {
        await result.current.mutateAsync('easy hike with snacks')
      })

      expect(aiSearchService.search).toHaveBeenCalledWith('easy hike with snacks')
      expect(result.current.data.data).toEqual(mockResults)
      expect(result.current.isSuccess).toBe(true)
    })

    it('should handle search for marathon events', async () => {
      const mockResults = [
        { id: '1', title: 'City Marathon for GBV', eventType: 'marathon', theme: 'GBV' },
      ]

      aiSearchService.search.mockResolvedValue({ data: mockResults })

      const { result } = renderHook(() => useAISearch(), { wrapper })

      await act(async () => {
        await result.current.mutateAsync('marathon for GBV cause')
      })

      expect(aiSearchService.search).toHaveBeenCalledWith('marathon for GBV cause')
      expect(result.current.data.data).toEqual(mockResults)
    })

    it('should handle search for bike rides with amenities', async () => {
      const mockResults = [
        { id: '1', title: 'Easy Bike Ride', eventType: 'bike-ride', difficulty: 'easy', snacksAvailable: true },
      ]

      aiSearchService.search.mockResolvedValue({ data: mockResults })

      const { result } = renderHook(() => useAISearch(), { wrapper })

      await act(async () => {
        await result.current.mutateAsync('easy bike ride with food')
      })

      expect(aiSearchService.search).toHaveBeenCalledWith('easy bike ride with food')
      expect(result.current.data.data).toEqual(mockResults)
    })

    it('should handle empty search results', async () => {
      aiSearchService.search.mockResolvedValue({ data: [] })

      const { result } = renderHook(() => useAISearch(), { wrapper })

      await act(async () => {
        await result.current.mutateAsync('very specific rare event')
      })

      expect(result.current.data.data).toEqual([])
      expect(result.current.isSuccess).toBe(true)
    })

    it('should handle search errors', async () => {
      const errorMessage = 'Search service unavailable'
      aiSearchService.search.mockRejectedValue(new Error(errorMessage))

      const { result } = renderHook(() => useAISearch(), { wrapper })

      await act(async () => {
        try {
          await result.current.mutateAsync('test query')
        } catch (error) {
          // Expected error
        }
      })

      await waitFor(() => {
        expect(result.current.isError).toBe(true)
      })

      expect(result.current.error.message).toBe(errorMessage)
    })

    it('should allow multiple searches', async () => {
      const firstResults = [{ id: '1', title: 'Hike 1' }]
      const secondResults = [{ id: '2', title: 'Marathon 1' }]

      aiSearchService.search
        .mockResolvedValueOnce({ data: firstResults })
        .mockResolvedValueOnce({ data: secondResults })

      const { result } = renderHook(() => useAISearch(), { wrapper })

      // First search
      await act(async () => {
        await result.current.mutateAsync('hike')
      })

      expect(result.current.data.data).toEqual(firstResults)

      // Second search
      await act(async () => {
        await result.current.mutateAsync('marathon')
      })

      expect(result.current.data.data).toEqual(secondResults)
      expect(aiSearchService.search).toHaveBeenCalledTimes(2)
    })

    it('should handle complex natural language queries', async () => {
      const mockResults = [
        {
          id: '1',
          title: 'Environmental Mountain Climb',
          eventType: 'mountain-climb',
          theme: 'environmental',
          difficulty: 'hard',
        },
      ]

      aiSearchService.search.mockResolvedValue({ data: mockResults })

      const { result } = renderHook(() => useAISearch(), { wrapper })

      await act(async () => {
        await result.current.mutateAsync('challenging mountain climb for environmental cause')
      })

      expect(aiSearchService.search).toHaveBeenCalledWith('challenging mountain climb for environmental cause')
      expect(result.current.data.data).toEqual(mockResults)
    })
  })
})
