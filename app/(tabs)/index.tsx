import { ScrollView, View, Text, Pressable, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useMemo } from 'react';

import { ScreenContainer } from '@/components/screen-container';
import { CityPicker } from '@/components/CityPicker';
import { HallCard } from '@/components/HallCard';
import { useCities, useFeaturedHalls } from '@/hooks/use-halls';
import { DataService } from '@/lib/data-service';

/**
 * Home Screen - City selection and featured halls
 */
export default function HomeScreen() {
  const router = useRouter();
  const [selectedCity, setSelectedCity] = useState<string | null>(null);

  const { data: cityNames = [], isLoading: isLoadingCities } = useCities();
  
  const cities = useMemo(() => {
    return cityNames.map((name) => ({
      name,
      code: name.toLowerCase().replace(/\s+/g, '_'),
    }));
  }, [cityNames]);

  const { data: featuredHalls = [], isLoading: isLoadingFeatured } = useFeaturedHalls(selectedCity, 3);

  const isLoading = isLoadingCities || (!!selectedCity && isLoadingFeatured);

  const handleHallPress = (hallId: string) => {
    router.push({
      pathname: '/detail',
      params: { hallId },
    });
  };

  const handleBrowseAll = () => {
    if (selectedCity) {
      router.push({
        pathname: '/listing',
        params: { city: selectedCity },
      });
    }
  };

  const handleGetRecommendations = () => {
    router.push('/recommendations');
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Samaroh</Text>
            <Text className="text-base text-muted">
              Find your perfect event hall
            </Text>
          </View>

          {/* Quick Actions */}
          <View className="flex-row gap-2">
            <Pressable
              onPress={handleGetRecommendations}
              style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
              className="flex-1 bg-primary/20 border border-primary rounded-lg p-3 items-center"
            >
              <Text className="text-sm font-semibold text-primary">✨ Get Recommendations</Text>
            </Pressable>
          </View>

          {/* City Picker */}
          <CityPicker
            cities={cities}
            selectedCity={selectedCity}
            onSelect={setSelectedCity}
          />

          {/* Featured Halls Section */}
          {selectedCity && (
            <View className="gap-4">
              <View className="flex-row justify-between items-center">
                <Text className="text-xl font-bold text-foreground">
                  Featured Halls
                </Text>
                {featuredHalls.length > 0 && (
                  <Text className="text-sm text-muted">
                    {featuredHalls.length} halls
                  </Text>
                )}
              </View>

              {featuredHalls.length > 0 ? (
                <View className="gap-3">
                  {featuredHalls.map(hall => (
                    <HallCard
                      key={hall.id}
                      hall={hall}
                      onPress={() => handleHallPress(hall.id)}
                      featured
                    />
                  ))}
                </View>
              ) : (
                <View className="bg-surface rounded-lg p-6 items-center gap-2">
                  <Text className="text-lg text-muted">No halls found</Text>
                  <Text className="text-sm text-muted text-center">
                    Try selecting a different city
                  </Text>
                </View>
              )}

              {/* Browse All Button */}
              <Pressable
                onPress={handleBrowseAll}
                style={({ pressed }) => [
                  {
                    opacity: pressed ? 0.8 : 1,
                    transform: pressed ? [{ scale: 0.97 }] : [{ scale: 1 }],
                  },
                ]}
              >
                <View className="bg-primary rounded-lg p-4 items-center">
                  <Text className="text-base font-semibold text-background">
                    Browse All Halls in {selectedCity}
                  </Text>
                </View>
              </Pressable>
            </View>
          )}

          {/* Empty State */}
          {!selectedCity && (
            <View className="flex-1 justify-center items-center gap-4">
              <Text className="text-6xl">🏛️</Text>
              <Text className="text-lg font-semibold text-foreground text-center">
                Select a city to get started
              </Text>
              <Text className="text-sm text-muted text-center">
                Choose your city from the dropdown above to explore featured event halls
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
