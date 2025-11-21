import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { eventService } from '../services'
import { queryKeys } from '../services/queryKeys'

/**
 * Custom hooks for event-related queries and mutations
 */

/**
 * Hook to fetch list of events with filters
 */
export const useEvents = (filters = {}) => {
  return useQuery({
    queryKey: queryKeys.events.list(filters),
    queryFn: () => eventService.getEvents(filters),
    select: (data) => data.data,
  })
}

/**
 * Hook to fetch single event by ID
 */
export const useEvent = (eventId) => {
  return useQuery({
    queryKey: queryKeys.events.detail(eventId),
    queryFn: () => eventService.getEventById(eventId),
    select: (data) => data.data,
    enabled: !!eventId, // Only run query if eventId exists
  })
}

/**
 * Hook to fetch nearby events
 */
export const useNearbyEvents = (latitude, longitude, radius = 50) => {
  return useQuery({
    queryKey: queryKeys.events.nearby([longitude, latitude], radius),
    queryFn: () => eventService.getNearbyEvents(latitude, longitude, radius),
    select: (data) => data.data,
    enabled: !!(latitude && longitude), // Only run if coordinates exist
  })
}

/**
 * Hook to create a new event
 */
export const useCreateEvent = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (eventData) => eventService.createEvent(eventData),
    onSuccess: () => {
      // Invalidate events list to refetch with new event
      queryClient.invalidateQueries({ queryKey: queryKeys.events.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.corporate.events })
    },
  })
}

/**
 * Hook to update an event
 */
export const useUpdateEvent = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ eventId, updates }) =>
      eventService.updateEvent(eventId, updates),
    onSuccess: (data, variables) => {
      // Invalidate specific event and lists
      queryClient.invalidateQueries({
        queryKey: queryKeys.events.detail(variables.eventId),
      })
      queryClient.invalidateQueries({ queryKey: queryKeys.events.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.corporate.events })
    },
  })
}

/**
 * Hook to delete an event
 */
export const useDeleteEvent = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (eventId) => eventService.deleteEvent(eventId),
    onSuccess: () => {
      // Invalidate events lists
      queryClient.invalidateQueries({ queryKey: queryKeys.events.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.corporate.events })
    },
  })
}
