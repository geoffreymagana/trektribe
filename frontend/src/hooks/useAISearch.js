import { useMutation } from '@tanstack/react-query'
import { aiSearchService } from '../services'

/**
 * Custom hooks for AI search
 */

/**
 * Hook to perform AI-powered natural language search
 * Uses mutation instead of query because search is an action
 */
export const useAISearch = () => {
  return useMutation({
    mutationFn: (query) => aiSearchService.search(query),
  })
}
