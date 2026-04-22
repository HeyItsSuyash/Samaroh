import React from 'react';
import { View, Text, Pressable } from 'react-native';
import type { Hall } from '@/types';
import { cn } from '@/lib/utils';

interface HallCardProps {
  hall: Hall;
  onPress: () => void;
  featured?: boolean;
}

/**
 * HallCard component - displays hall information in a card format
 * Used in both Home (featured) and Listing screens
 */
export function HallCard({ hall, onPress, featured = false }: HallCardProps) {
  const formatPrice = (price: number) => {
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

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View
        className={cn(
          'rounded-lg border border-border bg-surface p-4 mb-3',
          featured && 'mb-4'
        )}
      >
        {/* Header: Name and Rating */}
        <View className="flex-row justify-between items-start mb-2">
          <View className="flex-1 mr-2">
            <Text className="text-lg font-bold text-foreground">{hall.name}</Text>
          </View>
          {hall.rating && (
            <View className="bg-primary px-2 py-1 rounded">
              <Text className="text-sm font-semibold text-background">
                ⭐ {hall.rating}
              </Text>
            </View>
          )}
        </View>

        {/* Location */}
        <Text className="text-sm text-muted mb-2">📍 {hall.location}</Text>

        {/* Price and Capacity */}
        <View className="flex-row justify-between mb-3">
          <View className="flex-1">
            <Text className="text-xs text-muted mb-1">Budget</Text>
            <Text className="text-base font-semibold text-foreground">
              {formatPrice(hall.priceMin)} - {formatPrice(hall.priceMax)}
            </Text>
          </View>
          <View className="flex-1">
            <Text className="text-xs text-muted mb-1">Capacity</Text>
            <Text className="text-base font-semibold text-foreground">
              {hall.capacity} guests
            </Text>
          </View>
        </View>

        {/* Event Types */}
        <View className="flex-row flex-wrap gap-1 mb-2">
          {hall.eventTypes.slice(0, 3).map(type => (
            <View key={type} className="bg-primary px-2 py-1 rounded-full">
              <Text className="text-xs font-medium text-background capitalize">
                {type}
              </Text>
            </View>
          ))}
          {hall.eventTypes.length > 3 && (
            <View className="bg-border px-2 py-1 rounded-full">
              <Text className="text-xs font-medium text-foreground">
                +{hall.eventTypes.length - 3}
              </Text>
            </View>
          )}
        </View>

        {/* Amenities Icons */}
        <View className="flex-row gap-2">
          {hall.amenities.includes('parking') && (
            <Text className="text-lg">🅿️</Text>
          )}
          {hall.amenities.includes('ac') && (
            <Text className="text-lg">❄️</Text>
          )}
          {hall.amenities.includes('rooms') && (
            <Text className="text-lg">🛏️</Text>
          )}
          {hall.amenities.includes('kitchen') && (
            <Text className="text-lg">🍳</Text>
          )}
          {hall.amenities.includes('outdoor_space') && (
            <Text className="text-lg">🌳</Text>
          )}
        </View>
      </View>
    </Pressable>
  );
}
