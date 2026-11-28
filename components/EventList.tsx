import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { eventInfo, toneColors } from '../constants/labels';
import { colors, radius, spacing } from '../constants/theme';
import type { ConnectionEvent } from '../types/device';
import { Card } from './Card';

const formatTime = (ts: number) => {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

export function EventList({ events }: { events: ConnectionEvent[] }) {
  if (events.length === 0) {
    return (
      <Card>
        <Text style={styles.empty}>Henüz olay kaydı yok.</Text>
      </Card>
    );
  }
  return (
    <Card style={styles.list}>
      {events.map((event, i) => {
        const info = eventInfo[event.type];
        const c = toneColors[info.tone];
        return (
          <View key={event.id} style={[styles.row, i > 0 && styles.divider]}>
            <View style={[styles.icon, { backgroundColor: c.bg }]}>
              <Ionicons name={info.icon} size={16} color={c.fg} />
            </View>
            <View style={styles.body}>
              <View style={styles.titleRow}>
                <Text style={styles.title} numberOfLines={1}>
                  {info.label}
                </Text>
                <Text style={styles.time}>{formatTime(event.timestamp)}</Text>
              </View>
              <Text style={styles.desc}>{event.description}</Text>
            </View>
          </View>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  list: { paddingVertical: spacing.xs },
  row: { flexDirection: 'row', gap: spacing.md, paddingVertical: spacing.md },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  icon: { width: 32, height: 32, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  title: { color: colors.textPrimary, fontSize: 14, fontWeight: '600', flexShrink: 1 },
  time: { color: colors.textMuted, fontSize: 12, fontVariant: ['tabular-nums'] },
  desc: { color: colors.textSecondary, fontSize: 12, lineHeight: 17 },
  empty: { color: colors.textSecondary, fontSize: 13 },
});
