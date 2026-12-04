import { Stack } from 'expo-router';
import { Providers } from '@/store/Providers';
import { useColorScheme } from 'react-native';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <Providers>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#FFFFFF' },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ presentation: 'modal' }} />
        <Stack.Screen name="set/[id]" />
        <Stack.Screen name="study/flashcards/[setId]" />
        <Stack.Screen name="study/learn/[setId]" />
        <Stack.Screen name="create-set" />
        <Stack.Screen name="edit-set/[id]" />
        <Stack.Screen name="folder/[id]" />
      </Stack>
    </Providers>
  );
}