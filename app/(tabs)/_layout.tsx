import React from 'react';
import { Tabs } from 'expo-router';
import { useTheme } from '@/theme/useTheme';
import { Icon } from '@/components/Icon';

export default function TabsLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.bgPrimary,
          borderTopColor: colors.borderTertiary,
          borderTopWidth: 0.5,
          // Höhere Bar, Inhalt nach oben rücken (mehr Platz unten unter Label)
          paddingTop: 10,
          paddingBottom: 24,
          height: 86,
        },
        tabBarActiveTintColor: colors.textPrimary,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarLabelStyle: { fontSize: 10, marginTop: 4, fontWeight: '500' },
        tabBarIconStyle: { marginTop: -2 },
        tabBarItemStyle: { paddingTop: 0, justifyContent: 'flex-start' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Übersicht',
          tabBarIcon: ({ color }) => <Icon name="grid" color={color} size={20} />,
        }}
      />
      <Tabs.Screen
        name="diskurs"
        options={{
          title: 'Diskurs',
          tabBarIcon: ({ color }) => <Icon name="speech" color={color} size={20} />,
        }}
      />
      <Tabs.Screen
        name="werkzeuge"
        options={{
          title: 'Werkzeuge',
          tabBarIcon: ({ color }) => <Icon name="tree" color={color} size={20} />,
        }}
      />
      <Tabs.Screen
        name="folgen"
        options={{
          title: 'Folgen',
          tabBarIcon: ({ color }) => <Icon name="heart" color={color} size={20} />,
        }}
      />
      <Tabs.Screen
        name="profil"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color }) => <Icon name="user" color={color} size={20} />,
        }}
      />
    </Tabs>
  );
}
