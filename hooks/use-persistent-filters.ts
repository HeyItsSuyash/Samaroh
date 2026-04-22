import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { FilterState, SortOption } from '@/types';
import { AdvancedFilterService } from '@/lib/advanced-filter-service';

const FILTERS_STORAGE_KEY = 'samaroh_filters';
const SORT_STORAGE_KEY = 'samaroh_sort';

interface StoredFilterData {
  filters: FilterState;
  sortBy: SortOption;
  timestamp: number;
}

/**
 * Hook for persisting filters and sort preferences to AsyncStorage
 * Automatically loads saved preferences on mount and saves on change
 */
export function usePersistentFilters() {
  const [filters, setFilters] = useState<FilterState>(
    AdvancedFilterService.getDefaultFilters()
  );
  const [sortBy, setSortBy] = useState<SortOption>(
    AdvancedFilterService.getDefaultSortOption()
  );
  const [isLoaded, setIsLoaded] = useState(false);

  // Load saved filters on mount
  useEffect(() => {
    loadSavedFilters();
  }, []);

  // Save filters whenever they change
  useEffect(() => {
    if (isLoaded) {
      saveFilters();
    }
  }, [filters, sortBy, isLoaded]);

  const loadSavedFilters = async () => {
    try {
      const savedData = await AsyncStorage.getItem(FILTERS_STORAGE_KEY);
      if (savedData) {
        const data: StoredFilterData = JSON.parse(savedData);
        setFilters(data.filters);
        setSortBy(data.sortBy);
      }
    } catch (error) {
      console.error('Error loading saved filters:', error);
    } finally {
      setIsLoaded(true);
    }
  };

  const saveFilters = async () => {
    try {
      const data: StoredFilterData = {
        filters,
        sortBy,
        timestamp: Date.now(),
      };
      await AsyncStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving filters:', error);
    }
  };

  const updateFilters = useCallback((newFilters: FilterState) => {
    setFilters(newFilters);
  }, []);

  const updateSort = useCallback((newSort: SortOption) => {
    setSortBy(newSort);
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(AdvancedFilterService.getDefaultFilters());
    setSortBy(AdvancedFilterService.getDefaultSortOption());
  }, []);

  const clearSavedFilters = async () => {
    try {
      await AsyncStorage.removeItem(FILTERS_STORAGE_KEY);
      resetFilters();
    } catch (error) {
      console.error('Error clearing saved filters:', error);
    }
  };

  return {
    filters,
    sortBy,
    isLoaded,
    updateFilters,
    updateSort,
    resetFilters,
    clearSavedFilters,
  };
}
