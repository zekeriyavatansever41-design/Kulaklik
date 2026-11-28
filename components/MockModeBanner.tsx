import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '../constants/theme';

/** Faz 1'de her ekranda görünür: veriler gerçek Bluetooth verisi değildir. */
export function MockModeBanner() {
  return (
    <View style={styles.banner} accessibilityRole="text">
      <Ionicons name="flask" size={14} color={colors.warning} />
      <Text style={styles.title}>MOCK / DEMO MODE</Text>
      <Text style={styles.sub} numberOfLines={2}>
        Gerçek Bluetooth bağlantısı yok; tüm veriler simülasyondur.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.warningMuted,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  title: { color: colors.warning, fontSize: 12, fontWeight: '800', letterSpacing: 0.8 },
  sub: { color: colors.textSecondary, fontSize: 12, flexShrink: 1 },
});
