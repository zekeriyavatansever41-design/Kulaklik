import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { type IconName, type Tone, toneColors } from '../constants/labels';
import { radius, spacing } from '../constants/theme';

interface Props {
  label: string;
  tone?: Tone;
  icon?: IconName;
}

export function Badge({ label, tone = 'neutral', icon }: Props) {
  const c = toneColors[tone];
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      {icon ? <Ionicons name={icon} size={12} color={c.fg} /> : null}
      <Text style={[styles.text, { color: c.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    maxWidth: '100%',
  },
  text: { fontSize: 11, fontWeight: '600', letterSpacing: 0.3, flexShrink: 1 },
});
