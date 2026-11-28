import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import type { IconName } from '../constants/labels';
import { batteryColor, colors, radius, spacing } from '../constants/theme';
import { SLOT_LABELS } from '../services/deviceSimulation';
import { getBatteryStatus, NOT_READ_TEXT, UNSUPPORTED_TEXT } from '../services/readingStatus';
import type { BatterySlot, HeadsetDevice } from '../types/device';
import { Badge } from './Badge';
import { Card } from './Card';

const SLOT_ICONS: Record<BatterySlot, IconName> = {
  left: 'ear-outline',
  right: 'ear-outline',
  case: 'cube-outline',
  overall: 'battery-half-outline',
};

interface Props {
  device: HeadsetDevice;
  slot: BatterySlot;
}

export function BatteryCard({ device, slot }: Props) {
  const status = getBatteryStatus(device, slot);
  const label = SLOT_LABELS[slot];

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Ionicons
          name={SLOT_ICONS[slot]}
          size={16}
          color={colors.textSecondary}
          style={slot === 'left' ? styles.mirrored : undefined}
        />
        <Text style={styles.label} numberOfLines={1}>
          {label}
        </Text>
      </View>

      {status.kind === 'value' ? (
        <>
          <Text
            style={[styles.value, { color: status.isStale ? colors.textSecondary : colors.textPrimary }]}
            accessibilityLabel={`${label} pil yüzde ${status.value}`}
          >
            %{status.value}
          </Text>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                {
                  width: `${status.value}%`,
                  backgroundColor: status.isStale ? colors.textMuted : batteryColor(status.value),
                },
              ]}
            />
          </View>
          <View style={styles.badges}>
            <Badge label="MOCK" tone="warning" />
            {status.reading.confidence === 'UNVERIFIED' ? (
              <Badge label="Doğrulanmamış" tone="neutral" />
            ) : null}
            {status.isStale ? <Badge label="Son bilinen" tone="danger" /> : null}
          </View>
        </>
      ) : (
        <View style={styles.emptyBox}>
          <Ionicons
            name={status.kind === 'unsupported' ? 'remove-circle-outline' : 'hourglass-outline'}
            size={18}
            color={colors.textMuted}
          />
          <Text style={styles.emptyText}>
            {status.kind === 'unsupported' ? UNSUPPORTED_TEXT : NOT_READ_TEXT}
          </Text>
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, gap: spacing.sm, minHeight: 132 },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  mirrored: { transform: [{ scaleX: -1 }] },
  label: { color: colors.textSecondary, fontSize: 13, fontWeight: '600', flexShrink: 1 },
  value: { fontSize: 28, fontWeight: '700' },
  track: { height: 6, borderRadius: radius.pill, backgroundColor: colors.cardElevated, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  emptyBox: { flex: 1, gap: spacing.xs, justifyContent: 'center' },
  emptyText: { color: colors.textMuted, fontSize: 12, lineHeight: 16 },
});
