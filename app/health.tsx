import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { ActionButton } from '../components/ActionButton';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { EventList } from '../components/EventList';
import { Screen } from '../components/Screen';
import { SectionTitle } from '../components/SectionTitle';
import { healthInfo, toneColors } from '../constants/labels';
import { colors, radius, spacing } from '../constants/theme';
import { DISCONNECTED_TEXT, getRssiStatus, NOT_READ_TEXT } from '../services/readingStatus';
import { useActiveDevice, useActiveEvents, useDeviceStore } from '../store/useDeviceStore';

const formatDateTime = (ts: number | null) => {
  if (ts === null) return 'Hiç bağlanmadı';
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

export default function HealthScreen() {
  const device = useActiveDevice();
  const events = useActiveEvents();
  const simulateRssiChange = useDeviceStore((s) => s.simulateRssiChange);
  const simulateSignalDrop = useDeviceStore((s) => s.simulateSignalDrop);

  const health = healthInfo[device.connectionHealth];
  const hc = toneColors[health.tone];
  const rssi = getRssiStatus(device);

  return (
    <Screen title="Bağlantı Sağlığı" subtitle={device.name}>
      <Card style={styles.healthCard}>
        <View style={[styles.healthIcon, { backgroundColor: hc.bg }]}>
          <Ionicons name={health.icon} size={28} color={hc.fg} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.caption}>Kararlılık durumu</Text>
          <Text style={[styles.healthLabel, { color: hc.fg }]}>{health.label}</Text>
          {device.isConnected && !device.capabilities.rssi ? (
            <Text style={styles.note}>RSSI verisi olmadığı için yalnızca kopma geçmişine göre değerlendirildi.</Text>
          ) : null}
        </View>
      </Card>

      <View style={styles.statRow}>
        <Card style={styles.stat}>
          <Text style={styles.caption}>Beklenmeyen kopma</Text>
          <Text style={styles.statValue}>{device.disconnectCount}</Text>
        </Card>
        <Card style={styles.stat}>
          <Text style={styles.caption}>Son bağlantı</Text>
          <Text style={styles.statSmall}>{formatDateTime(device.lastConnectedAt)}</Text>
        </Card>
      </View>

      <Card style={styles.rssiCard}>
        <View style={styles.rssiHeader}>
          <Ionicons name="cellular" size={18} color={colors.textSecondary} />
          <Text style={styles.caption}>Sinyal gücü (RSSI)</Text>
        </View>
        {rssi.kind === 'value' ? (
          <View style={styles.rssiValueRow}>
            <Text style={styles.statValue}>{rssi.value}</Text>
            <Text style={styles.unit}>dBm</Text>
            {rssi.isSimulated ? <Badge label="Simülasyon" tone="warning" icon="flask" /> : null}
          </View>
        ) : (
          <Text style={styles.empty}>
            {rssi.kind === 'unsupported'
              ? 'RSSI desteklenmiyor. Bu kulaklık bu veriyi paylaşmıyor.'
              : rssi.kind === 'disconnected'
                ? DISCONNECTED_TEXT
                : NOT_READ_TEXT}
          </Text>
        )}
        <View style={styles.actions}>
          <ActionButton
            label="RSSI Değişimi Simüle Et"
            icon="swap-vertical"
            onPress={simulateRssiChange}
            disabled={rssi.kind === 'unsupported' || !device.isConnected}
          />
          <ActionButton
            label="Anlık Kopma Simüle Et"
            icon="flash"
            onPress={simulateSignalDrop}
            disabled={!device.isConnected}
          />
        </View>
      </Card>

      <SectionTitle>Olay geçmişi</SectionTitle>
      <EventList events={events} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  healthCard: { flexDirection: 'row', gap: spacing.lg, alignItems: 'center' },
  healthIcon: { width: 56, height: 56, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  healthLabel: { fontSize: 22, fontWeight: '700' },
  caption: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
  note: { color: colors.textMuted, fontSize: 12, lineHeight: 16, marginTop: spacing.xs },
  statRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  stat: { flexGrow: 1, flexBasis: 140, gap: spacing.xs },
  statValue: { color: colors.textPrimary, fontSize: 28, fontWeight: '700', fontVariant: ['tabular-nums'] },
  statSmall: { color: colors.textPrimary, fontSize: 15, fontWeight: '600', marginTop: spacing.xs },
  rssiCard: { gap: spacing.md },
  rssiHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  rssiValueRow: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: spacing.sm },
  unit: { color: colors.textSecondary, fontSize: 15 },
  empty: { color: colors.textMuted, fontSize: 13, lineHeight: 18 },
  actions: { gap: spacing.sm },
});
