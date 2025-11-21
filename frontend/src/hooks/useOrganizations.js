import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { organizationService } from '../services'
import { queryKeys } from '../services/queryKeys'

/**
 * Custom hooks for organization-related queries and mutations
 */

/**
 * Hook to fetch list of organizations
 */
export const useOrganizations = (filters = {}) => {
  return useQuery({
    queryKey: queryKeys.organizations.list(filters),
    queryFn: () => organizationService.getOrganizations(filters),
    select: (data) => data.data,
  })
}

/**
 * Hook to fetch single organization by ID
 */
export const useOrganization = (organizationId) => {
  return useQuery({
    queryKey: queryKeys.organizations.detail(organizationId),
    queryFn: () => organizationService.getOrganizationById(organizationId),
    select: (data) => data.data,
    enabled: !!organizationId,
  })
}

/**
 * Hook to create a new organization
 */
export const useCreateOrganization = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (organizationData) =>
      organizationService.createOrganization(organizationData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.organizations.all })
    },
  })
}

/**
 * Hook to update an organization
 */
export const useUpdateOrganization = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ organizationId, updates }) =>
      organizationService.updateOrganization(organizationId, updates),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.organizations.detail(variables.organizationId),
      })
      queryClient.invalidateQueries({ queryKey: queryKeys.organizations.all })
    },
  })
}

/**
 * Hook to delete an organization
 */
export const useDeleteOrganization = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (organizationId) =>
      organizationService.deleteOrganization(organizationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.organizations.all })
    },
  })
}

/**
 * Hook to add member to organization
 */
export const useAddMember = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ organizationId, userId }) =>
      organizationService.addMember(organizationId, userId),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.organizations.detail(variables.organizationId),
      })
      queryClient.invalidateQueries({
        queryKey: queryKeys.organizations.members(variables.organizationId),
      })
    },
  })
}

/**
 * Hook to remove member from organization
 */
export const useRemoveMember = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ organizationId, userId }) =>
      organizationService.removeMember(organizationId, userId),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.organizations.detail(variables.organizationId),
      })
      queryClient.invalidateQueries({
        queryKey: queryKeys.organizations.members(variables.organizationId),
      })
    },
  })
}

/**
 * Hook to follow an organization with optimistic update
 */
export const useFollowOrganization = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (organizationId) =>
      organizationService.followOrganization(organizationId),
    onMutate: async (organizationId) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.organizations.detail(organizationId),
      })

      const previousOrg = queryClient.getQueryData(
        queryKeys.organizations.detail(organizationId)
      )

      queryClient.setQueryData(
        queryKeys.organizations.detail(organizationId),
        (old) => {
          if (!old) return old
          return {
            ...old,
            data: {
              ...old.data,
              followerCount: (old.data.followerCount || 0) + 1,
            },
          }
        }
      )

      return { previousOrg }
    },
    onError: (err, organizationId, context) => {
      queryClient.setQueryData(
        queryKeys.organizations.detail(organizationId),
        context.previousOrg
      )
    },
    onSettled: (data, error, organizationId) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.organizations.detail(organizationId),
      })
    },
  })
}

/**
 * Hook to unfollow an organization with optimistic update
 */
export const useUnfollowOrganization = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (organizationId) =>
      organizationService.unfollowOrganization(organizationId),
    onMutate: async (organizationId) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.organizations.detail(organizationId),
      })

      const previousOrg = queryClient.getQueryData(
        queryKeys.organizations.detail(organizationId)
      )

      queryClient.setQueryData(
        queryKeys.organizations.detail(organizationId),
        (old) => {
          if (!old) return old
          return {
            ...old,
            data: {
              ...old.data,
              followerCount: Math.max((old.data.followerCount || 0) - 1, 0),
            },
          }
        }
      )

      return { previousOrg }
    },
    onError: (err, organizationId, context) => {
      queryClient.setQueryData(
        queryKeys.organizations.detail(organizationId),
        context.previousOrg
      )
    },
    onSettled: (data, error, organizationId) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.organizations.detail(organizationId),
      })
    },
  })
}

/**
 * Hook to fetch organization's events
 */
export const useOrganizationEvents = (organizationId, type = 'upcoming') => {
  return useQuery({
    queryKey: queryKeys.organizations.events(organizationId, type),
    queryFn: () =>
      organizationService.getOrganizationEvents(organizationId, type),
    select: (data) => data.data,
    enabled: !!organizationId,
  })
}
