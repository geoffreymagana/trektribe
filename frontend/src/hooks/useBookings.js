import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { bookingService } from '../services'
import { queryKeys } from '../services/queryKeys'

/**
 * Custom hooks for booking-related queries and mutations
 */

/**
 * Hook to fetch user's bookings
 */
export const useUserBookings = () => {
  return useQuery({
    queryKey: queryKeys.bookings.list,
    queryFn: () => bookingService.getUserBookings(),
    select: (data) => data.data,
  })
}

/**
 * Hook to fetch single booking by ID
 */
export const useBooking = (bookingId) => {
  return useQuery({
    queryKey: queryKeys.bookings.detail(bookingId),
    queryFn: () => bookingService.getBookingById(bookingId),
    select: (data) => data.data,
    enabled: !!bookingId,
  })
}

/**
 * Hook to fetch event bookings (organizer only)
 */
export const useEventBookings = (eventId) => {
  return useQuery({
    queryKey: queryKeys.bookings.eventBookings(eventId),
    queryFn: () => bookingService.getEventBookings(eventId),
    select: (data) => data.data,
    enabled: !!eventId,
  })
}

/**
 * Hook to create a new booking
 */
export const useCreateBooking = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (bookingData) => bookingService.createBooking(bookingData),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all })
      // Invalidate event to update participant count
      queryClient.invalidateQueries({
        queryKey: queryKeys.events.detail(variables.eventId),
      })
    },
  })
}

/**
 * Hook to update payment status
 */
export const useUpdatePaymentStatus = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ bookingId, paymentData }) =>
      bookingService.updatePaymentStatus(bookingId, paymentData),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.bookings.detail(variables.bookingId),
      })
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.list })
    },
  })
}

/**
 * Hook to cancel a booking
 */
export const useCancelBooking = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (bookingId) => bookingService.cancelBooking(bookingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.events.all })
    },
  })
}
