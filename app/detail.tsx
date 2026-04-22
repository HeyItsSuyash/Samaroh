import { View, Text, ScrollView, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';

import { ScreenContainer } from '@/components/screen-container';
import { ContactButtons } from '@/components/ContactButtons';
import { useHallDetail } from '@/hooks/use-halls';
import { DataService } from '@/lib/data-service';
import { ActivityIndicator } from 'react-native';

/**
 * Detail Screen - Full hall information
 */
export default function DetailScreen() {
  const router = useRouter();
  const { hallId } = useLocalSearchParams<{ hallId: string }>();

  const { data: hall, isLoading, error } = useHallDetail(hallId);

  const formatPrice = (price?: number) => {
    if (price === undefined) return 'N/A';
    if (price >= 10000000) {
      return `₹${(price / 10000000).toFixed(1)}Cr`;
    }
    if (price >= 100000) {
      return `₹${(price / 100000).toFixed(1)}L`;
    }
    if (price >= 1000) {
      return `₹${(price / 1000).toFixed(0)}K`;
    }
    return `₹${price}`;
  };

  const getEventTypeLabel = (type: string) => {
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  const getAmenityLabel = (amenity: string) => {
    const labels: Record<string, string> = {
      parking: 'Parking',
      ac: 'Air Conditioning',
      rooms: 'Rooms',
      kitchen: 'Kitchen',
      outdoor_space: 'Outdoor Space',
    };
    return labels[amenity] || amenity;
  };

  if (isLoading) {
    return (
      <ScreenContainer className="justify-center items-center">
        <ActivityIndicator size="large" color="#D4A574" />
        <Text className="mt-4 text-muted">Loading hall details...</Text>
      </ScreenContainer>
    );
  }

  if (error || !hall) {
    return (
      <ScreenContainer className="p-4">
        <View className="flex-1 justify-center items-center gap-4">
          <Text className="text-5xl">{error ? '⚠️' : '❌'}</Text>
          <Text className="text-lg font-semibold text-foreground">
            {error ? 'Error loading hall' : 'Hall not found'}
          </Text>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [
              {
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <View className="bg-primary rounded-lg px-6 py-3">
              <Text className="text-base font-semibold text-background">
                Go Back
              </Text>
            </View>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-0">
      <ScrollView className="flex-1">
        {/* Header with Back Button */}
        <View className="bg-surface border-b border-border px-4 py-3 flex-row items-center gap-3">
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [
              {
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text className="text-2xl">←</Text>
          </Pressable>
          <Text className="text-lg font-bold text-foreground flex-1">
            {hall.name}
          </Text>
          {hall.rating && (
            <View className="bg-primary px-2 py-1 rounded">
              <Text className="text-xs font-semibold text-background">
                ⭐ {hall.rating}
              </Text>
            </View>
          )}
        </View>

        {/* Content */}
        <View className="p-4 gap-6">
          {/* Location */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-muted">LOCATION</Text>
            <Text className="text-base text-foreground">
              📍 {hall.location}
            </Text>
          </View>

          {/* Price and Capacity */}
          <View className="flex-row gap-4">
            <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
              <Text className="text-xs font-semibold text-muted mb-2">
                BUDGET
              </Text>
              <Text className="text-lg font-bold text-foreground">
                {formatPrice(hall.priceMin)}
              </Text>
              <Text className="text-xs text-muted">
                to {formatPrice(hall.priceMax)}
              </Text>
            </View>
            <View className="flex-1 bg-surface rounded-lg p-4 border border-border">
              <Text className="text-xs font-semibold text-muted mb-2">
                CAPACITY
              </Text>
              <Text className="text-lg font-bold text-foreground">
                {hall.capacity}
              </Text>
              <Text className="text-xs text-muted">guests</Text>
            </View>
          </View>

          {/* Description */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-muted">ABOUT</Text>
            <Text className="text-base text-foreground leading-relaxed">
              {hall.description}
            </Text>
          </View>

          {/* Event Types */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-muted">
              EVENT TYPES
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {hall.eventTypes.map(type => (
                <View
                  key={type}
                  className="bg-primary px-3 py-2 rounded-full"
                >
                  <Text className="text-xs font-medium text-background capitalize">
                    {getEventTypeLabel(type)}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Amenities */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-muted">AMENITIES</Text>
            <View className="gap-2">
              {hall.amenities.map(amenity => (
                <View
                  key={amenity}
                  className="flex-row items-center gap-3 p-3 bg-surface rounded-lg border border-border"
                >
                  <Text className="text-lg">
                    {amenity === 'parking' && '🅿️'}
                    {amenity === 'ac' && '❄️'}
                    {amenity === 'rooms' && '🛏️'}
                    {amenity === 'kitchen' && '🍳'}
                    {amenity === 'outdoor_space' && '🌳'}
                  </Text>
                  <Text className="text-base text-foreground">
                    {getAmenityLabel(amenity)}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Tags */}
          {hall.tags.length > 0 && (
            <View className="gap-2">
              <Text className="text-sm font-semibold text-muted">FEATURES</Text>
              <View className="flex-row flex-wrap gap-2">
                {hall.tags.map(tag => (
                  <View
                    key={tag}
                    className="bg-border px-3 py-2 rounded-full"
                  >
                    <Text className="text-xs font-medium text-foreground">
                      ✓ {tag}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Contact Buttons */}
          <ContactButtons
            phone={hall.phone}
            whatsapp={hall.whatsapp}
            hallName={hall.name}
          />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
