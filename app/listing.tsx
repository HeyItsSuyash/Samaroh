import { View, Text, FlatList, Pressable, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, useMemo } from 'react';

import { ScreenContainer } from '@/components/screen-container';
import { AdvancedFilterBar } from '@/components/AdvancedFilterBar';
import { HallCard } from '@/components/HallCard';
import { HallMapView } from '@/components/MapView';
import { useHallsByCity } from '@/hooks/use-halls';
import { DataService } from '@/lib/data-service';
import { AdvancedFilterService } from '@/lib/advanced-filter-service';
import { useFilteredHalls } from '@/hooks/use-filtered-halls';
import type { FilterState, SortOption } from '@/types';

type ViewMode = 'list' | 'map';

/**
 * Listing Screen - Display halls with advanced filtering and map view
 */
export default function ListingScreen() {
  const router = useRouter();
  const { city } = useLocalSearchParams<{ city: string }>();
  const [filters, setFilters] = useState<FilterState>({
    budgetMin: 0,
    budgetMax: 10000000,
    capacityMin: 0,
    capacityMax: 2000,
    eventTypes: [],
    amenities: [],
  });
  const [sortBy, setSortBy] = useState<SortOption>('price-low-high');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedHallId, setSelectedHallId] = useState<string | undefined>();

  // Get all halls for the selected city with React Query
  const { data: allHalls = [], isLoading } = useHallsByCity(city);

  // Use optimized filtering hook
  const { filteredHalls, statistics, hasActiveFilters } = useFilteredHalls({
    halls: allHalls,
    filters,
    sortBy,
  });

  const handleHallPress = (hallId: string) => {
    if (viewMode === 'map') {
      setSelectedHallId(hallId);
    } else {
      router.push({
        pathname: '/detail',
        params: { hallId },
      });
    }
  };

  const handleMarkerPress = (hallId: string) => {
    setSelectedHallId(hallId);
  };

  const handleFiltersChange = (newFilters: FilterState) => {
    setFilters(newFilters);
  };

  const handleSortChange = (newSort: SortOption) => {
    setSortBy(newSort);
  };

  const handleResetFilters = () => {
    setFilters(AdvancedFilterService.getDefaultFilters());
    setSortBy(AdvancedFilterService.getDefaultSortOption());
  };

  const handleViewToggle = () => {
    setViewMode(viewMode === 'list' ? 'map' : 'list');
    setSelectedHallId(undefined);
  };

  return (
    <ScreenContainer className="p-0">
      <View className="flex-1">
        {/* Header with View Toggle */}
        <View className="px-4 pt-4 pb-2 gap-2">
          <View className="flex-row justify-between items-center gap-2">
            <View className="flex-1">
              <Text className="text-2xl font-bold text-foreground">
                Event Halls
              </Text>
              <Text className="text-sm text-muted">
                {city} • {statistics.total} halls
                {hasActiveFilters && ' (filtered)'}
              </Text>
            </View>
            <Pressable
              onPress={handleViewToggle}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              className="bg-primary rounded-lg px-3 py-2"
            >
              <Text className="text-sm font-semibold text-background">
                {viewMode === 'list' ? '🗺️ Map' : '📋 List'}
              </Text>
            </Pressable>
          </View>

          {/* Advanced Filter Bar */}
          {viewMode === 'list' && (
            <AdvancedFilterBar
              filters={filters}
              sortBy={sortBy}
              onFiltersChange={handleFiltersChange}
              onSortChange={handleSortChange}
              onReset={handleResetFilters}
            />
          )}
        </View>

        {/* Content Area */}
        {viewMode === 'list' ? (
          <View className="flex-1 px-4">
            {/* Halls List */}
            {filteredHalls.length > 0 ? (
              <View className="gap-2 pb-2">
                {/* Results Summary */}
                <View className="flex-row justify-between items-center py-2">
                  <Text className="text-sm font-semibold text-foreground">
                    {filteredHalls.length} result{filteredHalls.length !== 1 ? 's' : ''}
                  </Text>
                  {statistics.avgRating !== '0' && (
                    <Text className="text-sm text-muted">
                      Avg Rating: {statistics.avgRating} ⭐
                    </Text>
                  )}
                </View>

                <FlatList
                  data={filteredHalls}
                  keyExtractor={item => item.id}
                  renderItem={({ item }) => (
                    <HallCard
                      hall={item}
                      onPress={() => handleHallPress(item.id)}
                    />
                  )}
                  scrollEnabled
                  contentContainerStyle={{ gap: 8, paddingBottom: 16 }}
                />
              </View>
            ) : (
              <View className="flex-1 justify-center items-center gap-4">
                <Text className="text-5xl">🔍</Text>
                <Text className="text-lg font-semibold text-foreground text-center">
                  No halls match your filters
                </Text>
                <Text className="text-sm text-muted text-center">
                  Try adjusting your search criteria
                </Text>
                {hasActiveFilters && (
                  <Pressable
                    onPress={handleResetFilters}
                    style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                    className="bg-primary rounded-lg px-4 py-2 mt-2"
                  >
                    <Text className="text-sm font-semibold text-background">
                      Reset Filters
                    </Text>
                  </Pressable>
                )}
              </View>
            )}
          </View>
        ) : (
          <View className="flex-1">
            {/* Map View */}
            <HallMapView
              halls={filteredHalls}
              selectedHallId={selectedHallId}
              onMarkerPress={handleMarkerPress}
              showUserLocation={true}
            />

            {/* Selected Hall Card (Map View) */}
            {selectedHallId && (
              <View className="absolute bottom-4 left-4 right-4 bg-surface rounded-lg p-4 border border-border shadow-lg">
                {(() => {
                  const hall = filteredHalls.find(h => h.id === selectedHallId);
                  if (!hall) return null;
                  return (
                    <View className="gap-2">
                      <View className="flex-row justify-between items-start gap-2">
                        <View className="flex-1">
                          <Text className="text-lg font-bold text-foreground">
                            {hall.name}
                          </Text>
                          <Text className="text-sm text-muted">
                            {hall.location}
                          </Text>
                        </View>
                        <Pressable
                          onPress={() => setSelectedHallId(undefined)}
                          style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                        >
                          <Text className="text-xl">✕</Text>
                        </Pressable>
                      </View>

                      <View className="flex-row justify-between items-center pt-2">
                        <View>
                          <Text className="text-xs text-muted">Price Range</Text>
                          <Text className="text-sm font-semibold text-foreground">
                            ₹{(hall.priceMin / 100000).toFixed(1)}L - ₹{(hall.priceMax / 100000).toFixed(1)}L
                          </Text>
                        </View>
                        <View>
                          <Text className="text-xs text-muted">Capacity</Text>
                          <Text className="text-sm font-semibold text-foreground">
                            {hall.capacity} guests
                          </Text>
                        </View>
                      </View>

                      <Pressable
                        onPress={() => handleHallPress(hall.id)}
                        style={({ pressed }) => [
                          {
                            opacity: pressed ? 0.8 : 1,
                            transform: pressed ? [{ scale: 0.97 }] : [{ scale: 1 }],
                          },
                        ]}
                        className="bg-primary rounded-lg p-3 items-center mt-2"
                      >
                        <Text className="text-sm font-semibold text-background">
                          View Details
                        </Text>
                      </Pressable>
                    </View>
                  );
                })()}
              </View>
            )}
          </View>
        )}
        {/* Loading Overlay */}
        {isLoading && (
          <View className="absolute inset-0 bg-black/30 justify-center items-center z-50">
            <View className="bg-surface p-6 rounded-xl shadow-lg items-center gap-3">
              <ActivityIndicator size="large" color="#D4A574" />
              <Text className="text-sm font-semibold text-foreground">
                Loading halls...
              </Text>
            </View>
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}

