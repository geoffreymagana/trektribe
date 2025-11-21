import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { userService } from '../services'
import { queryKeys } from '../services/queryKeys'

/**
 * Custom hooks for user-related queries and mutations
 */

/**
 * Hook to fetch user profile
 */
export const useUserProfile = () => {
  return useQuery({
    queryKey: queryKeys.users.profile,
    queryFn: () => userService.getProfile(),
    select: (data) => data.data,
  })
}

/**
 * Hook to update user profile
 */
export const useUpdateProfile = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (profileData) => userService.updateProfile(profileData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.profile })
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me })
    },
  })
}

/**
 * Hook to update user preferences
 */
export const useUpdatePreferences = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (preferences) => userService.updatePreferences(preferences),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.preferences })
      queryClient.invalidateQueries({ queryKey: queryKeys.users.profile })
      queryClient.invalidateQueries({
        queryKey: queryKeys.users.recommendations,
      })
    },
  })
}

/**
 * Hook to save an event with optimistic update
 */
export const useSaveEvent = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (eventId) => userService.saveEvent(eventId),
    // Optimistic update: immediately update UI before server responds
    onMutate: async (eventId) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.users.savedEvents })

      // Snapshot previous value
      const previousSavedEvents = queryClient.getQueryData(
        queryKeys.users.savedEvents
      )

      // Optimistically update to new value
      queryClient.setQueryData(queryKeys.users.savedEvents, (old) => {
        if (!old) return { data: { savedEvents: [eventId] } }
        return {
          ...old,
          data: {
            ...old.data,
            savedEvents: [...(old.data.savedEvents || []), eventId],
          },
        }
      })

      // Return context with snapshot
      return { previousSavedEvents }
    },
    // On error, rollback to previous value
    onError: (err, eventId, context) => {
      queryClient.setQueryData(
        queryKeys.users.savedEvents,
        context.previousSavedEvents
      )
    },
    // Always refetch after error or success
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.savedEvents })
      queryClient.invalidateQueries({ queryKey: queryKeys.users.profile })
    },
  })
}

/**
 * Hook to unsave an event with optimistic update
 */
export const useUnsaveEvent = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (eventId) => userService.unsaveEvent(eventId),
    // Optimistic update: immediately update UI before server responds
    onMutate: async (eventId) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.users.savedEvents })

      // Snapshot previous value
      const previousSavedEvents = queryClient.getQueryData(
        queryKeys.users.savedEvents
      )

      // Optimistically update to new value
      queryClient.setQueryData(queryKeys.users.savedEvents, (old) => {
        if (!old) return old
        return {
          ...old,
          data: {
            ...old.data,
            savedEvents: (old.data.savedEvents || []).filter(
              (id) => id !== eventId
            ),
          },
        }
      })

      // Return context with snapshot
      return { previousSavedEvents }
    },
    // On error, rollback to previous value
    onError: (err, eventId, context) => {
      queryClient.setQueryData(
        queryKeys.users.savedEvents,
        context.previousSavedEvents
      )
    },
    // Always refetch after error or success
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.savedEvents })
      queryClient.invalidateQueries({ queryKey: queryKeys.users.profile })
    },
  })
}

/**
 * Hook to mark event attendance
 */
export const useAttendEvent = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (eventId) => userService.attendEvent(eventId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.users.attendingEvents,
      })
      queryClient.invalidateQueries({ queryKey: queryKeys.users.profile })
    },
  })
}

/**
 * Hook to get recommended events
 */
export const useRecommendations = () => {
  return useQuery({
    queryKey: queryKeys.users.recommendations,
    queryFn: () => userService.getRecommendations(),
    select: (data) => data.data,
  })
}
