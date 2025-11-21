import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { reviewService } from '../services'
import { queryKeys } from '../services/queryKeys'

/**
 * Custom hooks for review-related queries and mutations
 */

/**
 * Hook to fetch event reviews
 */
export const useEventReviews = (eventId, page = 1, limit = 10) => {
  return useQuery({
    queryKey: queryKeys.reviews.eventReviews(eventId, page),
    queryFn: () => reviewService.getEventReviews(eventId, page, limit),
    select: (data) => data.data,
    enabled: !!eventId,
    keepPreviousData: true, // Keep previous page data while loading next page
  })
}

/**
 * Hook to fetch user reviews
 */
export const useUserReviews = (userId) => {
  return useQuery({
    queryKey: queryKeys.reviews.userReviews(userId),
    queryFn: () => reviewService.getUserReviews(userId),
    select: (data) => data.data,
    enabled: !!userId,
  })
}

/**
 * Hook to create a new review
 */
export const useCreateReview = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (reviewData) => reviewService.createReview(reviewData),
    onSuccess: (data, variables) => {
      // Invalidate event reviews to show new review
      queryClient.invalidateQueries({
        queryKey: queryKeys.reviews.eventReviews(variables.eventId),
      })
      // Invalidate event to update average rating
      queryClient.invalidateQueries({
        queryKey: queryKeys.events.detail(variables.eventId),
      })
    },
  })
}

/**
 * Hook to update a review
 */
export const useUpdateReview = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ reviewId, updates }) =>
      reviewService.updateReview(reviewId, updates),
    onSuccess: (data) => {
      // Invalidate event reviews
      if (data.data?.event) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.reviews.eventReviews(data.data.event),
        })
        queryClient.invalidateQueries({
          queryKey: queryKeys.events.detail(data.data.event),
        })
      }
    },
  })
}

/**
 * Hook to delete a review
 */
export const useDeleteReview = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (reviewId) => reviewService.deleteReview(reviewId),
    onSuccess: () => {
      // Invalidate all reviews to refetch
      queryClient.invalidateQueries({ queryKey: queryKeys.reviews.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.events.all })
    },
  })
}
