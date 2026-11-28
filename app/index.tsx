import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { ActionButton } from '../components/ActionButton';
import { Badge } from '../components/Badge';
import { BatteryCard } from '../components/BatteryCard';
import { Card } from '../components/Card';
import { ConnectionStatus } from '../components/ConnectionStatus';
import { Screen } from '../components/Screen';
import { SectionTitle } from '../components/SectionTitle';
import { modelTypeInfo } from '../constants/labels';
import { colors, spacing } from '../constants/theme';
import { DISCONNECTED_TEXT, hasAnyBatterySupport, hasAnyBatteryValue, UNSUPPORTED_TEXT } from '../services/readingStatus';
import { useActiveDevice, useDeviceStore } from '../store/useDeviceStore';
import type { BatterySlot } from '../types/device';

const GRID_ROWS: BatterySlot[][] = [
  ['left', 'right'],
  ['overall', 'case'],
];

/** Bu genişliğin altında pil kartları tek sütuna iner. */
const NARROW_BREAKPOINT = 340;

export default function DashboardScreen() {
  const device = useActiveDevice();
  const toggleConnection = useDeviceStore((s) => s.toggleConnection);
  const drainBattery = useDeviceStore((s) => s.drainBattery);
  const simulateSignalDrop = useDeviceStore((s) => s.simulateSignalDrop);
  const { width } = useWindowDimensions();
  const narrow = width < NARROW_BREAKPOINT;

  const model = modelTypeInfo[device.modelType];
  const batterySupported = hasAnyBatterySupport(device);
  const canDrain = device.isConnected && hasAnyBatteryValue(device);

  return (
    <Screen title="SonicControl" subtitle="Aktif kulaklık">
      <Card style={styles.hero}>
        <View style={styles.heroIcon}>
          <Ionicons name="headset" size={28} color={colors.accent} />
        </View>
        <View style={styles.heroBody}>
          <Text style={styles.deviceName} numberOfLines={2}>
            {device.name}
          </Text>
          <View style={styles.badgeRow}>
            <Badge label={model.label} tone={model.tone} icon="pricetag" />
            <Badge label="Mock cihaz" tone="warning" icon="flask" />
          </View>
          <ConnectionStatus device={device} />
        </View>
      </Card>

      <SectionTitle>Pil durumu</SectionTitle>
      {!batterySupported ? (
        <Card style={styles.notice}>
          <Ionicons name="information-circle" size={20} color={colors.textSecondary} />
          <Text style={styles.noticeText}>
            {UNSUPPORTED_TEXT} Bu cihaz yalnızca bağlantı durumunu bildiriyor; pil seviyesi gösterilemez.
          </Text>
        </Card>
      ) : null}
      {batterySupported && !device.isConnected ? (
        <Card style={styles.notice}>
          <Ionicons name="unlink" size={20} color={colors.danger} />
          <Text style={styles.noticeText}>{DISCONNECTED_TEXT} Gösterilen değerler son bilinen değerlerdir.</Text>
        </Card>
      ) : null}
      <View style={styles.grid}>
        {GRID_ROWS.map((row) => (
          <View key={row.join('-')} style={[styles.gridRow, narrow && styles.gridColumn]}>
            {row.map((slot) => (
              <BatteryCard key={slot} device={device} slot={slot} />
            ))}
          </View>
        ))}
      </View>

      <SectionTitle>Simülasyon</SectionTitle>
      <View style={styles.actions}>
        <ActionButton
          label={device.isConnected ? 'Bağlantıyı Kopar' : 'Bağla'}
          icon={device.isConnected ? 'unlink' : 'link'}
          variant={device.isConnected ? 'danger' : 'primary'}
          onPress={toggleConnection}
        />
        <ActionButton
          label="Pili %5 Düşür"
          icon="battery-dead"
          onPress={drainBattery}
          disabled={!canDrain}
          hint={canDrain ? undefined : 'Bağlı ve pil verisi olan bir cihaz gerekir'}
        />
        <ActionButton
          label="Anlık Kopma Simüle Et"
          icon="flash"
          onPress={simulateSignalDrop}
          disabled={!device.isConnected}
          hint={device.isConnected ? undefined : 'Önce cihazı bağlayın'}
        />
        {!canDrain && device.isConnected ? (
          <Text style={styles.helper}>Pil simülasyonu için cihazın en az bir pil değeri paylaşması gerekir.</Text>
        ) : null}
        {!device.isConnected ? (
          <Text style={styles.helper}>Pil ve kopma simülasyonları yalnızca bağlı cihazda çalışır.</Text>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', gap: spacing.lg, alignItems: 'flex-start' },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: colors.accentMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBody: { flex: 1, gap: spacing.sm },
  deviceName: { color: colors.textPrimary, fontSize: 22, fontWeight: '700' },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  notice: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  noticeText: { flex: 1, color: colors.textSecondary, fontSize: 13, lineHeight: 19 },
  grid: { gap: spacing.md },
  gridRow: { flexDirection: 'row', gap: spacing.md },
  gridColumn: { flexDirection: 'column' },
  actions: { gap: spacing.sm },
  helper: { color: colors.textMuted, fontSize: 12, textAlign: 'center' },
});
