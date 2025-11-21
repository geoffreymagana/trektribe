import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminService } from '../services'
import { queryKeys } from '../services/queryKeys'

/**
 * Custom hooks for admin-related queries and mutations
 */

/**
 * Hook to fetch all users (admin only)
 */
export const useAdminUsers = (filters = {}) => {
  return useQuery({
    queryKey: queryKeys.admin.users(filters),
    queryFn: () => adminService.getUsers(filters),
    select: (data) => data.data,
  })
}

/**
 * Hook to suspend a user
 */
export const useSuspendUser = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ userId, reason }) => adminService.suspendUser(userId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.users() })
    },
  })
}

/**
 * Hook to fetch all events (admin view)
 */
export const useAdminEvents = (filters = {}) => {
  return useQuery({
    queryKey: queryKeys.admin.events(filters),
    queryFn: () => adminService.getEvents(filters),
    select: (data) => data.data,
  })
}

/**
 * Hook to approve an event
 */
export const useApproveEvent = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (eventId) => adminService.approveEvent(eventId),
    onSuccess: (data, eventId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.events() })
      queryClient.invalidateQueries({
        queryKey: queryKeys.events.detail(eventId),
      })
      queryClient.invalidateQueries({ queryKey: queryKeys.events.all })
    },
  })
}

/**
 * Hook to remove an event
 */
export const useRemoveEvent = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ eventId, reason }) =>
      adminService.removeEvent(eventId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.events() })
      queryClient.invalidateQueries({ queryKey: queryKeys.events.all })
    },
  })
}

/**
 * Hook to fetch platform analytics
 */
export const useAdminAnalytics = () => {
  return useQuery({
    queryKey: queryKeys.admin.analytics,
    queryFn: () => adminService.getAnalytics(),
    select: (data) => data.data,
  })
}
