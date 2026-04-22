import React, { useState, useMemo } from 'react';
import { View, Text, FlatList, Pressable, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';

import { ScreenContainer } from '@/components/screen-container';
import { PreferenceCollector } from '@/components/PreferenceCollector';
import { RecommendationCard } from '@/components/RecommendationCard';
import { useCities } from '@/hooks/use-halls';
import { DataService } from '@/lib/data-service';
import { RecommendationEngine } from '@/lib/recommendation-engine';
import type { UserPreferences, RecommendationResult } from '@/types';

type ViewState = 'preferences' | 'recommendations' | 'empty';

/**
 * Recommendations Screen
 * Shows AI-powered hall recommendations based on user preferences
 */
export default function RecommendationsScreen() {
  const router = useRouter();
  const [viewState, setViewState] = useState<ViewState>('preferences');
  const [isLoading, setIsLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<RecommendationResult[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);

  const { data: cityNames = [], isLoading: isLoadingCities } = useCities();

  const cities = useMemo(() => {
    return Array.isArray(cityNames) ? cityNames : [];
  }, [cityNames]);

  const handlePreferencesSubmit = async (prefs: UserPreferences) => {
    setIsLoading(true);
    setPreferences(prefs);

    try {
      const result = await RecommendationEngine.getRecommendations(prefs, 5);

      if (result.recommendations.length > 0) {
        setRecommendations(result.recommendations);
        setViewState('recommendations');
      } else {
        setViewState('empty');
      }
    } catch (error) {
      console.error('Error getting recommendations:', error);
      setViewState('empty');
    } finally {
      setIsLoading(false);
    }
  };

  const handleHallPress = (hallId: string) => {
    router.push({
      pathname: '/detail',
      params: { hallId },
    });
  };

  const handleNewSearch = () => {
    setViewState('preferences');
    setRecommendations([]);
    setPreferences(null);
  };

  return (
    <ScreenContainer className="p-0">
      <View className="flex-1">
        {/* Header */}
        <View className="px-4 pt-4 pb-3 border-b border-border">
          <Text className="text-2xl font-bold text-foreground">
            Suggested for You
          </Text>
          <Text className="text-sm text-muted">
            AI-powered recommendations
          </Text>
        </View>

        {/* Content */}
        {viewState === 'preferences' && (
          <PreferenceCollector
            cities={cities}
            onPreferencesSubmit={handlePreferencesSubmit}
            isLoading={isLoading}
          />
        )}

        {viewState === 'recommendations' && (
          <View className="flex-1">
            {/* Results Header */}
            <View className="px-4 pt-4 pb-2 gap-2">
              <View className="flex-row justify-between items-center">
                <View>
                  <Text className="text-lg font-bold text-foreground">
                    Top Recommendations
                  </Text>
                  <Text className="text-sm text-muted">
                    {recommendations.length} halls match your preferences
                  </Text>
                </View>
                <Pressable
                  onPress={handleNewSearch}
                  style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                  className="bg-surface border border-border rounded-lg px-3 py-2"
                >
                  <Text className="text-xs font-semibold text-foreground">
                    New Search
                  </Text>
                </Pressable>
              </View>

              {/* Preferences Summary */}
              {preferences && (
                <View className="bg-primary/10 rounded-lg p-3 gap-2">
                  <View className="flex-row justify-between">
                    <View>
                      <Text className="text-xs text-muted">City</Text>
                      <Text className="text-sm font-semibold text-foreground">
                        {preferences.city}
                      </Text>
                    </View>
                    <View>
                      <Text className="text-xs text-muted">Budget</Text>
                      <Text className="text-sm font-semibold text-foreground">
                        ₹{(preferences.budget / 100000).toFixed(1)}L
                      </Text>
                    </View>
                    <View>
                      <Text className="text-xs text-muted">Guests</Text>
                      <Text className="text-sm font-semibold text-foreground">
                        {preferences.guestCount}
                      </Text>
                    </View>
                    <View>
                      <Text className="text-xs text-muted">Event</Text>
                      <Text className="text-sm font-semibold text-foreground">
                        {preferences.eventType.charAt(0).toUpperCase() +
                          preferences.eventType.slice(1)}
                      </Text>
                    </View>
                  </View>
                </View>
              )}
            </View>

            {/* Recommendations List */}
            <FlatList
              data={recommendations}
              keyExtractor={(item, index) => `${item.hall.id}-${index}`}
              renderItem={({ item, index }) => (
                <View className="px-4 py-2">
                  <RecommendationCard
                    recommendation={item}
                    rank={index + 1}
                    onPress={() => handleHallPress(item.hall.id)}
                  />
                </View>
              )}
              contentContainerStyle={{ paddingBottom: 16 }}
            />
          </View>
        )}

        {viewState === 'empty' && (
          <View className="flex-1 justify-center items-center gap-4 px-4">
            <Text className="text-5xl">🔍</Text>
            <Text className="text-lg font-semibold text-foreground text-center">
              No halls match your preferences
            </Text>
            <Text className="text-sm text-muted text-center">
              Try adjusting your budget, guest count, or event type
            </Text>
            <Pressable
              onPress={handleNewSearch}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              className="bg-primary rounded-lg px-6 py-3 mt-4"
            >
              <Text className="text-sm font-semibold text-background">
                Try Different Preferences
              </Text>
            </Pressable>
          </View>
        )}

        {/* Loading Overlay */}
        {isLoading && (
          <View className="absolute inset-0 bg-black/50 justify-center items-center">
            <View className="bg-background rounded-lg p-6 items-center gap-3">
              <ActivityIndicator size="large" color="#0a7ea4" />
              <Text className="text-sm font-semibold text-foreground">
                Finding perfect halls...
              </Text>
            </View>
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}
