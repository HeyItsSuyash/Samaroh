import type { Hall, UserPreferences, RecommendationResult, RecommendationResponse } from '@/types';
import { DataService } from './data-service';

/**
 * Recommendation Engine
 * Analyzes user preferences and scores halls based on multiple criteria
 */
export const RecommendationEngine = {
  /**
   * Generate recommendations based on user preferences
   */
  async getRecommendations(
    preferences: UserPreferences,
    topN: number = 5
  ): Promise<RecommendationResponse> {
    // Get all halls in the selected city
    const hallsInCity = await DataService.getHallsByCity(preferences.city);

    if (hallsInCity.length === 0) {
      return {
        recommendations: [],
        totalHalls: 0,
        matchedHalls: 0,
      };
    }

    // Score each hall
    const scoredHalls = hallsInCity.map(hall => ({
      hall,
      score: this.scoreHall(hall, preferences),
      reasons: this.getRecommendationReasons(hall, preferences),
    }));

    // Filter out halls with very low scores (below 30)
    const matchedHalls = scoredHalls.filter(h => h.score >= 30);

    // Sort by score descending
    const sorted = matchedHalls.sort((a, b) => b.score - a.score);

    // Return top N recommendations
    const topRecommendations = sorted.slice(0, topN);

    return {
      recommendations: topRecommendations,
      totalHalls: hallsInCity.length,
      matchedHalls: matchedHalls.length,
    };
  },

  /**
   * Score a single hall based on user preferences
   * Returns score between 0-100
   */
  scoreHall(hall: Hall, preferences: UserPreferences): number {
    let score = 0;

    // Budget match (30 points max)
    const budgetScore = this.calculateBudgetScore(hall, preferences.budget);
    score += budgetScore * 0.3;

    // Event type match (25 points max)
    const eventTypeScore = this.calculateEventTypeScore(hall, preferences.eventType);
    score += eventTypeScore * 0.25;

    // Capacity match (25 points max)
    const capacityScore = this.calculateCapacityScore(hall, preferences.guestCount);
    score += capacityScore * 0.25;

    // Amenities match (15 points max)
    const amenitiesScore = this.calculateAmenitiesScore(
      hall,
      preferences.amenitiesRequired || []
    );
    score += amenitiesScore * 0.15;

    // Rating boost (5 points max)
    const ratingBoost = (hall.rating || 0) * 5;
    score += ratingBoost;

    return Math.min(score, 100); // Cap at 100
  },

  /**
   * Calculate budget score (0-100)
   * Perfect match if hall price range matches user budget
   */
  calculateBudgetScore(hall: Hall, userBudget: number): number {
    // If user budget is below hall's minimum price, score is very low
    if (userBudget < hall.priceMin) {
      return Math.max(0, 100 - (hall.priceMin - userBudget) / 100000);
    }

    // If user budget is above hall's maximum price, it's still okay (user can afford it)
    if (userBudget > hall.priceMax) {
      return 100; // User has enough budget
    }

    // If user budget is within range, perfect match
    return 100;
  },

  /**
   * Calculate event type score (0-100)
   * Perfect match if hall supports the requested event type
   */
  calculateEventTypeScore(hall: Hall, eventType: string): number {
    if (hall.eventTypes.includes(eventType as any)) {
      return 100; // Perfect match
    }

    // Check if hall supports similar events
    const similarEvents: Record<string, string[]> = {
      wedding: ['reception', 'haldi', 'mehendi'],
      reception: ['wedding', 'haldi', 'mehendi'],
      haldi: ['mehendi', 'wedding'],
      mehendi: ['haldi', 'wedding'],
      satsang: ['wedding', 'reception'],
    };

    const similar = similarEvents[eventType] || [];
    const hasSimilar = hall.eventTypes.some(type => similar.includes(type));

    return hasSimilar ? 70 : 40; // Partial match or basic support
  },

  /**
   * Calculate capacity score (0-100)
   * Perfect match if hall capacity is close to guest count
   */
  calculateCapacityScore(hall: Hall, guestCount: number): number {
    // If hall is too small, penalize heavily
    if (hall.capacity < guestCount) {
      const shortage = guestCount - hall.capacity;
      return Math.max(0, 100 - (shortage / guestCount) * 100);
    }

    // If hall is larger than needed, check how much extra space
    const extraCapacity = hall.capacity - guestCount;
    const extraPercentage = (extraCapacity / hall.capacity) * 100;

    // Ideal: 10-30% extra capacity
    if (extraPercentage <= 30) {
      return 100; // Perfect fit
    }

    // Too much extra space (more than 30%)
    if (extraPercentage > 100) {
      return 60; // Hall is much larger than needed
    }

    // Between 30-100% extra
    return 80;
  },

  /**
   * Calculate amenities score (0-100)
   * Score based on how many required amenities the hall has
   */
  calculateAmenitiesScore(hall: Hall, requiredAmenities: string[]): number {
    if (requiredAmenities.length === 0) {
      return 100; // No specific requirements
    }

    const matchedAmenities = requiredAmenities.filter(amenity =>
      hall.amenities.includes(amenity as any)
    );

    return (matchedAmenities.length / requiredAmenities.length) * 100;
  },

  /**
   * Generate human-readable reasons why a hall was recommended
   */
  getRecommendationReasons(hall: Hall, preferences: UserPreferences): string[] {
    const reasons: string[] = [];

    // Budget reason
    if (preferences.budget >= hall.priceMin && preferences.budget <= hall.priceMax) {
      reasons.push(`Within your budget (₹${(hall.priceMin / 100000).toFixed(1)}L - ₹${(hall.priceMax / 100000).toFixed(1)}L)`);
    } else if (preferences.budget > hall.priceMax) {
      reasons.push(`Affordable option (₹${(hall.priceMax / 100000).toFixed(1)}L)`);
    }

    // Event type reason
    if (hall.eventTypes.includes(preferences.eventType)) {
      reasons.push(`Perfect for ${preferences.eventType}`);
    }

    // Capacity reason
    if (hall.capacity >= preferences.guestCount) {
      const extra = hall.capacity - preferences.guestCount;
      if (extra <= preferences.guestCount * 0.3) {
        reasons.push(`Ideal capacity (${hall.capacity} guests)`);
      } else {
        reasons.push(`Spacious venue (${hall.capacity} guests)`);
      }
    }

    // Amenities reason
    if (preferences.amenitiesRequired && preferences.amenitiesRequired.length > 0) {
      const matchedCount = preferences.amenitiesRequired.filter(a =>
        hall.amenities.includes(a as any)
      ).length;
      if (matchedCount === preferences.amenitiesRequired.length) {
        reasons.push('Has all requested amenities');
      } else if (matchedCount > 0) {
        reasons.push(`Has ${matchedCount} of ${preferences.amenitiesRequired.length} requested amenities`);
      }
    }

    // Rating reason
    if (hall.rating && hall.rating >= 4.5) {
      reasons.push(`Highly rated (${hall.rating}⭐)`);
    }

    return reasons.length > 0
      ? reasons
      : ['Good match for your requirements'];
  },

  /**
   * Get default preferences for a city
   */
  getDefaultPreferences(city: string): UserPreferences {
    return {
      city,
      budget: 2000000, // Default 20 lakhs
      guestCount: 300,
      eventType: 'wedding',
      amenitiesRequired: ['parking', 'ac'],
    };
  },

  /**
   * Validate user preferences
   */
  validatePreferences(preferences: UserPreferences): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!preferences.city) {
      errors.push('City is required');
    }

    if (preferences.budget <= 0) {
      errors.push('Budget must be greater than 0');
    }

    if (preferences.guestCount <= 0) {
      errors.push('Guest count must be greater than 0');
    }

    if (!preferences.eventType) {
      errors.push('Event type is required');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  },
};
