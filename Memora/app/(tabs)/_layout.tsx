import { Tabs } from 'expo-router';
import { useColorScheme } from 'react-native';
import React from 'react';
import { View, Text, Image } from 'react-native';

const TabBarIcon = ({ focused, name, size = 26 }: { focused: boolean; name: string; size?: number }) => {
  const color = focused ? '#FF0000' : '#999999';
  return (
    <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: size, color, fontWeight: focused ? '700' : '400' }}>{name}</Text>
    </View>
  );
};

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#FF0000',
        tabBarInactiveTintColor: '#999999',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E0E0E0',
          height: 64,
          paddingBottom: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Наборы',
          tabBarIcon: ({ focused }) => <TabBarIcon focused={focused} name="📚" />,
        }}
      />
      <Tabs.Screen
        name="folders"
        options={{
          title: 'Папки',
          tabBarIcon: ({ focused }) => <TabBarIcon focused={focused} name="📁" />,
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: 'Создать',
          tabBarIcon: ({ focused }) => <TabBarIcon focused={focused} name="➕" />,
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: 'Статистика',
          tabBarIcon: ({ focused }) => <TabBarIcon focused={focused} name="📊" />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Настройки',
          tabBarIcon: ({ focused }) => <TabBarIcon focused={focused} name="⚙️" />,
        }}
      />
    </Tabs>
  );
}