import type { Hall, FilterState, SortOption } from '@/types';

/**
 * Advanced filtering and sorting service
 * Provides optimized filtering with multiple sort options
 */
export const AdvancedFilterService = {
  /**
   * Apply all filters and sorting to halls
   * Optimized for performance with early returns
   */
  filterAndSort(halls: Hall[], filters: FilterState, sortBy: SortOption): Hall[] {
    // Apply filters first
    let filtered = this.applyFilters(halls, filters);

    // Apply sorting
    filtered = this.applySorting(filtered, sortBy);

    return filtered;
  },

  /**
   * Apply all filter criteria to halls
   */
  applyFilters(halls: Hall[], filters: FilterState): Hall[] {
    return halls.filter(hall => {
      // Budget filter
      if (hall.priceMin > filters.budgetMax || hall.priceMax < filters.budgetMin) {
        return false;
      }

      // Capacity filter
      if (hall.capacity < filters.capacityMin) {
        return false;
      }

      // Event types filter (at least one match)
      if (filters.eventTypes.length > 0) {
        const hasMatchingEventType = hall.eventTypes.some(type =>
          filters.eventTypes.includes(type)
        );
        if (!hasMatchingEventType) {
          return false;
        }
      }

      // Amenities filter (all must match)
      if (filters.amenities.length > 0) {
        const hasAllAmenities = filters.amenities.every(amenity =>
          hall.amenities.includes(amenity)
        );
        if (!hasAllAmenities) {
          return false;
        }
      }

      return true;
    });
  },

  /**
   * Apply sorting to filtered halls
   */
  applySorting(halls: Hall[], sortBy: SortOption): Hall[] {
    const sorted = [...halls]; // Create a copy to avoid mutation

    switch (sortBy) {
      case 'price-low-high':
        return sorted.sort((a, b) => a.priceMin - b.priceMin);

      case 'price-high-low':
        return sorted.sort((a, b) => b.priceMax - a.priceMax);

      case 'capacity-low-high':
        return sorted.sort((a, b) => a.capacity - b.capacity);

      case 'capacity-high-low':
        return sorted.sort((a, b) => b.capacity - a.capacity);

      case 'rating-high-low':
        return sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));

      case 'newest':
        // Assume newer halls have higher IDs
        return sorted.sort((a, b) => b.id.localeCompare(a.id));

      default:
        return sorted;
    }
  },

  /**
   * Get price range statistics from halls
   */
  getPriceRange(halls: Hall[]): { min: number; max: number } {
    if (halls.length === 0) {
      return { min: 0, max: 0 };
    }

    let min = halls[0].priceMin;
    let max = halls[0].priceMax;

    for (let i = 1; i < halls.length; i++) {
      if (halls[i].priceMin < min) min = halls[i].priceMin;
      if (halls[i].priceMax > max) max = halls[i].priceMax;
    }

    return { min, max };
  },

  /**
   * Get capacity range statistics from halls
   */
  getCapacityRange(halls: Hall[]): { min: number; max: number } {
    if (halls.length === 0) {
      return { min: 0, max: 0 };
    }

    let min = halls[0].capacity;
    let max = halls[0].capacity;

    for (let i = 1; i < halls.length; i++) {
      if (halls[i].capacity < min) min = halls[i].capacity;
      if (halls[i].capacity > max) max = halls[i].capacity;
    }

    return { min, max };
  },

  /**
   * Get all unique event types from halls
   */
  getUniqueEventTypes(halls: Hall[]): string[] {
    const types = new Set<string>();
    halls.forEach(hall => {
      hall.eventTypes.forEach(type => types.add(type));
    });
    return Array.from(types).sort();
  },

  /**
   * Get all unique amenities from halls
   */
  getUniqueAmenities(halls: Hall[]): string[] {
    const amenities = new Set<string>();
    halls.forEach(hall => {
      hall.amenities.forEach(amenity => amenities.add(amenity));
    });
    return Array.from(amenities).sort();
  },

  /**
   * Get sorting options with labels
   */
  getSortingOptions(): Array<{ value: SortOption; label: string }> {
    return [
      { value: 'price-low-high', label: 'Price: Low to High' },
      { value: 'price-high-low', label: 'Price: High to Low' },
      { value: 'capacity-low-high', label: 'Capacity: Low to High' },
      { value: 'capacity-high-low', label: 'Capacity: High to Low' },
      { value: 'rating-high-low', label: 'Rating: High to Low' },
      { value: 'newest', label: 'Newest First' },
    ];
  },

  /**
   * Check if any filters are active
   */
  hasActiveFilters(filters: FilterState): boolean {
    return (
      filters.budgetMin > 0 ||
      filters.budgetMax < 10000000 ||
      filters.capacityMin > 0 ||
      filters.capacityMax < 2000 ||
      filters.eventTypes.length > 0 ||
      filters.amenities.length > 0
    );
  },

  /**
   * Reset filters to defaults
   */
  getDefaultFilters(): FilterState {
    return {
      budgetMin: 0,
      budgetMax: 10000000,
      capacityMin: 0,
      capacityMax: 2000,
      eventTypes: [],
      amenities: [],
    };
  },

  /**
   * Get default sort option
   */
  getDefaultSortOption(): SortOption {
    return 'price-low-high';
  },
};
