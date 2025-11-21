import { QueryClient } from '@tanstack/react-query'

/**
 * React Query client configuration
 * Configures caching strategy, retry logic, and default options
 */

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Stale time: how long data is considered fresh (5 minutes)
      staleTime: 5 * 60 * 1000,

      // Cache time: how long inactive data stays in cache (10 minutes)
      cacheTime: 10 * 60 * 1000,

      // Retry failed requests up to 2 times
      retry: 2,

      // Retry delay increases exponentially
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),

      // Refetch on window focus for fresh data
      refetchOnWindowFocus: true,

      // Don't refetch on mount if data is still fresh
      refetchOnMount: false,

      // Refetch on reconnect
      refetchOnReconnect: true,

      // Keep previous data while fetching new data (better UX)
      keepPreviousData: true,

      // Error handling
      onError: (error) => {
        console.error('Query error:', error)
      },
    },
    mutations: {
      // Retry mutations once on failure
      retry: 1,

      // Error handling for mutations
      onError: (error) => {
        console.error('Mutation error:', error)
      },
    },
  },
})

/**
 * Query client configuration for specific use cases
 */

// Configuration for real-time data (shorter stale time)
export const realtimeQueryOptions = {
  staleTime: 30 * 1000, // 30 seconds
  cacheTime: 2 * 60 * 1000, // 2 minutes
  refetchInterval: 30 * 1000, // Refetch every 30 seconds
}

// Configuration for static data (longer stale time)
export const staticQueryOptions = {
  staleTime: 30 * 60 * 1000, // 30 minutes
  cacheTime: 60 * 60 * 1000, // 1 hour
  refetchOnWindowFocus: false,
}

// Configuration for user-specific data
export const userDataQueryOptions = {
  staleTime: 2 * 60 * 1000, // 2 minutes
  cacheTime: 10 * 60 * 1000, // 10 minutes
  refetchOnWindowFocus: true,
}
