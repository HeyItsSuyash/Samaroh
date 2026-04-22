import React from 'react';
import { View, Text, Pressable } from 'react-native';
import type { RecommendationResult } from '@/types';

interface RecommendationCardProps {
  recommendation: RecommendationResult;
  rank: number;
  onPress: () => void;
}

/**
 * RecommendationCard component
 * Displays a single hall recommendation with score and reasons
 */
export function RecommendationCard({
  recommendation,
  rank,
  onPress,
}: RecommendationCardProps) {
  const { hall, score, reasons } = recommendation;

  // Determine score color
  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-success';
    if (score >= 70) return 'text-primary';
    if (score >= 50) return 'text-warning';
    return 'text-error';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 85) return 'bg-success/20';
    if (score >= 70) return 'bg-primary/20';
    if (score >= 50) return 'bg-warning/20';
    return 'bg-error/20';
  };

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
    >
      <View className="bg-surface border border-border rounded-lg p-4 gap-3">
        {/* Header with Rank and Score */}
        <View className="flex-row justify-between items-start gap-2">
          <View className="flex-1 gap-1">
            <View className="flex-row items-center gap-2">
              <View className="bg-primary rounded-full w-6 h-6 items-center justify-center">
                <Text className="text-xs font-bold text-background">
                  {rank}
                </Text>
              </View>
              <Text className="text-lg font-bold text-foreground flex-1">
                {hall.name}
              </Text>
            </View>
            <Text className="text-xs text-muted ml-8">{hall.location}</Text>
          </View>

          {/* Score Badge */}
          <View
            className={`rounded-lg px-3 py-1 ${getScoreBgColor(score)} items-center`}
          >
            <Text className={`text-sm font-bold ${getScoreColor(score)}`}>
              {Math.round(score)}%
            </Text>
            <Text className="text-xs text-muted">Match</Text>
          </View>
        </View>

        {/* Hall Details */}
        <View className="flex-row gap-4 bg-background rounded-lg p-3">
          <View className="flex-1">
            <Text className="text-xs text-muted">Price Range</Text>
            <Text className="text-sm font-semibold text-foreground">
              ₹{(hall.priceMin / 100000).toFixed(1)}L - ₹{(hall.priceMax / 100000).toFixed(1)}L
            </Text>
          </View>
          <View className="flex-1">
            <Text className="text-xs text-muted">Capacity</Text>
            <Text className="text-sm font-semibold text-foreground">
              {hall.capacity} guests
            </Text>
          </View>
          {hall.rating && (
            <View className="flex-1">
              <Text className="text-xs text-muted">Rating</Text>
              <Text className="text-sm font-semibold text-foreground">
                {hall.rating}⭐
              </Text>
            </View>
          )}
        </View>

        {/* Event Types and Amenities */}
        <View className="gap-2">
          {/* Event Types */}
          <View className="flex-row flex-wrap gap-1">
            {hall.eventTypes.slice(0, 3).map(type => (
              <View
                key={type}
                className="bg-primary/10 rounded-full px-2 py-1"
              >
                <Text className="text-xs font-medium text-primary">
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </View>
            ))}
            {hall.eventTypes.length > 3 && (
              <View className="bg-primary/10 rounded-full px-2 py-1">
                <Text className="text-xs font-medium text-primary">
                  +{hall.eventTypes.length - 3} more
                </Text>
              </View>
            )}
          </View>

          {/* Amenities */}
          <View className="flex-row flex-wrap gap-1">
            {hall.amenities.slice(0, 3).map(amenity => (
              <View
                key={amenity}
                className="bg-surface border border-border rounded-full px-2 py-1"
              >
                <Text className="text-xs text-muted">
                  {amenity.replace('_', ' ')}
                </Text>
              </View>
            ))}
            {hall.amenities.length > 3 && (
              <View className="bg-surface border border-border rounded-full px-2 py-1">
                <Text className="text-xs text-muted">
                  +{hall.amenities.length - 3} more
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Recommendation Reasons */}
        <View className="gap-1 pt-2 border-t border-border">
          <Text className="text-xs font-semibold text-foreground">
            Why we recommend:
          </Text>
          {reasons.slice(0, 3).map((reason, index) => (
            <View key={index} className="flex-row gap-2 items-start">
              <Text className="text-primary font-bold">✓</Text>
              <Text className="text-xs text-muted flex-1">{reason}</Text>
            </View>
          ))}
        </View>

        {/* View Details Button */}
        <Pressable
          onPress={onPress}
          style={({ pressed }) => [
            {
              opacity: pressed ? 0.8 : 1,
              transform: pressed ? [{ scale: 0.97 }] : [{ scale: 1 }],
            },
          ]}
          className="bg-primary/10 rounded-lg p-2 items-center mt-2"
        >
          <Text className="text-sm font-semibold text-primary">
            View Details →
          </Text>
        </Pressable>
      </View>
    </Pressable>
  );
}
