import React, { useState } from 'react';
import { View, Text, Pressable, Modal, FlatList } from 'react-native';
import type { City } from '@/types';

interface CityPickerProps {
  cities: City[];
  selectedCity: string | null;
  onSelect: (city: string) => void;
}

/**
 * CityPicker component - dropdown selector for cities
 */
export function CityPicker({ cities, selectedCity, onSelect }: CityPickerProps) {
  const [isOpen, setIsOpen] = useState(false);

  const displayText = selectedCity || 'Select City';

  return (
    <View className="mb-4">
      <Pressable
        onPress={() => setIsOpen(true)}
        style={({ pressed }) => [
          {
            opacity: pressed ? 0.7 : 1,
          },
        ]}
      >
        <View className="bg-surface border border-border rounded-lg p-3 flex-row justify-between items-center">
          <Text className="text-base font-semibold text-foreground">
            {displayText}
          </Text>
          <Text className="text-lg">▼</Text>
        </View>
      </Pressable>

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <Pressable
          className="flex-1 bg-black/50"
          onPress={() => setIsOpen(false)}
        >
          <View className="flex-1 justify-center items-center">
            <View className="bg-background rounded-lg w-4/5 max-h-96">
              <View className="p-4 border-b border-border">
                <Text className="text-lg font-bold text-foreground">
                  Select City
                </Text>
              </View>

              <FlatList
                data={cities}
                keyExtractor={item => item.code}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => {
                      onSelect(item.name);
                      setIsOpen(false);
                    }}
                    style={({ pressed }) => [
                      {
                        opacity: pressed ? 0.7 : 1,
                      },
                    ]}
                  >
                    <View
                      className={`p-4 border-b border-border flex-row justify-between items-center ${
                        selectedCity === item.name ? 'bg-primary/10' : ''
                      }`}
                    >
                      <Text
                        className={`text-base font-medium ${
                          selectedCity === item.name
                            ? 'text-primary'
                            : 'text-foreground'
                        }`}
                      >
                        {item.name}
                      </Text>
                      {selectedCity === item.name && (
                        <Text className="text-lg">✓</Text>
                      )}
                    </View>
                  </Pressable>
                )}
              />
            </View>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}
