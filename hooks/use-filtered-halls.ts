import { useMemo, useCallback } from 'react';
import type { Hall, FilterState, SortOption } from '@/types';
import { AdvancedFilterService } from '@/lib/advanced-filter-service';

interface UseFilteredHallsOptions {
  halls: Hall[];
  filters: FilterState;
  sortBy: SortOption;
}

/**
 * Optimized hook for filtering and sorting halls
 * Uses memoization to prevent unnecessary recalculations
 */
export function useFilteredHalls({
  halls,
  filters,
  sortBy,
}: UseFilteredHallsOptions) {
  // Memoize the filtered and sorted halls
  const filteredHalls = useMemo(() => {
    return AdvancedFilterService.filterAndSort(halls, filters, sortBy);
  }, [halls, filters, sortBy]);

  // Memoize statistics
  const statistics = useMemo(() => {
    return {
      total: filteredHalls.length,
      priceRange: AdvancedFilterService.getPriceRange(filteredHalls),
      capacityRange: AdvancedFilterService.getCapacityRange(filteredHalls),
      avgRating:
        filteredHalls.length > 0
          ? (
              filteredHalls.reduce((sum, h) => sum + (h.rating || 0), 0) /
              filteredHalls.length
            ).toFixed(1)
          : '0',
    };
  }, [filteredHalls]);

  // Memoize available options based on filtered halls
  const availableOptions = useMemo(() => {
    return {
      eventTypes: AdvancedFilterService.getUniqueEventTypes(filteredHalls),
      amenities: AdvancedFilterService.getUniqueAmenities(filteredHalls),
    };
  }, [filteredHalls]);

  // Memoize the check for active filters
  const hasActiveFilters = useMemo(() => {
    return AdvancedFilterService.hasActiveFilters(filters);
  }, [filters]);

  // Callback to reset filters
  const resetFilters = useCallback(() => {
    return AdvancedFilterService.getDefaultFilters();
  }, []);

  return {
    filteredHalls,
    statistics,
    availableOptions,
    hasActiveFilters,
    resetFilters,
  };
}
