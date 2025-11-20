/**
 * AI Search Service
 * Parses natural language queries into structured event filters
 */

/**
 * Extract event type from natural language query
 * @param {string} query - Natural language query
 * @returns {string|null} Event type or null
 */
export const extractEventType = (query) => {
  const lowerQuery = query.toLowerCase();
  
  // Event type keywords mapping
  const eventTypeKeywords = {
    'hike': ['hike', 'hiking', 'trek', 'trekking', 'walk', 'walking'],
    'marathon': ['marathon', 'run', 'running', 'race', 'jog', 'jogging'],
    'bike-ride': ['bike', 'biking', 'cycle', 'cycling', 'bicycle', 'bike-ride', 'bike ride'],
    'mountain-climb': ['climb', 'climbing', 'mountain', 'mountaineering', 'summit', 'ascent']
  };

  // Check for each event type
  for (const [eventType, keywords] of Object.entries(eventTypeKeywords)) {
    for (const keyword of keywords) {
      if (lowerQuery.includes(keyword)) {
        return eventType;
      }
    }
  }

  return null;
};

/**
 * Extract theme from natural language query
 * @param {string} query - Natural language query
 * @returns {string|null} Theme or null
 */
export const extractTheme = (query) => {
  const lowerQuery = query.toLowerCase();
  
  // Theme keywords mapping
  const themeKeywords = {
    'GBV': ['gbv', 'gender-based violence', 'gender violence', 'women safety', 'women empowerment'],
    'environmental': ['environmental', 'environment', 'nature', 'conservation', 'eco', 'green', 'sustainability', 'climate'],
    'charity': ['charity', 'charitable', 'fundraiser', 'fundraising', 'donation', 'donate'],
    'community': ['community', 'social', 'neighborhood', 'local', 'volunteer', 'volunteering']
  };

  // Check for each theme
  for (const [theme, keywords] of Object.entries(themeKeywords)) {
    for (const keyword of keywords) {
      if (lowerQuery.includes(keyword)) {
        return theme;
      }
    }
  }

  return null;
};

/**
 * Extract amenities (snacks availability) from natural language query
 * @param {string} query - Natural language query
 * @returns {boolean|null} Snacks availability or null
 */
export const extractAmenities = (query) => {
  const lowerQuery = query.toLowerCase();
  
  // Amenity keywords for snacks
  const snackKeywords = [
    'snack', 'snacks', 'food', 'refreshment', 'refreshments',
    'meal', 'meals', 'eat', 'eating', 'drink', 'drinks',
    'beverage', 'beverages', 'catering'
  ];

  // Check if query mentions snacks/food
  for (const keyword of snackKeywords) {
    if (lowerQuery.includes(keyword)) {
      return true;
    }
  }

  return null;
};

/**
 * Extract difficulty level from natural language query
 * @param {string} query - Natural language query
 * @returns {string|null} Difficulty level or null
 */
export const extractDifficulty = (query) => {
  const lowerQuery = query.toLowerCase();
  
  // Difficulty keywords mapping
  const difficultyKeywords = {
    'easy': ['easy', 'simple', 'beginner', 'light', 'casual', 'relaxed', 'gentle', 'short'],
    'moderate': ['moderate', 'medium', 'intermediate', 'average', 'normal'],
    'hard': ['hard', 'difficult', 'challenging', 'tough', 'strenuous', 'demanding', 'intense'],
    'extreme': ['extreme', 'expert', 'advanced', 'hardcore', 'brutal', 'grueling']
  };

  // Check for each difficulty level
  for (const [difficulty, keywords] of Object.entries(difficultyKeywords)) {
    for (const keyword of keywords) {
      if (lowerQuery.includes(keyword)) {
        return difficulty;
      }
    }
  }

  return null;
};

/**
 * Extract distance preference from natural language query
 * @param {string} query - Natural language query
 * @returns {Object|null} Distance filter object or null
 */
export const extractDistance = (query) => {
  const lowerQuery = query.toLowerCase();
  
  // Check for specific distance mentions (e.g., "5km", "10 miles")
  const distancePattern = /(\d+)\s*(km|kilometer|kilometers|mile|miles)/i;
  const match = query.match(distancePattern);
  
  if (match) {
    const value = parseInt(match[1]);
    const unit = match[2].toLowerCase();
    
    // Convert to kilometers if in miles
    const distanceInKm = unit.startsWith('mile') ? value * 1.60934 : value;
    
    return { maxDistance: distanceInKm };
  }
  
  // Check for relative distance terms
  if (lowerQuery.includes('short') || lowerQuery.includes('quick') || lowerQuery.includes('brief')) {
    return { maxDistance: 5 }; // Short = up to 5km
  }
  
  if (lowerQuery.includes('long') || lowerQuery.includes('extended')) {
    return { minDistance: 20 }; // Long = 20km+
  }
  
  return null;
};

/**
 * Build filter object from parsed data
 * @param {Object} parsedData - Parsed query components
 * @returns {Object} MongoDB filter object
 */
export const buildFilterObject = (parsedData) => {
  const filters = {};

  // Add event type filter
  if (parsedData.eventType) {
    filters.eventType = parsedData.eventType;
  }

  // Add theme filter
  if (parsedData.theme) {
    filters.theme = parsedData.theme;
  }

  // Add difficulty filter
  if (parsedData.difficulty) {
    filters.difficulty = parsedData.difficulty;
  }

  // Add snacks availability filter
  if (parsedData.snacksAvailable !== null && parsedData.snacksAvailable !== undefined) {
    filters.snacksAvailable = parsedData.snacksAvailable;
  }

  // Add distance filters (these would be used differently in the query)
  if (parsedData.maxDistance) {
    filters.maxDistance = parsedData.maxDistance;
  }
  if (parsedData.minDistance) {
    filters.minDistance = parsedData.minDistance;
  }

  return filters;
};

/**
 * Parse natural language query into structured filters
 * @param {string} query - Natural language query
 * @returns {Object} Parsed filter object
 */
export const parseQuery = (query) => {
  if (!query || typeof query !== 'string') {
    return {};
  }

  // Extract all components
  const parsedData = {
    eventType: extractEventType(query),
    theme: extractTheme(query),
    difficulty: extractDifficulty(query),
    snacksAvailable: extractAmenities(query),
    ...extractDistance(query)
  };

  // Build and return filter object
  return buildFilterObject(parsedData);
};
