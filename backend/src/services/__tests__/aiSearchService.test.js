import {
  parseQuery,
  extractEventType,
  extractTheme,
  extractAmenities,
  extractDifficulty,
  buildFilterObject
} from '../aiSearchService.js';

describe('AI Search Service', () => {
  describe('extractEventType', () => {
    test('should extract hike from query', () => {
      expect(extractEventType('short hike with snacks')).toBe('hike');
      expect(extractEventType('looking for a hiking trail')).toBe('hike');
      expect(extractEventType('want to go trekking')).toBe('hike');
    });

    test('should extract marathon from query', () => {
      expect(extractEventType('marathon for GBV cause')).toBe('marathon');
      expect(extractEventType('running event tomorrow')).toBe('marathon');
      expect(extractEventType('5k race with friends')).toBe('marathon');
    });

    test('should extract bike-ride from query', () => {
      expect(extractEventType('easy bike ride with food')).toBe('bike-ride');
      expect(extractEventType('cycling event this weekend')).toBe('bike-ride');
      expect(extractEventType('bicycle tour')).toBe('bike-ride');
    });

    test('should extract mountain-climb from query', () => {
      expect(extractEventType('mountain climbing expedition')).toBe('mountain-climb');
      expect(extractEventType('summit attempt next month')).toBe('mountain-climb');
      expect(extractEventType('challenging climb')).toBe('mountain-climb');
    });

    test('should return null for no event type', () => {
      expect(extractEventType('looking for something fun')).toBeNull();
    });
  });

  describe('extractTheme', () => {
    test('should extract GBV theme', () => {
      expect(extractTheme('marathon for GBV cause')).toBe('GBV');
      expect(extractTheme('gender-based violence awareness')).toBe('GBV');
      expect(extractTheme('women empowerment event')).toBe('GBV');
    });

    test('should extract environmental theme', () => {
      expect(extractTheme('environmental cleanup hike')).toBe('environmental');
      expect(extractTheme('nature conservation event')).toBe('environmental');
      expect(extractTheme('eco-friendly bike ride')).toBe('environmental');
    });

    test('should extract charity theme', () => {
      expect(extractTheme('charity marathon')).toBe('charity');
      expect(extractTheme('fundraising event')).toBe('charity');
      expect(extractTheme('donation drive')).toBe('charity');
    });

    test('should extract community theme', () => {
      expect(extractTheme('community hike')).toBe('community');
      expect(extractTheme('local volunteer event')).toBe('community');
      expect(extractTheme('neighborhood gathering')).toBe('community');
    });

    test('should return null for no theme', () => {
      expect(extractTheme('just a regular hike')).toBeNull();
    });
  });

  describe('extractAmenities', () => {
    test('should detect snacks availability', () => {
      expect(extractAmenities('short hike with snacks')).toBe(true);
      expect(extractAmenities('easy bike ride with food')).toBe(true);
      expect(extractAmenities('marathon with refreshments')).toBe(true);
      expect(extractAmenities('event with meals provided')).toBe(true);
      expect(extractAmenities('drinks available')).toBe(true);
    });

    test('should return null when no amenities mentioned', () => {
      expect(extractAmenities('just a hike')).toBeNull();
      expect(extractAmenities('marathon event')).toBeNull();
    });
  });

  describe('extractDifficulty', () => {
    test('should extract easy difficulty', () => {
      expect(extractDifficulty('easy bike ride with food')).toBe('easy');
      expect(extractDifficulty('short hike for beginners')).toBe('easy');
      expect(extractDifficulty('casual walk')).toBe('easy');
    });

    test('should extract moderate difficulty', () => {
      expect(extractDifficulty('moderate hike')).toBe('moderate');
      expect(extractDifficulty('medium difficulty trail')).toBe('moderate');
    });

    test('should extract hard difficulty', () => {
      expect(extractDifficulty('challenging climb')).toBe('hard');
      expect(extractDifficulty('difficult marathon')).toBe('hard');
      expect(extractDifficulty('tough trail')).toBe('hard');
    });

    test('should extract extreme difficulty', () => {
      expect(extractDifficulty('extreme mountain climb')).toBe('extreme');
      expect(extractDifficulty('expert level hike')).toBe('extreme');
    });

    test('should return null for no difficulty', () => {
      expect(extractDifficulty('just a hike')).toBeNull();
    });
  });

  describe('buildFilterObject', () => {
    test('should build filter object from parsed data', () => {
      const parsedData = {
        eventType: 'hike',
        theme: 'environmental',
        difficulty: 'easy',
        snacksAvailable: true
      };

      const filters = buildFilterObject(parsedData);

      expect(filters).toEqual({
        eventType: 'hike',
        theme: 'environmental',
        difficulty: 'easy',
        snacksAvailable: true
      });
    });

    test('should only include defined values', () => {
      const parsedData = {
        eventType: 'marathon',
        theme: null,
        difficulty: null,
        snacksAvailable: null
      };

      const filters = buildFilterObject(parsedData);

      expect(filters).toEqual({
        eventType: 'marathon'
      });
    });

    test('should handle distance filters', () => {
      const parsedData = {
        eventType: 'hike',
        maxDistance: 10
      };

      const filters = buildFilterObject(parsedData);

      expect(filters).toEqual({
        eventType: 'hike',
        maxDistance: 10
      });
    });
  });

  describe('parseQuery - Integration Tests', () => {
    test('should parse "short hike with snacks"', () => {
      const result = parseQuery('short hike with snacks');
      
      expect(result.eventType).toBe('hike');
      expect(result.snacksAvailable).toBe(true);
      expect(result.difficulty).toBe('easy'); // "short" maps to easy
    });

    test('should parse "marathon for GBV cause"', () => {
      const result = parseQuery('marathon for GBV cause');
      
      expect(result.eventType).toBe('marathon');
      expect(result.theme).toBe('GBV');
    });

    test('should parse "easy bike ride with food"', () => {
      const result = parseQuery('easy bike ride with food');
      
      expect(result.eventType).toBe('bike-ride');
      expect(result.difficulty).toBe('easy');
      expect(result.snacksAvailable).toBe(true);
    });

    test('should parse "challenging environmental hike"', () => {
      const result = parseQuery('challenging environmental hike');
      
      expect(result.eventType).toBe('hike');
      expect(result.difficulty).toBe('hard'); // "challenging" maps to hard
      expect(result.theme).toBe('environmental');
    });

    test('should parse "community bike ride with refreshments"', () => {
      const result = parseQuery('community bike ride with refreshments');
      
      expect(result.eventType).toBe('bike-ride');
      expect(result.theme).toBe('community');
      expect(result.snacksAvailable).toBe(true);
    });

    test('should handle ambiguous queries gracefully', () => {
      const result = parseQuery('looking for something fun');
      
      // Should return empty object or minimal filters
      expect(result).toEqual({});
    });

    test('should handle empty query', () => {
      expect(parseQuery('')).toEqual({});
      expect(parseQuery(null)).toEqual({});
      expect(parseQuery(undefined)).toEqual({});
    });

    test('should handle complex multi-filter query', () => {
      const result = parseQuery('easy charity marathon with snacks and drinks');
      
      expect(result.eventType).toBe('marathon');
      expect(result.difficulty).toBe('easy');
      expect(result.theme).toBe('charity');
      expect(result.snacksAvailable).toBe(true);
    });

    test('should parse distance mentions', () => {
      const result = parseQuery('5km hike with snacks');
      
      expect(result.eventType).toBe('hike');
      expect(result.snacksAvailable).toBe(true);
      expect(result.maxDistance).toBe(5);
    });

    test('should handle case insensitivity', () => {
      const result = parseQuery('EASY HIKE WITH SNACKS');
      
      expect(result.eventType).toBe('hike');
      expect(result.difficulty).toBe('easy');
      expect(result.snacksAvailable).toBe(true);
    });
  });
});
