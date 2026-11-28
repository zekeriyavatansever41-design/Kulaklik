import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text } from 'react-native';

import type { IconName } from '../constants/labels';
import { colors, radius, spacing } from '../constants/theme';

interface Props {
  label: string;
  icon: IconName;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
  hint?: string;
}

export function ActionButton({ label, icon, onPress, disabled, variant = 'secondary', hint }: Props) {
  const palette = variantColors[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: palette.bg, borderColor: palette.border },
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Ionicons name={icon} size={18} color={palette.fg} />
      <Text style={[styles.label, { color: palette.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const variantColors = {
  primary: { bg: colors.accent, fg: colors.background, border: colors.accent },
  secondary: { bg: colors.cardElevated, fg: colors.textPrimary, border: colors.border },
  danger: { bg: colors.dangerMuted, fg: colors.danger, border: colors.dangerMuted },
} as const;

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  label: { fontSize: 15, fontWeight: '600', flexShrink: 1 },
  pressed: { opacity: 0.8, transform: [{ scale: 0.99 }] },
  disabled: { opacity: 0.4 },
});
