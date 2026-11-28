import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Badge } from '../components/Badge';
import { ConnectionStatus } from '../components/ConnectionStatus';
import { Screen } from '../components/Screen';
import { SupportBadges } from '../components/SupportBadges';
import { modelTypeInfo } from '../constants/labels';
import { colors, radius, spacing } from '../constants/theme';
import { useDeviceStore } from '../store/useDeviceStore';
import type { HeadsetDevice } from '../types/device';

export default function DevicesScreen() {
  const order = useDeviceStore((s) => s.deviceOrder);
  const devices = useDeviceStore((s) => s.devices);
  const activeId = useDeviceStore((s) => s.activeDeviceId);
  const setActiveDevice = useDeviceStore((s) => s.setActiveDevice);

  return (
    <Screen title="Cihazlar" subtitle="Bir demo profili seçerek aktif cihazı değiştirin.">
      {order.map((id) => (
        <DeviceRow
          key={id}
          device={devices[id]}
          active={id === activeId}
          onPress={() => setActiveDevice(id)}
        />
      ))}
    </Screen>
  );
}

function DeviceRow({ device, active, onPress }: { device: HeadsetDevice; active: boolean; onPress: () => void }) {
  const model = modelTypeInfo[device.modelType];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={`${device.name}${active ? ', aktif cihaz' : ''}`}
      style={({ pressed }) => [styles.card, active && styles.cardActive, pressed && styles.pressed]}
    >
      <View style={styles.top}>
        <View style={[styles.icon, active && styles.iconActive]}>
          <Ionicons name="headset" size={22} color={active ? colors.background : colors.accent} />
        </View>
        <View style={styles.titleBox}>
          <Text style={styles.name} numberOfLines={1}>
            {device.name}
          </Text>
          <View style={styles.badgeRow}>
            <Badge label={model.label} tone={model.tone} />
            <Badge label="Mock" tone="warning" icon="flask" />
          </View>
        </View>
        {active ? (
          <Ionicons name="checkmark-circle" size={24} color={colors.accent} />
        ) : (
          <Ionicons name="ellipse-outline" size={24} color={colors.textMuted} />
        )}
      </View>
      <ConnectionStatus device={device} />
      <Text style={styles.caption}>Veri desteği</Text>
      <SupportBadges device={device} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardActive: { borderColor: colors.accent, backgroundColor: colors.cardElevated },
  pressed: { opacity: 0.85 },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.accentMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconActive: { backgroundColor: colors.accent },
  titleBox: { flex: 1, gap: spacing.xs },
  name: { color: colors.textPrimary, fontSize: 17, fontWeight: '600' },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  caption: { color: colors.textSecondary, fontSize: 12, fontWeight: '600', marginBottom: -spacing.xs },
});
