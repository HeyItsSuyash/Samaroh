import React from 'react';
import { View, Text, Pressable, Linking, Alert } from 'react-native';

interface ContactButtonsProps {
  phone: string;
  whatsapp: string;
  hallName: string;
}

/**
 * ContactButtons component - Call and WhatsApp action buttons
 */
export function ContactButtons({
  phone,
  whatsapp,
  hallName,
}: ContactButtonsProps) {
  const handleCall = async () => {
    const phoneUrl = `tel:${phone}`;
    try {
      const supported = await Linking.canOpenURL(phoneUrl);
      if (supported) {
        await Linking.openURL(phoneUrl);
      } else {
        Alert.alert('Error', 'Phone calls are not supported on this device');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open phone dialer');
    }
  };

  const handleWhatsApp = async () => {
    const message = `Hi, I'm interested in booking ${hallName} for my event.`;
    const whatsappUrl = `whatsapp://send?phone=${whatsapp}&text=${encodeURIComponent(message)}`;
    try {
      const supported = await Linking.canOpenURL(whatsappUrl);
      if (supported) {
        await Linking.openURL(whatsappUrl);
      } else {
        Alert.alert('Error', 'WhatsApp is not installed on this device');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open WhatsApp');
    }
  };

  return (
    <View className="flex-row gap-3 mt-4">
      {/* Call Button */}
      <Pressable
        onPress={handleCall}
        style={({ pressed }) => [
          {
            opacity: pressed ? 0.8 : 1,
            transform: pressed ? [{ scale: 0.97 }] : [{ scale: 1 }],
          },
        ]}
        className="flex-1"
      >
        <View className="bg-primary rounded-lg p-4 items-center">
          <Text className="text-2xl mb-1">📞</Text>
          <Text className="text-base font-semibold text-background">Call</Text>
        </View>
      </Pressable>

      {/* WhatsApp Button */}
      <Pressable
        onPress={handleWhatsApp}
        style={({ pressed }) => [
          {
            opacity: pressed ? 0.8 : 1,
            transform: pressed ? [{ scale: 0.97 }] : [{ scale: 1 }],
          },
        ]}
        className="flex-1"
      >
        <View className="bg-success rounded-lg p-4 items-center">
          <Text className="text-2xl mb-1">💬</Text>
          <Text className="text-base font-semibold text-background">
            WhatsApp
          </Text>
        </View>
      </Pressable>
    </View>
  );
}
