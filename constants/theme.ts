export const colors = {
  background: '#0B0F17',
  card: '#151C2C',
  cardElevated: '#1C2539',
  border: '#232D42',
  accent: '#38BDF8',
  accentMuted: 'rgba(56, 189, 248, 0.14)',
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  success: '#34D399',
  successMuted: 'rgba(52, 211, 153, 0.14)',
  warning: '#FBBF24',
  warningMuted: 'rgba(251, 191, 36, 0.14)',
  danger: '#F87171',
  dangerMuted: 'rgba(248, 113, 113, 0.14)',
  neutralMuted: 'rgba(148, 163, 184, 0.12)',
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 8, md: 12, lg: 18, pill: 999 } as const;

export const font = {
  title: { fontSize: 26, fontWeight: '700' as const, color: colors.textPrimary },
  heading: { fontSize: 17, fontWeight: '600' as const, color: colors.textPrimary },
  body: { fontSize: 14, color: colors.textPrimary },
  caption: { fontSize: 12, color: colors.textSecondary },
};

/** Pil yüzdesine göre gösterge rengi. */
export function batteryColor(value: number): string {
  if (value <= 20) return colors.danger;
  if (value <= 40) return colors.warning;
  return colors.success;
}
