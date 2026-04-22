import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
  FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useAuth } from '@/lib/auth-context';
import { AuthService } from '@/lib/auth-service';
import { DataService } from '@/lib/data-service';
import { useVendorHalls } from '@/hooks/use-halls';
import type { EventType, Amenity, Hall } from '@/types';
import { useQueryClient } from '@tanstack/react-query';

/**
 * Vendor Dashboard - Manage halls and add new ones
 */
export default function VendorDashboardScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [editingHallId, setEditingHallId] = useState<string | null>(null);

  // Fetch vendor's halls
  const { data: vendorHalls = [], isLoading: isLoadingHalls } = useVendorHalls(user?.uid || null);

  // Form state
  const [hallName, setHallName] = useState('');
  const [city, setCity] = useState('');
  const [location, setLocation] = useState('');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [capacity, setCapacity] = useState('');
  const [description, setDescription] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');

  const [selectedEventTypes, setSelectedEventTypes] = useState<EventType[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<Amenity[]>([]);

  const eventTypeOptions: EventType[] = ['wedding', 'haldi', 'mehendi', 'reception', 'satsang'];
  const amenityOptions: Amenity[] = ['parking', 'ac', 'rooms', 'kitchen', 'outdoor_space'];

  const validateForm = () => {
    if (!hallName.trim()) {
      Alert.alert('Error', 'Please enter hall name');
      return false;
    }
    if (!city.trim()) {
      Alert.alert('Error', 'Please enter city');
      return false;
    }
    if (!location.trim()) {
      Alert.alert('Error', 'Please enter location');
      return false;
    }
    if (!priceMin || isNaN(Number(priceMin))) {
      Alert.alert('Error', 'Please enter valid minimum price');
      return false;
    }
    if (!priceMax || isNaN(Number(priceMax))) {
      Alert.alert('Error', 'Please enter valid maximum price');
      return false;
    }
    if (!capacity || isNaN(Number(capacity))) {
      Alert.alert('Error', 'Please enter valid capacity');
      return false;
    }
    if (selectedEventTypes.length === 0) {
      Alert.alert('Error', 'Please select at least one event type');
      return false;
    }
    if (selectedAmenities.length === 0) {
      Alert.alert('Error', 'Please select at least one amenity');
      return false;
    }
    return true;
  };

  const handleAddHall = async () => {
    if (!validateForm()) return;
    if (!user) return;

    setIsLoading(true);
    try {
      const hallData = {
        name: hallName,
        city,
        location,
        latitude: 20.5937,
        longitude: 78.9629,
        priceMin: Number(priceMin),
        priceMax: Number(priceMax),
        capacity: Number(capacity),
        description,
        eventTypes: selectedEventTypes,
        amenities: selectedAmenities,
        phone,
        whatsapp,
        tags: [],
        rating: 0,
        vendorId: user.uid, // Ensure vendorId is set
      };

      if (editingHallId) {
        await DataService.updateHall(editingHallId, hallData);
        Alert.alert('Success', 'Hall updated successfully!');
      } else {
        await AuthService.addHall(user.uid, hallData);
        Alert.alert('Success', 'Hall added successfully!');
      }

      queryClient.invalidateQueries({ queryKey: ['halls', 'vendor', user.uid] });
      resetForm();
      setShowForm(false);
      setEditingHallId(null);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save hall');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditHall = (hall: Hall) => {
    setEditingHallId(hall.id);
    setHallName(hall.name);
    setCity(hall.city);
    setLocation(hall.location);
    setPriceMin(hall.priceMin.toString());
    setPriceMax(hall.priceMax.toString());
    setCapacity(hall.capacity.toString());
    setDescription(hall.description);
    setPhone(hall.phone);
    setWhatsapp(hall.whatsapp);
    setSelectedEventTypes(hall.eventTypes);
    setSelectedAmenities(hall.amenities);
    setShowForm(true);
  };

  const resetForm = () => {
    setHallName('');
    setCity('');
    setLocation('');
    setPriceMin('');
    setPriceMax('');
    setCapacity('');
    setDescription('');
    setPhone('');
    setWhatsapp('');
    setSelectedEventTypes([]);
    setSelectedAmenities([]);
  };

  const handleLogout = async () => {
    try {
      await logout();
      router.replace('/(tabs)');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Logout failed');
    }
  };

  const toggleEventType = (type: EventType) => {
    setSelectedEventTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const toggleAmenity = (amenity: Amenity) => {
    setSelectedAmenities(prev =>
      prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
    );
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 gap-4">
          {/* Header */}
          <View className="flex-row justify-between items-center mb-4">
            <View>
              <Text className="text-2xl font-bold text-foreground">Vendor Dashboard</Text>
              <Text className="text-sm text-muted">Welcome, {user?.name}</Text>
            </View>
            <Pressable
              onPress={handleLogout}
              style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
            >
              <View className="bg-error/20 rounded-lg px-3 py-2">
                <Text className="text-sm font-semibold text-error">Logout</Text>
              </View>
            </Pressable>
          </View>

          {/* Add Hall Button */}
          {!showForm && (
            <Pressable
              onPress={() => setShowForm(true)}
              style={({ pressed }) => [
                {
                  opacity: pressed ? 0.8 : 1,
                  transform: pressed ? [{ scale: 0.97 }] : [{ scale: 1 }],
                },
              ]}
            >
              <View className="bg-primary rounded-lg p-4 items-center">
                <Text className="text-base font-semibold text-background">
                  + Add New Hall
                </Text>
              </View>
            </Pressable>
          )}

          {/* Add Hall Form */}
          {showForm && (
            <View className="bg-surface rounded-lg p-4 border border-border gap-4">
              <View className="flex-row justify-between items-center mb-2">
                <Text className="text-lg font-bold text-foreground">
                  {editingHallId ? 'Update Hall' : 'Add New Hall'}
                </Text>
                <Pressable onPress={() => {
                  setShowForm(false);
                  setEditingHallId(null);
                  resetForm();
                }}>
                  <Text className="text-2xl">✕</Text>
                </Pressable>
              </View>

              {/* ... (rest of the form fields remain similar) ... */}
              {/* Hall Name */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Hall Name</Text>
                <TextInput
                  value={hallName}
                  onChangeText={setHallName}
                  placeholder="Enter hall name"
                  placeholderTextColor="#999"
                  className="border border-border rounded-lg p-3 text-foreground bg-background"
                  editable={!isLoading}
                />
              </View>

              {/* City */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">City</Text>
                <TextInput
                  value={city}
                  onChangeText={setCity}
                  placeholder="Enter city"
                  placeholderTextColor="#999"
                  className="border border-border rounded-lg p-3 text-foreground bg-background"
                  editable={!isLoading}
                />
              </View>

              {/* Location */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Location</Text>
                <TextInput
                  value={location}
                  onChangeText={setLocation}
                  placeholder="Enter location details"
                  placeholderTextColor="#999"
                  className="border border-border rounded-lg p-3 text-foreground bg-background"
                  editable={!isLoading}
                />
              </View>

              {/* Price Range */}
              <View className="flex-row gap-3">
                <View className="flex-1 gap-2">
                  <Text className="text-sm font-semibold text-foreground">Min Price</Text>
                  <TextInput
                    value={priceMin}
                    onChangeText={setPriceMin}
                    placeholder="₹"
                    placeholderTextColor="#999"
                    keyboardType="numeric"
                    className="border border-border rounded-lg p-3 text-foreground bg-background"
                    editable={!isLoading}
                  />
                </View>
                <View className="flex-1 gap-2">
                  <Text className="text-sm font-semibold text-foreground">Max Price</Text>
                  <TextInput
                    value={priceMax}
                    onChangeText={setPriceMax}
                    placeholder="₹"
                    placeholderTextColor="#999"
                    keyboardType="numeric"
                    className="border border-border rounded-lg p-3 text-foreground bg-background"
                    editable={!isLoading}
                  />
                </View>
              </View>

              {/* Capacity */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Capacity (guests)</Text>
                <TextInput
                  value={capacity}
                  onChangeText={setCapacity}
                  placeholder="Enter capacity"
                  placeholderTextColor="#999"
                  keyboardType="numeric"
                  className="border border-border rounded-lg p-3 text-foreground bg-background"
                  editable={!isLoading}
                />
              </View>

              {/* Description */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Description</Text>
                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Enter hall description"
                  placeholderTextColor="#999"
                  multiline
                  numberOfLines={3}
                  className="border border-border rounded-lg p-3 text-foreground bg-background"
                  editable={!isLoading}
                />
              </View>

              {/* Contact Details */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Phone</Text>
                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="Enter phone number"
                  placeholderTextColor="#999"
                  keyboardType="phone-pad"
                  className="border border-border rounded-lg p-3 text-foreground bg-background"
                  editable={!isLoading}
                />
              </View>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">WhatsApp</Text>
                <TextInput
                  value={whatsapp}
                  onChangeText={setWhatsapp}
                  placeholder="Enter WhatsApp number"
                  placeholderTextColor="#999"
                  keyboardType="phone-pad"
                  className="border border-border rounded-lg p-3 text-foreground bg-background"
                  editable={!isLoading}
                />
              </View>

              {/* Event Types */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Event Types</Text>
                <View className="flex-row flex-wrap gap-2">
                  {eventTypeOptions.map(type => (
                    <Pressable
                      key={type}
                      onPress={() => toggleEventType(type)}
                      disabled={isLoading}
                    >
                      <View
                        className={`px-3 py-2 rounded-full border ${
                          selectedEventTypes.includes(type)
                            ? 'bg-primary border-primary'
                            : 'bg-background border-border'
                        }`}
                      >
                        <Text
                          className={`text-xs font-medium capitalize ${
                            selectedEventTypes.includes(type)
                              ? 'text-background'
                              : 'text-foreground'
                          }`}
                        >
                          {type}
                        </Text>
                      </View>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Amenities */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">Amenities</Text>
                <View className="flex-row flex-wrap gap-2">
                  {amenityOptions.map(amenity => (
                    <Pressable
                      key={amenity}
                      onPress={() => toggleAmenity(amenity)}
                      disabled={isLoading}
                    >
                      <View
                        className={`px-3 py-2 rounded-full border ${
                          selectedAmenities.includes(amenity)
                            ? 'bg-primary border-primary'
                            : 'bg-background border-border'
                        }`}
                      >
                        <Text
                          className={`text-xs font-medium capitalize ${
                            selectedAmenities.includes(amenity)
                              ? 'text-background'
                              : 'text-foreground'
                          }`}
                        >
                          {amenity.replace('_', ' ')}
                        </Text>
                      </View>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Submit Button */}
              <Pressable
                onPress={handleAddHall}
                disabled={isLoading}
                style={({ pressed }) => [
                  {
                    opacity: pressed ? 0.8 : 1,
                    transform: pressed ? [{ scale: 0.97 }] : [{ scale: 1 }],
                  },
                ]}
              >
                <View className="bg-primary rounded-lg p-4 items-center">
                  <Text className="text-base font-semibold text-background">
                    {isLoading ? 'Saving...' : (editingHallId ? 'Update Hall' : 'Add Hall')}
                  </Text>
                </View>
              </Pressable>
            </View>
          )}

          {/* My Listings Section */}
          {!showForm && (
            <View className="gap-4 mt-2">
              <Text className="text-xl font-bold text-foreground">My Listings</Text>
              {isLoadingHalls ? (
                <Text className="text-muted">Loading your halls...</Text>
              ) : vendorHalls.length > 0 ? (
                <View className="gap-3">
                  {vendorHalls.map((hall: Hall) => (
                    <View key={hall.id} className="bg-surface rounded-lg p-4 border border-border flex-row justify-between items-center">
                      <View className="flex-1">
                        <Text className="text-lg font-bold text-foreground">{hall.name}</Text>
                        <Text className="text-sm text-muted">{hall.city} • {hall.capacity} guests</Text>
                      </View>
                      <Pressable 
                        onPress={() => handleEditHall(hall)}
                        className="bg-primary/20 px-3 py-2 rounded-lg"
                      >
                        <Text className="text-sm font-semibold text-primary">Edit</Text>
                      </Pressable>
                    </View>
                  ))}
                </View>
              ) : (
                <View className="bg-surface rounded-lg p-8 items-center border border-dashed border-border">
                  <Text className="text-muted text-center italic">
                    You haven't added any halls yet. Click "+ Add New Hall" to get started!
                  </Text>
                </View>
              )}
            </View>
          )}
        </View>

      </ScrollView>
    </ScreenContainer>
  );
}
