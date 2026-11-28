import type { ComponentProps } from 'react';
import type Ionicons from '@expo/vector-icons/Ionicons';

import type { ConnectionEventType, ConnectionHealth, ModelType } from '../types/device';
import { colors } from './theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];
export type Tone = 'accent' | 'success' | 'warning' | 'danger' | 'neutral';

export const toneColors: Record<Tone, { fg: string; bg: string }> = {
  accent: { fg: colors.accent, bg: colors.accentMuted },
  success: { fg: colors.success, bg: colors.successMuted },
  warning: { fg: colors.warning, bg: colors.warningMuted },
  danger: { fg: colors.danger, bg: colors.dangerMuted },
  neutral: { fg: colors.textSecondary, bg: colors.neutralMuted },
};

export const modelTypeInfo: Record<ModelType, { label: string; tone: Tone }> = {
  ORIGINAL: { label: 'Orijinal', tone: 'accent' },
  CLONE: { label: 'Klon', tone: 'warning' },
  GENERIC: { label: 'Jenerik', tone: 'neutral' },
};

export const healthInfo: Record<ConnectionHealth, { label: string; tone: Tone; icon: IconName }> = {
  EXCELLENT: { label: 'Mükemmel', tone: 'success', icon: 'shield-checkmark' },
  GOOD: { label: 'İyi', tone: 'accent', icon: 'checkmark-circle' },
  UNSTABLE: { label: 'Kararsız', tone: 'warning', icon: 'warning' },
  DISCONNECTED: { label: 'Bağlı değil', tone: 'danger', icon: 'close-circle' },
};

export const eventInfo: Record<ConnectionEventType, { label: string; tone: Tone; icon: IconName }> = {
  CONNECTED: { label: 'Bağlandı', tone: 'success', icon: 'link' },
  DISCONNECTED: { label: 'Bağlantı kesildi', tone: 'danger', icon: 'unlink' },
  SIGNAL_DROP: { label: 'Anlık kopma', tone: 'warning', icon: 'flash' },
  BATTERY_UPDATED: { label: 'Pil güncellendi', tone: 'accent', icon: 'battery-half' },
  RSSI_UPDATED: { label: 'RSSI güncellendi', tone: 'neutral', icon: 'cellular' },
};
