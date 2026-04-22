import React, { useState, useMemo } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import type { FilterState, SortOption, EventType, Amenity } from '@/types';
import { MultiSelectFilter } from './MultiSelectFilter';
import { SortingOptions } from './SortingOptions';
import { AdvancedFilterService } from '@/lib/advanced-filter-service';

interface AdvancedFilterBarProps {
  filters: FilterState;
  sortBy: SortOption;
  onFiltersChange: (filters: FilterState) => void;
  onSortChange: (sort: SortOption) => void;
  onReset?: () => void;
  availableEventTypes?: EventType[];
  availableAmenities?: Amenity[];
}

/**
 * Advanced filter bar component with multi-select filters and sorting
 */
export function AdvancedFilterBar({
  filters,
  sortBy,
  onFiltersChange,
  onSortChange,
  onReset,
  availableEventTypes = ['wedding', 'haldi', 'mehendi', 'reception', 'satsang'],
  availableAmenities = ['parking', 'ac', 'rooms', 'kitchen', 'outdoor_space'],
}: AdvancedFilterBarProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  // Format options for components
  const eventTypeOptions = useMemo(
    () =>
      availableEventTypes.map(type => ({
        value: type,
        label: type.charAt(0).toUpperCase() + type.slice(1),
      })),
    [availableEventTypes]
  );

  const amenityOptions = useMemo(
    () =>
      availableAmenities.map(amenity => ({
        value: amenity,
        label: amenity
          .split('_')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' '),
      })),
    [availableAmenities]
  );

  const sortingOptions = useMemo(
    () => AdvancedFilterService.getSortingOptions(),
    []
  );

  const hasActiveFilters = useMemo(
    () => AdvancedFilterService.hasActiveFilters(filters),
    [filters]
  );

  const handleEventTypesChange = (selected: string[]) => {
    onFiltersChange({
      ...filters,
      eventTypes: selected as EventType[],
    });
  };

  const handleAmenitiesChange = (selected: string[]) => {
    onFiltersChange({
      ...filters,
      amenities: selected as Amenity[],
    });
  };

  const handleBudgetMinChange = (value: number) => {
    onFiltersChange({
      ...filters,
      budgetMin: Math.min(value, filters.budgetMax),
    });
  };

  const handleBudgetMaxChange = (value: number) => {
    onFiltersChange({
      ...filters,
      budgetMax: Math.max(value, filters.budgetMin),
    });
  };

  const handleCapacityMinChange = (value: number) => {
    onFiltersChange({
      ...filters,
      capacityMin: Math.min(value, filters.capacityMax),
    });
  };

  const handleCapacityMaxChange = (value: number) => {
    onFiltersChange({
      ...filters,
      capacityMax: Math.max(value, filters.capacityMin),
    });
  };

  const handleReset = () => {
    const defaultFilters = AdvancedFilterService.getDefaultFilters();
    onFiltersChange(defaultFilters);
    onSortChange(AdvancedFilterService.getDefaultSortOption());
    onReset?.();
  };

  return (
    <View className="gap-3 bg-surface rounded-lg p-4 border border-border">
      {/* Filter Header */}
      <View className="flex-row justify-between items-center">
        <Pressable
          onPress={() => setIsExpanded(!isExpanded)}
          style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
          className="flex-1 flex-row justify-between items-center"
        >
          <View className="flex-row items-center gap-2">
            <Text className="text-lg font-bold text-foreground">Filters</Text>
            {hasActiveFilters && (
              <View className="bg-primary rounded-full px-2 py-1">
                <Text className="text-xs font-bold text-background">
                  {filters.eventTypes.length +
                    filters.amenities.length +
                    (filters.budgetMin > 0 ? 1 : 0) +
                    (filters.capacityMin > 0 ? 1 : 0)}
                </Text>
              </View>
            )}
          </View>
          <Text className="text-lg">{isExpanded ? '▲' : '▼'}</Text>
        </Pressable>

        {hasActiveFilters && (
          <Pressable
            onPress={handleReset}
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            className="ml-2 px-3 py-1 bg-error/10 rounded"
          >
            <Text className="text-xs font-semibold text-error">Reset</Text>
          </Pressable>
        )}
      </View>

      {/* Expanded Filters */}
      {isExpanded && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 12, paddingVertical: 8 }}
          className="border-t border-border pt-3"
        >
          {/* Sorting */}
          <View className="min-w-48">
            <SortingOptions
              options={sortingOptions}
              selectedSort={sortBy}
              onSortChange={onSortChange}
            />
          </View>

          {/* Event Types Filter */}
          <View className="min-w-48">
            <MultiSelectFilter
              title="Event Types"
              options={eventTypeOptions}
              selectedValues={filters.eventTypes}
              onSelectionChange={handleEventTypesChange}
            />
          </View>

          {/* Amenities Filter */}
          <View className="min-w-48">
            <MultiSelectFilter
              title="Amenities"
              options={amenityOptions}
              selectedValues={filters.amenities}
              onSelectionChange={handleAmenitiesChange}
            />
          </View>
        </ScrollView>
      )}

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <View className="flex-row flex-wrap gap-2 pt-2 border-t border-border">
          {filters.eventTypes.length > 0 && (
            <View className="bg-primary/20 rounded-full px-3 py-1">
              <Text className="text-xs font-medium text-primary">
                {filters.eventTypes.length} event type{filters.eventTypes.length > 1 ? 's' : ''}
              </Text>
            </View>
          )}
          {filters.amenities.length > 0 && (
            <View className="bg-primary/20 rounded-full px-3 py-1">
              <Text className="text-xs font-medium text-primary">
                {filters.amenities.length} ameniti{filters.amenities.length > 1 ? 'es' : 'y'}
              </Text>
            </View>
          )}
          {filters.budgetMin > 0 && (
            <View className="bg-primary/20 rounded-full px-3 py-1">
              <Text className="text-xs font-medium text-primary">
                Budget: ₹{(filters.budgetMin / 100000).toFixed(1)}L+
              </Text>
            </View>
          )}
          {filters.capacityMin > 0 && (
            <View className="bg-primary/20 rounded-full px-3 py-1">
              <Text className="text-xs font-medium text-primary">
                Capacity: {filters.capacityMin}+
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}
