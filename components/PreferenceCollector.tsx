import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, TextInput } from 'react-native';
import type { UserPreferences, EventType, Amenity } from '@/types';
import { MultiSelectFilter } from './MultiSelectFilter';

interface PreferenceCollectorProps {
  cities: string[];
  onPreferencesSubmit: (preferences: UserPreferences) => void;
  isLoading?: boolean;
}

const EVENT_TYPES: Array<{ value: EventType; label: string }> = [
  { value: 'wedding', label: 'Wedding' },
  { value: 'haldi', label: 'Haldi' },
  { value: 'mehendi', label: 'Mehendi' },
  { value: 'reception', label: 'Reception' },
  { value: 'satsang', label: 'Satsang' },
];

const AMENITIES: Array<{ value: Amenity; label: string }> = [
  { value: 'parking', label: 'Parking' },
  { value: 'ac', label: 'Air Conditioning' },
  { value: 'rooms', label: 'Rooms' },
  { value: 'kitchen', label: 'Kitchen' },
  { value: 'outdoor_space', label: 'Outdoor Space' },
];

/**
 * PreferenceCollector component
 * Gathers user preferences for recommendations
 */
export function PreferenceCollector({
  cities,
  onPreferencesSubmit,
  isLoading = false,
}: PreferenceCollectorProps) {
  const [selectedCity, setSelectedCity] = useState<string>(cities[0] || '');
  const [budget, setBudget] = useState<string>('2000000'); // 20 lakhs default
  const [guestCount, setGuestCount] = useState<string>('300');
  const [selectedEventType, setSelectedEventType] = useState<EventType>('wedding');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(['parking', 'ac']);

  const handleSubmit = () => {
    const preferences: UserPreferences = {
      city: selectedCity,
      budget: parseInt(budget) || 2000000,
      guestCount: parseInt(guestCount) || 300,
      eventType: selectedEventType,
      amenitiesRequired: selectedAmenities as Amenity[],
    };

    onPreferencesSubmit(preferences);
  };

  const isFormValid =
    selectedCity &&
    parseInt(budget) > 0 &&
    parseInt(guestCount) > 0 &&
    selectedEventType;

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1 }}
      className="bg-background"
    >
      <View className="gap-4 p-4">
        {/* Header */}
        <View className="gap-2">
          <Text className="text-2xl font-bold text-foreground">
            Tell Us Your Preferences
          </Text>
          <Text className="text-sm text-muted">
            Help us find the perfect hall for your event
          </Text>
        </View>

        {/* City Selection */}
        <View className="gap-2">
          <Text className="text-sm font-semibold text-foreground">City</Text>
          <View className="flex-row flex-wrap gap-2">
            {cities.map(city => (
              <Pressable
                key={city}
                onPress={() => setSelectedCity(city)}
                style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                className={`px-4 py-2 rounded-full border-2 ${
                  selectedCity === city
                    ? 'bg-primary border-primary'
                    : 'border-border bg-surface'
                }`}
              >
                <Text
                  className={`text-sm font-medium ${
                    selectedCity === city ? 'text-background' : 'text-foreground'
                  }`}
                >
                  {city}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Budget Input */}
        <View className="gap-2">
          <View className="flex-row justify-between items-center">
            <Text className="text-sm font-semibold text-foreground">Budget</Text>
            <Text className="text-sm text-muted">
              ₹{(parseInt(budget) / 100000).toFixed(1)}L
            </Text>
          </View>
          <TextInput
            value={budget}
            onChangeText={setBudget}
            placeholder="Enter budget in rupees"
            keyboardType="number-pad"
            className="bg-surface border border-border rounded-lg p-3 text-foreground"
            placeholderTextColor="#999"
          />
          <Text className="text-xs text-muted">
            Typical range: 5L - 50L rupees
          </Text>
        </View>

        {/* Guest Count Input */}
        <View className="gap-2">
          <View className="flex-row justify-between items-center">
            <Text className="text-sm font-semibold text-foreground">
              Guest Count
            </Text>
            <Text className="text-sm text-muted">{guestCount} guests</Text>
          </View>
          <TextInput
            value={guestCount}
            onChangeText={setGuestCount}
            placeholder="Enter number of guests"
            keyboardType="number-pad"
            className="bg-surface border border-border rounded-lg p-3 text-foreground"
            placeholderTextColor="#999"
          />
          <Text className="text-xs text-muted">
            Typical range: 100 - 1000 guests
          </Text>
        </View>

        {/* Event Type Selection */}
        <View className="gap-2">
          <Text className="text-sm font-semibold text-foreground">
            Event Type
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {EVENT_TYPES.map(eventType => (
              <Pressable
                key={eventType.value}
                onPress={() => setSelectedEventType(eventType.value)}
                style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                className={`px-3 py-2 rounded-full border-2 ${
                  selectedEventType === eventType.value
                    ? 'bg-primary border-primary'
                    : 'border-border bg-surface'
                }`}
              >
                <Text
                  className={`text-xs font-medium ${
                    selectedEventType === eventType.value
                      ? 'text-background'
                      : 'text-foreground'
                  }`}
                >
                  {eventType.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Amenities Selection */}
        <View className="gap-2">
          <Text className="text-sm font-semibold text-foreground">
            Preferred Amenities (Optional)
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {AMENITIES.map(amenity => (
              <Pressable
                key={amenity.value}
                onPress={() => {
                  if (selectedAmenities.includes(amenity.value)) {
                    setSelectedAmenities(
                      selectedAmenities.filter(a => a !== amenity.value)
                    );
                  } else {
                    setSelectedAmenities([...selectedAmenities, amenity.value]);
                  }
                }}
                style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                className={`px-3 py-2 rounded-full border-2 ${
                  selectedAmenities.includes(amenity.value)
                    ? 'bg-primary border-primary'
                    : 'border-border bg-surface'
                }`}
              >
                <Text
                  className={`text-xs font-medium ${
                    selectedAmenities.includes(amenity.value)
                      ? 'text-background'
                      : 'text-foreground'
                  }`}
                >
                  {amenity.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Submit Button */}
        <Pressable
          onPress={handleSubmit}
          disabled={!isFormValid || isLoading}
          style={({ pressed }) => [
            {
              opacity: pressed || !isFormValid || isLoading ? 0.7 : 1,
              transform: pressed && isFormValid && !isLoading
                ? [{ scale: 0.97 }]
                : [{ scale: 1 }],
            },
          ]}
          className="bg-primary rounded-lg p-4 items-center mt-4"
        >
          <Text className="text-base font-semibold text-background">
            {isLoading ? 'Finding Halls...' : 'Get Recommendations'}
          </Text>
        </Pressable>

        <Text className="text-xs text-muted text-center mt-2">
          We'll find halls that match your preferences
        </Text>
      </View>
    </ScrollView>
  );
}
