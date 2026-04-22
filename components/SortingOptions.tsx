import React, { useState } from 'react';
import { View, Text, Pressable, Modal, FlatList } from 'react-native';
import type { SortOption } from '@/types';

interface SortingOption {
  value: SortOption;
  label: string;
}

interface SortingOptionsProps {
  options: SortingOption[];
  selectedSort: SortOption;
  onSortChange: (sort: SortOption) => void;
}

/**
 * SortingOptions component
 * Allows users to select sorting preference
 */
export function SortingOptions({
  options,
  selectedSort,
  onSortChange,
}: SortingOptionsProps) {
  const [isOpen, setIsOpen] = useState(false);

  const selectedLabel =
    options.find(opt => opt.value === selectedSort)?.label || 'Sort by';

  return (
    <View className="gap-2">
      {/* Sort Header */}
      <Text className="text-sm font-semibold text-foreground">Sort</Text>

      {/* Sort Button */}
      <Pressable
        onPress={() => setIsOpen(true)}
        style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
        className="bg-surface border border-border rounded-lg p-3 flex-row justify-between items-center"
      >
        <Text className="text-sm text-foreground">{selectedLabel}</Text>
        <Text className="text-lg">{isOpen ? '▲' : '▼'}</Text>
      </Pressable>

      {/* Modal */}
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
          <View className="flex-1 justify-center items-center p-4">
            <View className="bg-background rounded-lg w-full max-h-96">
              {/* Modal Header */}
              <View className="p-4 border-b border-border flex-row justify-between items-center">
                <Text className="text-lg font-bold text-foreground">
                  Sort Results
                </Text>
                <Pressable
                  onPress={() => setIsOpen(false)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                >
                  <Text className="text-xl text-foreground">✕</Text>
                </Pressable>
              </View>

              {/* Options List */}
              <FlatList
                data={options}
                keyExtractor={item => item.value}
                renderItem={({ item }) => {
                  const isSelected = selectedSort === item.value;
                  return (
                    <Pressable
                      onPress={() => {
                        onSortChange(item.value);
                        setIsOpen(false);
                      }}
                      style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                    >
                      <View
                        className={`p-4 border-b border-border flex-row items-center gap-3 ${
                          isSelected ? 'bg-primary/10' : ''
                        }`}
                      >
                        <View
                          className={`w-5 h-5 rounded-full border-2 ${
                            isSelected
                              ? 'bg-primary border-primary'
                              : 'border-border'
                          } items-center justify-center`}
                        >
                          {isSelected && (
                            <View className="w-2 h-2 bg-background rounded-full" />
                          )}
                        </View>
                        <Text
                          className={`text-sm font-medium flex-1 ${
                            isSelected ? 'text-primary' : 'text-foreground'
                          }`}
                        >
                          {item.label}
                        </Text>
                        {isSelected && (
                          <Text className="text-lg text-primary">✓</Text>
                        )}
                      </View>
                    </Pressable>
                  );
                }}
                scrollEnabled
              />
            </View>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}
