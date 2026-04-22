import React, { useState } from 'react';
import { View, Text, Pressable, Modal, FlatList, ScrollView } from 'react-native';

interface MultiSelectFilterProps {
  title: string;
  options: Array<{ value: string; label: string }>;
  selectedValues: string[];
  onSelectionChange: (selected: string[]) => void;
  maxSelections?: number;
  showCounts?: boolean;
}

/**
 * Reusable MultiSelectFilter component
 * Allows users to select multiple options from a list
 */
export function MultiSelectFilter({
  title,
  options,
  selectedValues,
  onSelectionChange,
  maxSelections,
  showCounts = false,
}: MultiSelectFilterProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleToggleOption = (value: string) => {
    const isSelected = selectedValues.includes(value);

    if (isSelected) {
      // Remove from selection
      onSelectionChange(selectedValues.filter(v => v !== value));
    } else {
      // Add to selection if within max limit
      if (maxSelections && selectedValues.length >= maxSelections) {
        return;
      }
      onSelectionChange([...selectedValues, value]);
    }
  };

  const handleClearAll = () => {
    onSelectionChange([]);
  };

  const handleSelectAll = () => {
    onSelectionChange(options.map(opt => opt.value));
  };

  const displayText =
    selectedValues.length === 0
      ? `Select ${title}`
      : selectedValues.length === 1
        ? selectedValues[0]
        : `${selectedValues.length} selected`;

  return (
    <View className="gap-2">
      {/* Filter Header */}
      <Text className="text-sm font-semibold text-foreground">{title}</Text>

      {/* Filter Button */}
      <Pressable
        onPress={() => setIsOpen(true)}
        style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
        className="bg-surface border border-border rounded-lg p-3 flex-row justify-between items-center"
      >
        <Text className="text-sm text-foreground flex-1">{displayText}</Text>
        <Text className="text-lg">{isOpen ? '▲' : '▼'}</Text>
      </Pressable>

      {/* Selected Tags */}
      {selectedValues.length > 0 && (
        <View className="flex-row flex-wrap gap-2">
          {selectedValues.map(value => (
            <Pressable
              key={value}
              onPress={() => handleToggleOption(value)}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              className="bg-primary/20 rounded-full px-3 py-1 flex-row items-center gap-1"
            >
              <Text className="text-xs font-medium text-primary">{value}</Text>
              <Text className="text-xs text-primary">✕</Text>
            </Pressable>
          ))}
        </View>
      )}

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
                  {title}
                </Text>
                <Pressable
                  onPress={() => setIsOpen(false)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                >
                  <Text className="text-xl text-foreground">✕</Text>
                </Pressable>
              </View>

              {/* Modal Actions */}
              <View className="px-4 py-2 border-b border-border flex-row gap-2">
                <Pressable
                  onPress={handleSelectAll}
                  style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                  className="flex-1 bg-primary/10 rounded px-2 py-1"
                >
                  <Text className="text-xs font-semibold text-primary text-center">
                    Select All
                  </Text>
                </Pressable>
                <Pressable
                  onPress={handleClearAll}
                  style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                  className="flex-1 bg-error/10 rounded px-2 py-1"
                >
                  <Text className="text-xs font-semibold text-error text-center">
                    Clear All
                  </Text>
                </Pressable>
              </View>

              {/* Options List */}
              <FlatList
                data={options}
                keyExtractor={item => item.value}
                renderItem={({ item }) => {
                  const isSelected = selectedValues.includes(item.value);
                  return (
                    <Pressable
                      onPress={() => handleToggleOption(item.value)}
                      disabled={
                        !!(maxSelections &&
                        !isSelected &&
                        selectedValues.length >= maxSelections)
                      }
                      style={({ pressed }) => [
                        {
                          opacity:
                            pressed ||
                            (maxSelections &&
                              !isSelected &&
                              selectedValues.length >= maxSelections)
                              ? 0.5
                              : 1,
                        },
                      ]}
                    >
                      <View
                        className={`p-4 border-b border-border flex-row items-center gap-3 ${
                          isSelected ? 'bg-primary/10' : ''
                        }`}
                      >
                        <View
                          className={`w-5 h-5 rounded border-2 ${
                            isSelected
                              ? 'bg-primary border-primary'
                              : 'border-border'
                          } items-center justify-center`}
                        >
                          {isSelected && (
                            <Text className="text-xs text-background font-bold">
                              ✓
                            </Text>
                          )}
                        </View>
                        <View className="flex-1">
                          <Text
                            className={`text-sm font-medium ${
                              isSelected
                                ? 'text-primary'
                                : 'text-foreground'
                            }`}
                          >
                            {item.label}
                          </Text>
                        </View>
                        {showCounts && (
                          <Text className="text-xs text-muted">
                            ({item.value})
                          </Text>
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
