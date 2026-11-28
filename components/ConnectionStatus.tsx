import { StyleSheet, Text, View } from 'react-native';

import { healthInfo, toneColors } from '../constants/labels';
import { radius, spacing } from '../constants/theme';
import type { HeadsetDevice } from '../types/device';

export function ConnectionStatus({ device }: { device: HeadsetDevice }) {
  const tone = device.isConnected ? 'success' : 'danger';
  const c = toneColors[tone];
  return (
    <View style={[styles.pill, { backgroundColor: c.bg }]}>
      <View style={[styles.dot, { backgroundColor: c.fg }]} />
      <Text style={[styles.text, { color: c.fg }]} numberOfLines={1}>
        {device.isConnected ? 'Bağlı' : 'Bağlı değil'}
        {device.isConnected ? ` · ${healthInfo[device.connectionHealth].label}` : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  text: { fontSize: 13, fontWeight: '600' },
});
