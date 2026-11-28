import { StyleSheet, View } from 'react-native';

import { spacing } from '../constants/theme';
import { BATTERY_SLOTS, type HeadsetDevice } from '../types/device';
import { SLOT_LABELS } from '../services/deviceSimulation';
import { Badge } from './Badge';

/** Cihazın hangi verileri paylaştığını tek tek gösterir. */
export function SupportBadges({ device }: { device: HeadsetDevice }) {
  return (
    <View style={styles.row}>
      {BATTERY_SLOTS.map((slot) => {
        const ok = device.capabilities.battery[slot];
        return (
          <Badge
            key={slot}
            label={`${SLOT_LABELS[slot]} pil`}
            tone={ok ? 'success' : 'neutral'}
            icon={ok ? 'checkmark' : 'close'}
          />
        );
      })}
      <Badge
        label="RSSI"
        tone={device.capabilities.rssi ? 'success' : 'neutral'}
        icon={device.capabilities.rssi ? 'checkmark' : 'close'}
      />
      <Badge label="Bağlantı durumu" tone="success" icon="checkmark" />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
});
