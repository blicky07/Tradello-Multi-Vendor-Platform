import { Stack } from 'expo-router';
import { useEffect } from 'react';
import 'react-native-url-polyfill/auto';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="roleSelection" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(seller)" />
    </Stack>
  );
}