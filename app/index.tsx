import React, { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/lib/auth-context';
import { ScreenContainer } from '@/components/screen-container';

/**
 * Root index screen - handles role-based navigation
 * Redirects users to appropriate screens based on auth state and role
 */
export default function RootScreen() {
  const router = useRouter();
  const { user, isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isLoading) return;

    // Not authenticated - go to login
    if (!isAuthenticated) {
      router.replace('/login' as any);
      return;
    }

    // Authenticated - route based on role
    if (user?.role === 'vendor') {
      router.replace('/vendor-dashboard' as any);
    } else {
      // User role - go to home/browsing screens
      router.replace('/(tabs)');
    }
  }, [isLoading, isAuthenticated, user?.role, router]);

  return (
    <ScreenContainer className="items-center justify-center">
      <View className="gap-4">
        <ActivityIndicator size="large" color="#D4A574" />
      </View>
    </ScreenContainer>
  );
}
