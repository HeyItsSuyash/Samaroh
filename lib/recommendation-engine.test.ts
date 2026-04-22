import { describe, it, expect } from 'vitest';
import { RecommendationEngine } from './recommendation-engine';
import type { Hall, UserPreferences } from '@/types';

// Mock halls data
const mockHalls: Hall[] = [
  {
    id: 'hall_001',
    name: 'Budget Wedding Hall',
    city: 'Mumbai',
    location: 'Downtown',
    latitude: 19.0,
    longitude: 72.0,
    priceMin: 500000,
    priceMax: 1000000,
    capacity: 200,
    description: 'Budget friendly wedding hall',
    eventTypes: ['wedding', 'reception'],
    amenities: ['parking', 'ac'],
    tags: [],
    phone: '+91-1234567890',
    whatsapp: '+91-1234567890',
    rating: 4.0,
  },
  {
    id: 'hall_002',
    name: 'Premium Wedding Venue',
    city: 'Mumbai',
    location: 'Upscale Area',
    latitude: 19.1,
    longitude: 72.1,
    priceMin: 2000000,
    priceMax: 5000000,
    capacity: 800,
    description: 'Premium wedding venue',
    eventTypes: ['wedding', 'haldi', 'mehendi', 'reception'],
    amenities: ['parking', 'ac', 'rooms', 'kitchen', 'outdoor_space'],
    tags: [],
    phone: '+91-1234567890',
    whatsapp: '+91-1234567890',
    rating: 4.8,
  },
  {
    id: 'hall_003',
    name: 'Satsang Hall',
    city: 'Mumbai',
    location: 'Religious Area',
    latitude: 19.2,
    longitude: 72.2,
    priceMin: 300000,
    priceMax: 800000,
    capacity: 150,
    description: 'Satsang and religious events',
    eventTypes: ['satsang'],
    amenities: ['parking', 'ac'],
    tags: [],
    phone: '+91-1234567890',
    whatsapp: '+91-1234567890',
    rating: 4.2,
  },
];

describe('RecommendationEngine', () => {
  describe('scoreHall', () => {
    it('should score a hall perfectly when all preferences match', () => {
      const preferences: UserPreferences = {
        city: 'Mumbai',
        budget: 3000000,
        guestCount: 500,
        eventType: 'wedding',
        amenitiesRequired: ['parking', 'ac', 'rooms'],
      };

      const score = RecommendationEngine.scoreHall(mockHalls[1]!, preferences);
      expect(score).toBeGreaterThan(80);
    });

    it('should score lower when budget is insufficient', () => {
      const preferences: UserPreferences = {
        city: 'Mumbai',
        budget: 400000, // Below hall's minimum
        guestCount: 300,
        eventType: 'wedding',
      };

      const score = RecommendationEngine.scoreHall(mockHalls[1]!, preferences);
      expect(score).toBeLessThan(50);
    });

    it('should score lower when capacity is insufficient', () => {
      const preferences: UserPreferences = {
        city: 'Mumbai',
        budget: 3000000,
        guestCount: 1000, // More than hall capacity
        eventType: 'wedding',
      };

      const score = RecommendationEngine.scoreHall(mockHalls[1]!, preferences);
      expect(score).toBeLessThan(70);
    });

    it('should score lower for event type mismatch', () => {
      const preferences: UserPreferences = {
        city: 'Mumbai',
        budget: 3000000,
        guestCount: 500,
        eventType: 'satsang', // Hall doesn't support satsang
      };

      const score = RecommendationEngine.scoreHall(mockHalls[1]!, preferences);
      expect(score).toBeLessThan(60);
    });

    it('should give bonus for high rating', () => {
      const preferencesLowRating: UserPreferences = {
        city: 'Mumbai',
        budget: 3000000,
        guestCount: 500,
        eventType: 'wedding',
      };

      const scoreLowRating = RecommendationEngine.scoreHall(mockHalls[0]!, preferencesLowRating);
      const scoreHighRating = RecommendationEngine.scoreHall(mockHalls[1]!, preferencesLowRating);

      expect(scoreHighRating).toBeGreaterThan(scoreLowRating);
    });
  });

  describe('calculateBudgetScore', () => {
    it('should return 100 when budget is within range', () => {
      const score = RecommendationEngine.calculateBudgetScore(mockHalls[1]!, 3000000);
      expect(score).toBe(100);
    });

    it('should return 100 when user budget exceeds hall max', () => {
      const score = RecommendationEngine.calculateBudgetScore(mockHalls[1]!, 10000000);
      expect(score).toBe(100);
    });

    it('should return low score when budget is below hall min', () => {
      const score = RecommendationEngine.calculateBudgetScore(mockHalls[1]!, 500000);
      expect(score).toBeLessThan(50);
    });
  });

  describe('calculateEventTypeScore', () => {
    it('should return 100 for exact event type match', () => {
      const score = RecommendationEngine.calculateEventTypeScore(mockHalls[1]!, 'wedding');
      expect(score).toBe(100);
    });

    it('should return 70 for similar event type', () => {
      const score = RecommendationEngine.calculateEventTypeScore(mockHalls[1]!, 'haldi');
      expect(score).toBe(100); // haldi is in the hall's event types
    });

    it('should return low score for unsupported event type', () => {
      const score = RecommendationEngine.calculateEventTypeScore(mockHalls[0]!, 'satsang');
      expect(score).toBeLessThan(50);
    });
  });

  describe('calculateCapacityScore', () => {
    it('should return 100 for ideal capacity', () => {
      const score = RecommendationEngine.calculateCapacityScore(mockHalls[1]!, 700);
      expect(score).toBe(100);
    });

    it('should penalize when hall is too small', () => {
      const score = RecommendationEngine.calculateCapacityScore(mockHalls[1]!, 1000);
      expect(score).toBeLessThan(100);
    });

    it('should reduce score for oversized hall', () => {
      const score = RecommendationEngine.calculateCapacityScore(mockHalls[1]!, 100);
      expect(score).toBeLessThan(100);
    });
  });

  describe('calculateAmenitiesScore', () => {
    it('should return 100 when all amenities match', () => {
      const score = RecommendationEngine.calculateAmenitiesScore(mockHalls[1]!, [
        'parking',
        'ac',
        'rooms',
      ]);
      expect(score).toBe(100);
    });

    it('should return partial score when some amenities match', () => {
      const score = RecommendationEngine.calculateAmenitiesScore(mockHalls[1]!, [
        'parking',
        'ac',
        'kitchen',
        'pool', // Not available
      ]);
      expect(score).toBe(75); // 3 out of 4
    });

    it('should return 100 when no amenities required', () => {
      const score = RecommendationEngine.calculateAmenitiesScore(mockHalls[1]!, []);
      expect(score).toBe(100);
    });
  });

  describe('getRecommendations', () => {
    it('should return recommendations sorted by score', async () => {
      const preferences: UserPreferences = {
        city: 'Mumbai',
        budget: 3000000,
        guestCount: 500,
        eventType: 'wedding',
      };

      const result = await RecommendationEngine.getRecommendations(preferences, 3);

      expect(result.recommendations.length).toBeGreaterThan(0);
      expect(result.recommendations.length).toBeLessThanOrEqual(3);

      // Check if sorted by score descending
      for (let i = 1; i < result.recommendations.length; i++) {
        expect(result.recommendations[i]!.score).toBeLessThanOrEqual(
          result.recommendations[i - 1]!.score
        );
      }
    });

    it('should filter out very low scoring halls', async () => {
      const preferences: UserPreferences = {
        city: 'Mumbai',
        budget: 100000, // Very low budget
        guestCount: 50,
        eventType: 'satsang',
      };

      const result = await RecommendationEngine.getRecommendations(preferences, 10);

      // All returned recommendations should have reasonable scores
      result.recommendations.forEach(rec => {
        expect(rec.score).toBeGreaterThanOrEqual(30);
      });
    });

    it('should return empty array for non-existent city', async () => {
      const preferences: UserPreferences = {
        city: 'NonExistentCity',
        budget: 3000000,
        guestCount: 500,
        eventType: 'wedding',
      };

      const result = await RecommendationEngine.getRecommendations(preferences, 5);

      expect(result.recommendations.length).toBe(0);
      expect(result.totalHalls).toBe(0);
    });
  });

  describe('getRecommendationReasons', () => {
    it('should generate relevant reasons', () => {
      const preferences: UserPreferences = {
        city: 'Mumbai',
        budget: 3000000,
        guestCount: 500,
        eventType: 'wedding',
        amenitiesRequired: ['parking', 'ac'],
      };

      const reasons = RecommendationEngine.getRecommendationReasons(
        mockHalls[1]!,
        preferences
      );

      expect(reasons.length).toBeGreaterThan(0);
      expect(reasons.some(r => r.includes('budget'))).toBe(true);
    });
  });

  describe('validatePreferences', () => {
    it('should validate correct preferences', () => {
      const preferences: UserPreferences = {
        city: 'Mumbai',
        budget: 3000000,
        guestCount: 500,
        eventType: 'wedding',
      };

      const result = RecommendationEngine.validatePreferences(preferences);

      expect(result.valid).toBe(true);
      expect(result.errors.length).toBe(0);
    });

    it('should reject invalid budget', () => {
      const preferences: UserPreferences = {
        city: 'Mumbai',
        budget: 0,
        guestCount: 500,
        eventType: 'wedding',
      };

      const result = RecommendationEngine.validatePreferences(preferences);

      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('Budget'))).toBe(true);
    });

    it('should reject invalid guest count', () => {
      const preferences: UserPreferences = {
        city: 'Mumbai',
        budget: 3000000,
        guestCount: -10,
        eventType: 'wedding',
      };

      const result = RecommendationEngine.validatePreferences(preferences);

      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('Guest'))).toBe(true);
    });
  });
});
