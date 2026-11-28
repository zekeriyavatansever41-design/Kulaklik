import Ionicons from '@expo/vector-icons/Ionicons';
import { DarkTheme, ThemeProvider } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import { StatusBar } from 'expo-status-bar';

import { colors } from '../constants/theme';

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.background,
    card: colors.card,
    primary: colors.accent,
    text: colors.textPrimary,
    border: colors.border,
  },
};

export default function RootLayout() {
  return (
    <ThemeProvider value={navTheme}>
      <StatusBar style="light" />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.accent,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarStyle: {
            backgroundColor: colors.card,
            borderTopColor: colors.border,
          },
          tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
          sceneStyle: { backgroundColor: colors.background },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Panel',
            tabBarIcon: ({ focused, size }) => (
              <Ionicons name="headset" size={size} color={focused ? colors.accent : colors.textMuted} />
            ),
          }}
        />
        <Tabs.Screen
          name="devices"
          options={{
            title: 'Cihazlar',
            tabBarIcon: ({ focused, size }) => (
              <Ionicons name="albums" size={size} color={focused ? colors.accent : colors.textMuted} />
            ),
          }}
        />
        <Tabs.Screen
          name="health"
          options={{
            title: 'Bağlantı',
            tabBarIcon: ({ focused, size }) => (
              <Ionicons name="pulse" size={size} color={focused ? colors.accent : colors.textMuted} />
            ),
          }}
        />
      </Tabs>
    </ThemeProvider>
  );
}
