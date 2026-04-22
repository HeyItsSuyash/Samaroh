import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, Modal } from 'react-native';
import Slider from '@react-native-community/slider';
import type { FilterState, EventType, Amenity } from '@/types';

interface FilterBarProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  defaultFilters: FilterState;
}

const EVENT_TYPES: { label: string; value: EventType }[] = [
  { label: 'Wedding', value: 'wedding' },
  { label: 'Haldi', value: 'haldi' },
  { label: 'Mehendi', value: 'mehendi' },
  { label: 'Reception', value: 'reception' },
  { label: 'Satsang', value: 'satsang' },
];

const AMENITIES: { label: string; value: Amenity }[] = [
  { label: 'Parking', value: 'parking' },
  { label: 'AC', value: 'ac' },
  { label: 'Rooms', value: 'rooms' },
  { label: 'Kitchen', value: 'kitchen' },
  { label: 'Outdoor Space', value: 'outdoor_space' },
];

/**
 * FilterBar component - displays and manages filtering options
 */
export function FilterBar({
  filters,
  onFiltersChange,
  defaultFilters,
}: FilterBarProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const hasActiveFilters =
    filters.eventTypes.length > 0 ||
    filters.amenities.length > 0 ||
    filters.budgetMin > defaultFilters.budgetMin ||
    filters.budgetMax < defaultFilters.budgetMax ||
    filters.capacityMin > defaultFilters.capacityMin ||
    filters.capacityMax < defaultFilters.capacityMax;

  const toggleEventType = (eventType: EventType) => {
    const newEventTypes = filters.eventTypes.includes(eventType)
      ? filters.eventTypes.filter(et => et !== eventType)
      : [...filters.eventTypes, eventType];
    onFiltersChange({ ...filters, eventTypes: newEventTypes });
  };

  const toggleAmenity = (amenity: Amenity) => {
    const newAmenities = filters.amenities.includes(amenity)
      ? filters.amenities.filter(am => am !== amenity)
      : [...filters.amenities, amenity];
    onFiltersChange({ ...filters, amenities: newAmenities });
  };

  const clearFilters = () => {
    onFiltersChange(defaultFilters);
  };

  const formatPrice = (price: number) => {
    if (price >= 10000000) {
      return `₹${(price / 10000000).toFixed(1)}Cr`;
    }
    if (price >= 100000) {
      return `₹${(price / 100000).toFixed(1)}L`;
    }
    return `₹${(price / 1000).toFixed(0)}K`;
  };

  return (
    <View className="mb-4">
      {/* Filter Toggle Button */}
      <Pressable
        onPress={() => setIsExpanded(!isExpanded)}
        style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
      >
        <View className="bg-surface border border-border rounded-lg p-3 flex-row justify-between items-center">
          <View className="flex-row items-center gap-2">
            <Text className="text-lg">🔍</Text>
            <Text className="text-base font-semibold text-foreground">
              Filters
            </Text>
            {hasActiveFilters && (
              <View className="bg-primary rounded-full w-5 h-5 justify-center items-center">
                <Text className="text-xs font-bold text-background">
                  {filters.eventTypes.length + filters.amenities.length}
                </Text>
              </View>
            )}
          </View>
          <Text className="text-lg">{isExpanded ? '▲' : '▼'}</Text>
        </View>
      </Pressable>

      {/* Filter Panel */}
      {isExpanded && (
        <View className="bg-surface border border-border border-t-0 rounded-b-lg p-4 gap-4">
          {/* Budget Range */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2">
              Budget Range
            </Text>
            <View className="gap-2">
              <Text className="text-xs text-muted">
                {formatPrice(filters.budgetMin)} - {formatPrice(filters.budgetMax)}
              </Text>
              <Slider
                style={{ height: 40 }}
                minimumValue={defaultFilters.budgetMin}
                maximumValue={defaultFilters.budgetMax}
                value={filters.budgetMin}
                onValueChange={(value: number) =>
                  onFiltersChange({ ...filters, budgetMin: value })
                }
                step={100000}
              />
              <Slider
                style={{ height: 40 }}
                minimumValue={defaultFilters.budgetMin}
                maximumValue={defaultFilters.budgetMax}
                value={filters.budgetMax}
                onValueChange={(value: number) =>
                  onFiltersChange({ ...filters, budgetMax: value })
                }
                step={100000}
              />
            </View>
          </View>

          {/* Capacity Range */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2">
              Capacity
            </Text>
            <View className="gap-2">
              <Text className="text-xs text-muted">
                {filters.capacityMin} - {filters.capacityMax} guests
              </Text>
              <Slider
                style={{ height: 40 }}
                minimumValue={defaultFilters.capacityMin}
                maximumValue={defaultFilters.capacityMax}
                value={filters.capacityMin}
                onValueChange={(value: number) =>
                  onFiltersChange({ ...filters, capacityMin: value })
                }
                step={50}
              />
              <Slider
                style={{ height: 40 }}
                minimumValue={defaultFilters.capacityMin}
                maximumValue={defaultFilters.capacityMax}
                value={filters.capacityMax}
                onValueChange={(value: number) =>
                  onFiltersChange({ ...filters, capacityMax: value })
                }
                step={50}
              />
            </View>
          </View>

          {/* Event Types */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2">
              Event Types
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {EVENT_TYPES.map(et => (
                <Pressable
                  key={et.value}
                  onPress={() => toggleEventType(et.value)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                >
                  <View
                    className={`px-3 py-2 rounded-full border ${
                      filters.eventTypes.includes(et.value)
                        ? 'bg-primary border-primary'
                        : 'bg-background border-border'
                    }`}
                  >
                    <Text
                      className={`text-xs font-medium ${
                        filters.eventTypes.includes(et.value)
                          ? 'text-background'
                          : 'text-foreground'
                      }`}
                    >
                      {et.label}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Amenities */}
          <View>
            <Text className="text-sm font-semibold text-foreground mb-2">
              Amenities
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {AMENITIES.map(am => (
                <Pressable
                  key={am.value}
                  onPress={() => toggleAmenity(am.value)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                >
                  <View
                    className={`px-3 py-2 rounded-full border ${
                      filters.amenities.includes(am.value)
                        ? 'bg-primary border-primary'
                        : 'bg-background border-border'
                    }`}
                  >
                    <Text
                      className={`text-xs font-medium ${
                        filters.amenities.includes(am.value)
                          ? 'text-background'
                          : 'text-foreground'
                      }`}
                    >
                      {am.label}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Clear Filters Button */}
          {hasActiveFilters && (
            <Pressable
              onPress={clearFilters}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <View className="bg-error/20 rounded-lg p-3">
                <Text className="text-center font-semibold text-error">
                  Clear Filters
                </Text>
              </View>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}
