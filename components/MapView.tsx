import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ActivityIndicator } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import type { Hall, UserLocation } from '@/types';
import { LocationService } from '@/lib/location-service';

interface MapViewProps {
  halls: Hall[];
  selectedHallId?: string;
  onMarkerPress: (hallId: string) => void;
  showUserLocation?: boolean;
}

/**
 * MapView component for displaying halls on a map with markers
 */
export function HallMapView({
  halls,
  selectedHallId,
  onMarkerPress,
  showUserLocation = false,
}: MapViewProps) {
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(showUserLocation);
  const mapRef = React.useRef<MapView>(null);

  // Get user location on mount
  useEffect(() => {
    if (showUserLocation) {
      getUserLocation();
    }
  }, [showUserLocation]);

  const getUserLocation = async () => {
    setIsLoadingLocation(true);
    try {
      const location = await LocationService.getCurrentLocation();
      setUserLocation(location);
    } catch (error) {
      console.error('Error getting user location:', error);
    } finally {
      setIsLoadingLocation(false);
    }
  };

  // Calculate initial region based on halls or user location
  const getInitialRegion = () => {
    if (userLocation) {
      return {
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        latitudeDelta: 0.1,
        longitudeDelta: 0.1,
      };
    }

    if (halls.length === 0) {
      // Default to India center
      return {
        latitude: 20.5937,
        longitude: 78.9629,
        latitudeDelta: 10,
        longitudeDelta: 10,
      };
    }

    // Calculate bounds from halls
    const lats = halls.map(h => h.latitude);
    const lons = halls.map(h => h.longitude);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLon = Math.min(...lons);
    const maxLon = Math.max(...lons);

    const centerLat = (minLat + maxLat) / 2;
    const centerLon = (minLon + maxLon) / 2;
    const latDelta = (maxLat - minLat) * 1.2;
    const lonDelta = (maxLon - minLon) * 1.2;

    return {
      latitude: centerLat,
      longitude: centerLon,
      latitudeDelta: Math.max(latDelta, 0.1),
      longitudeDelta: Math.max(lonDelta, 0.1),
    };
  };

  // Focus on selected hall
  useEffect(() => {
    if (selectedHallId && mapRef.current) {
      const selectedHall = halls.find(h => h.id === selectedHallId);
      if (selectedHall) {
        mapRef.current.animateToRegion(
          {
            latitude: selectedHall.latitude,
            longitude: selectedHall.longitude,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          },
          500
        );
      }
    }
  }, [selectedHallId, halls]);

  return (
    <View className="flex-1 relative">
      {isLoadingLocation && (
        <View className="absolute top-4 left-4 bg-surface rounded-lg p-3 z-10 flex-row gap-2 items-center">
          <ActivityIndicator size="small" color="#0a7ea4" />
          <Text className="text-sm text-foreground">Getting location...</Text>
        </View>
      )}

      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        initialRegion={getInitialRegion()}
        className="flex-1"
        showsUserLocation={showUserLocation}
        followsUserLocation={false}
        zoomEnabled
        scrollEnabled
        rotateEnabled
        pitchEnabled
      >
        {/* User location marker */}
        {userLocation && showUserLocation && (
          <Marker
            coordinate={{
              latitude: userLocation.latitude,
              longitude: userLocation.longitude,
            }}
            title="Your Location"
            pinColor="blue"
          />
        )}

        {/* Hall markers */}
        {halls.map(hall => (
          <Marker
            key={hall.id}
            coordinate={{
              latitude: hall.latitude,
              longitude: hall.longitude,
            }}
            title={hall.name}
            description={`₹${(hall.priceMin / 100000).toFixed(1)}L - ₹${(hall.priceMax / 100000).toFixed(1)}L`}
            onPress={() => onMarkerPress(hall.id)}
            pinColor={selectedHallId === hall.id ? '#0a7ea4' : '#FF6B6B'}
          />
        ))}
      </MapView>

      {/* Refresh location button */}
      {showUserLocation && (
        <Pressable
          onPress={getUserLocation}
          disabled={isLoadingLocation}
          style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
          className="absolute bottom-4 right-4 bg-primary rounded-full p-3"
        >
          <Text className="text-lg">📍</Text>
        </Pressable>
      )}
    </View>
  );
}
