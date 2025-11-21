import { useQuery } from '@tanstack/react-query'
import { corporateService } from '../services'
import { queryKeys } from '../services/queryKeys'

/**
 * Custom hooks for corporate-related queries
 */

/**
 * Hook to fetch corporate user's events
 */
export const useCorporateEvents = () => {
  return useQuery({
    queryKey: queryKeys.corporate.events,
    queryFn: () => corporateService.getEvents(),
    select: (data) => data.data,
  })
}

/**
 * Hook to fetch event analytics
 */
export const useEventAnalytics = (eventId) => {
  return useQuery({
    queryKey: queryKeys.corporate.eventAnalytics(eventId),
    queryFn: () => corporateService.getEventAnalytics(eventId),
    select: (data) => data.data,
    enabled: !!eventId, // Only run if eventId exists
  })
}
