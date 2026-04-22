import { describe, it, expect } from 'vitest';
import { AdvancedFilterService } from './advanced-filter-service';
import type { Hall, FilterState } from '@/types';

// Mock halls data
const mockHalls: Hall[] = [
  {
    id: 'hall_001',
    name: 'Budget Hall',
    city: 'Mumbai',
    location: 'Test Location',
    latitude: 19.0,
    longitude: 72.0,
    priceMin: 500000,
    priceMax: 1000000,
    capacity: 200,
    description: 'Budget friendly',
    eventTypes: ['wedding', 'reception'],
    amenities: ['parking', 'ac'],
    tags: [],
    phone: '+91-1234567890',
    whatsapp: '+91-1234567890',
    rating: 4.0,
  },
  {
    id: 'hall_002',
    name: 'Premium Hall',
    city: 'Mumbai',
    location: 'Test Location',
    latitude: 19.1,
    longitude: 72.1,
    priceMin: 2000000,
    priceMax: 5000000,
    capacity: 800,
    description: 'Premium venue',
    eventTypes: ['wedding', 'haldi', 'mehendi'],
    amenities: ['parking', 'ac', 'rooms', 'kitchen'],
    tags: [],
    phone: '+91-1234567890',
    whatsapp: '+91-1234567890',
    rating: 4.8,
  },
  {
    id: 'hall_003',
    name: 'Mid-Range Hall',
    city: 'Mumbai',
    location: 'Test Location',
    latitude: 19.2,
    longitude: 72.2,
    priceMin: 1000000,
    priceMax: 2000000,
    capacity: 500,
    description: 'Mid-range option',
    eventTypes: ['reception', 'satsang'],
    amenities: ['parking', 'ac', 'outdoor_space'],
    tags: [],
    phone: '+91-1234567890',
    whatsapp: '+91-1234567890',
    rating: 4.5,
  },
];

describe('AdvancedFilterService', () => {
  describe('applyFilters', () => {
    it('should filter by budget range', () => {
      const filters: FilterState = {
        budgetMin: 1000000,
        budgetMax: 2500000,
        capacityMin: 0,
        capacityMax: 2000,
        eventTypes: [],
        amenities: [],
      };

      const result = AdvancedFilterService.applyFilters(mockHalls, filters);
      expect(result.length).toBe(2); // hall_002 and hall_003
      expect(result.every(h => h.priceMin >= filters.budgetMin)).toBe(true);
    });

    it('should filter by capacity', () => {
      const filters: FilterState = {
        budgetMin: 0,
        budgetMax: 10000000,
        capacityMin: 500,
        capacityMax: 2000,
        eventTypes: [],
        amenities: [],
      };

      const result = AdvancedFilterService.applyFilters(mockHalls, filters);
      expect(result.length).toBe(2); // hall_002 and hall_003
      expect(result.every(h => h.capacity >= filters.capacityMin)).toBe(true);
    });

    it('should filter by event types (at least one match)', () => {
      const filters: FilterState = {
        budgetMin: 0,
        budgetMax: 10000000,
        capacityMin: 0,
        capacityMax: 2000,
        eventTypes: ['wedding'],
        amenities: [],
      };

      const result = AdvancedFilterService.applyFilters(mockHalls, filters);
      expect(result.length).toBe(2); // hall_001 and hall_002
      expect(result.every(h => h.eventTypes.includes('wedding'))).toBe(true);
    });

    it('should filter by amenities (all must match)', () => {
      const filters: FilterState = {
        budgetMin: 0,
        budgetMax: 10000000,
        capacityMin: 0,
        capacityMax: 2000,
        eventTypes: [],
        amenities: ['parking', 'ac', 'rooms'],
      };

      const result = AdvancedFilterService.applyFilters(mockHalls, filters);
      expect(result.length).toBe(1); // only hall_002
      expect(result[0]?.id).toBe('hall_002');
    });

    it('should apply multiple filters together', () => {
      const filters: FilterState = {
        budgetMin: 1000000,
        budgetMax: 5000000,
        capacityMin: 400,
        capacityMax: 2000,
        eventTypes: ['wedding'],
        amenities: ['parking', 'ac'],
      };

      const result = AdvancedFilterService.applyFilters(mockHalls, filters);
      expect(result.length).toBe(1); // only hall_002
    });
  });

  describe('applySorting', () => {
    it('should sort by price low to high', () => {
      const result = AdvancedFilterService.applySorting(
        mockHalls,
        'price-low-high'
      );
      expect(result[0]?.id).toBe('hall_001');
      expect(result[1]?.id).toBe('hall_003');
      expect(result[2]?.id).toBe('hall_002');
    });

    it('should sort by price high to low', () => {
      const result = AdvancedFilterService.applySorting(
        mockHalls,
        'price-high-low'
      );
      expect(result[0]?.id).toBe('hall_002');
      expect(result[2]?.id).toBe('hall_001');
    });

    it('should sort by capacity low to high', () => {
      const result = AdvancedFilterService.applySorting(
        mockHalls,
        'capacity-low-high'
      );
      expect(result[0]?.id).toBe('hall_001');
      expect(result[1]?.id).toBe('hall_003');
      expect(result[2]?.id).toBe('hall_002');
    });

    it('should sort by capacity high to low', () => {
      const result = AdvancedFilterService.applySorting(
        mockHalls,
        'capacity-high-low'
      );
      expect(result[0]?.id).toBe('hall_002');
      expect(result[2]?.id).toBe('hall_001');
    });

    it('should sort by rating high to low', () => {
      const result = AdvancedFilterService.applySorting(
        mockHalls,
        'rating-high-low'
      );
      expect(result[0]?.id).toBe('hall_002'); // 4.8
      expect(result[1]?.id).toBe('hall_003'); // 4.5
      expect(result[2]?.id).toBe('hall_001'); // 4.0
    });
  });

  describe('filterAndSort', () => {
    it('should apply filters and sorting together', () => {
      const filters: FilterState = {
        budgetMin: 0,
        budgetMax: 10000000,
        capacityMin: 200,
        capacityMax: 2000,
        eventTypes: [],
        amenities: [],
      };

      const result = AdvancedFilterService.filterAndSort(
        mockHalls,
        filters,
        'price-low-high'
      );
      expect(result.length).toBe(3);
      expect(result[0]?.priceMin).toBeLessThanOrEqual(result[1]?.priceMin || 0);
    });
  });

  describe('getPriceRange', () => {
    it('should return correct price range', () => {
      const range = AdvancedFilterService.getPriceRange(mockHalls);
      expect(range.min).toBe(500000);
      expect(range.max).toBe(5000000);
    });

    it('should handle empty halls array', () => {
      const range = AdvancedFilterService.getPriceRange([]);
      expect(range.min).toBe(0);
      expect(range.max).toBe(0);
    });
  });

  describe('getCapacityRange', () => {
    it('should return correct capacity range', () => {
      const range = AdvancedFilterService.getCapacityRange(mockHalls);
      expect(range.min).toBe(200);
      expect(range.max).toBe(800);
    });
  });

  describe('getUniqueEventTypes', () => {
    it('should return all unique event types', () => {
      const types = AdvancedFilterService.getUniqueEventTypes(mockHalls);
      expect(types).toContain('wedding');
      expect(types).toContain('reception');
      expect(types).toContain('haldi');
      expect(types).toContain('mehendi');
      expect(types).toContain('satsang');
    });
  });

  describe('getUniqueAmenities', () => {
    it('should return all unique amenities', () => {
      const amenities = AdvancedFilterService.getUniqueAmenities(mockHalls);
      expect(amenities).toContain('parking');
      expect(amenities).toContain('ac');
      expect(amenities).toContain('rooms');
      expect(amenities).toContain('kitchen');
      expect(amenities).toContain('outdoor_space');
    });
  });

  describe('hasActiveFilters', () => {
    it('should return false for default filters', () => {
      const filters = AdvancedFilterService.getDefaultFilters();
      expect(AdvancedFilterService.hasActiveFilters(filters)).toBe(false);
    });

    it('should return true when filters are applied', () => {
      const filters: FilterState = {
        budgetMin: 1000000,
        budgetMax: 10000000,
        capacityMin: 0,
        capacityMax: 2000,
        eventTypes: ['wedding'],
        amenities: [],
      };
      expect(AdvancedFilterService.hasActiveFilters(filters)).toBe(true);
    });
  });

  describe('getSortingOptions', () => {
    it('should return all sorting options', () => {
      const options = AdvancedFilterService.getSortingOptions();
      expect(options.length).toBe(6);
      expect(options.map(o => o.value)).toContain('price-low-high');
      expect(options.map(o => o.value)).toContain('rating-high-low');
    });
  });
});
