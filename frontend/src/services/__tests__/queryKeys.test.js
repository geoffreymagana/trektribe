import { describe, it, expect } from 'vitest'
import { queryKeys } from '../queryKeys'

describe('Query Keys', () => {
  it('should generate correct auth query keys', () => {
    expect(queryKeys.auth.me).toEqual(['auth', 'me'])
  })

  it('should generate correct event query keys', () => {
    expect(queryKeys.events.all).toEqual(['events'])
    expect(queryKeys.events.detail('123')).toEqual(['events', 'detail', '123'])
    
    const filters = { eventType: 'hike', difficulty: 'easy' }
    expect(queryKeys.events.list(filters)).toEqual(['events', 'list', filters])
  })

  it('should generate correct user query keys', () => {
    expect(queryKeys.users.profile).toEqual(['users', 'profile'])
    expect(queryKeys.users.savedEvents).toEqual(['users', 'saved-events'])
    expect(queryKeys.users.recommendations).toEqual(['users', 'recommendations'])
  })

  it('should generate correct organization query keys', () => {
    expect(queryKeys.organizations.all).toEqual(['organizations'])
    expect(queryKeys.organizations.detail('org-123')).toEqual([
      'organizations',
      'detail',
      'org-123',
    ])
    expect(queryKeys.organizations.events('org-123', 'upcoming')).toEqual([
      'organizations',
      'org-123',
      'events',
      'upcoming',
    ])
  })

  it('should generate correct booking query keys', () => {
    expect(queryKeys.bookings.all).toEqual(['bookings'])
    expect(queryKeys.bookings.list).toEqual(['bookings', 'list'])
    expect(queryKeys.bookings.detail('booking-123')).toEqual([
      'bookings',
      'detail',
      'booking-123',
    ])
  })

  it('should generate correct review query keys', () => {
    expect(queryKeys.reviews.eventReviews('event-123', 1)).toEqual([
      'reviews',
      'event',
      'event-123',
      1,
    ])
    expect(queryKeys.reviews.userReviews('user-123')).toEqual([
      'reviews',
      'user',
      'user-123',
    ])
  })
})
