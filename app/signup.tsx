import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useAuth } from '@/lib/auth-context';

/**
 * Signup Screen - Register new user with role selection
 */
export default function SignupScreen() {
  const router = useRouter();
  const { signup } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<'user' | 'vendor'>('user');
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return false;
    }
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email');
      return false;
    }
    if (!email.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email');
      return false;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return false;
    }
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return false;
    }
    return true;
  };

  const handleSignup = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      await signup(email, password, name, selectedRole);
      Alert.alert('Success', 'Account created successfully!');
      router.replace('/');
    } catch (error: any) {
      Alert.alert('Signup Failed', error.message || 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 gap-6 justify-center">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Create Account</Text>
            <Text className="text-base text-muted">Join Samaroh today</Text>
          </View>

          {/* Name Input */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Full Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Enter your full name"
              placeholderTextColor="#999"
              className="border border-border rounded-lg p-3 text-foreground bg-surface"
              editable={!isLoading}
            />
          </View>

          {/* Email Input */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              placeholderTextColor="#999"
              keyboardType="email-address"
              autoCapitalize="none"
              className="border border-border rounded-lg p-3 text-foreground bg-surface"
              editable={!isLoading}
            />
          </View>

          {/* Password Input */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Password</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Enter password (min 6 characters)"
              placeholderTextColor="#999"
              secureTextEntry
              className="border border-border rounded-lg p-3 text-foreground bg-surface"
              editable={!isLoading}
            />
          </View>

          {/* Confirm Password Input */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Confirm Password</Text>
            <TextInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Confirm password"
              placeholderTextColor="#999"
              secureTextEntry
              className="border border-border rounded-lg p-3 text-foreground bg-surface"
              editable={!isLoading}
            />
          </View>

          {/* Role Selection */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">I am a</Text>
            <View className="flex-row gap-3">
              {/* User Role */}
              <Pressable
                onPress={() => setSelectedRole('user')}
                disabled={isLoading}
                style={({ pressed }) => [
                  {
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
                className="flex-1"
              >
                <View
                  className={`rounded-lg p-4 border-2 items-center ${
                    selectedRole === 'user'
                      ? 'bg-primary border-primary'
                      : 'bg-surface border-border'
                  }`}
                >
                  <Text
                    className={`text-lg font-bold ${
                      selectedRole === 'user' ? 'text-background' : 'text-foreground'
                    }`}
                  >
                    👤
                  </Text>
                  <Text
                    className={`text-sm font-semibold mt-2 ${
                      selectedRole === 'user' ? 'text-background' : 'text-foreground'
                    }`}
                  >
                    User
                  </Text>
                </View>
              </Pressable>

              {/* Vendor Role */}
              <Pressable
                onPress={() => setSelectedRole('vendor')}
                disabled={isLoading}
                style={({ pressed }) => [
                  {
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
                className="flex-1"
              >
                <View
                  className={`rounded-lg p-4 border-2 items-center ${
                    selectedRole === 'vendor'
                      ? 'bg-primary border-primary'
                      : 'bg-surface border-border'
                  }`}
                >
                  <Text
                    className={`text-lg font-bold ${
                      selectedRole === 'vendor' ? 'text-background' : 'text-foreground'
                    }`}
                  >
                    🏛️
                  </Text>
                  <Text
                    className={`text-sm font-semibold mt-2 ${
                      selectedRole === 'vendor' ? 'text-background' : 'text-foreground'
                    }`}
                  >
                    Vendor
                  </Text>
                </View>
              </Pressable>
            </View>
          </View>

          {/* Signup Button */}
          <Pressable
            onPress={handleSignup}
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
                {isLoading ? 'Creating Account...' : 'Create Account'}
              </Text>
            </View>
          </Pressable>

          {/* Login Link */}
          <View className="flex-row justify-center gap-2">
            <Text className="text-sm text-muted">Already have an account?</Text>
            <Pressable
              onPress={() => router.push('/login' as any)}
              disabled={isLoading}
            >
              <Text className="text-sm font-semibold text-primary">Login</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
