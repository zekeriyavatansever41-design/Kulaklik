/**
 * SonicControl — Tek doğruluk kaynağı (Single Source of Truth).
 *
 * Bütün cihaz, pil ve bağlantı verisinin şekli YALNIZCA burada tanımlanır.
 * Gelecekte gerçek Bluetooth verisi geldiğinde ekranlar yeniden yazılmaz;
 * `services/` altına ham veriyi bu tiplere dönüştüren adaptörler eklenir.
 *
 * Veri dürüstlüğü kuralı: bilinmeyen değer `null` kalır. `null` asla 0, 100
 * veya tahmini bir sayıya dönüştürülmez.
 */

/** Bir verinin nereden geldiği. Faz 1'de tüm veriler `MOCK`'tur. */
export type DataSource = 'MOCK' | 'BLE_GATT' | 'BLE_ADVERTISEMENT' | 'UNKNOWN';

/** Okunan değerin güvenilirliği. */
export type ReadingConfidence = 'VERIFIED' | 'UNVERIFIED' | 'UNKNOWN';

export interface BatteryReading {
  /** 0–100 arası yüzde. Bilinmiyorsa veya desteklenmiyorsa `null`. */
  value: number | null;
  source: DataSource;
  /** Son okunma zamanı (epoch ms). Hiç okunmadıysa `null`. */
  updatedAt: number | null;
  confidence: ReadingConfidence;
}

export type BatterySlot = 'left' | 'right' | 'case' | 'overall';

export type ModelType = 'ORIGINAL' | 'CLONE' | 'GENERIC';

export type ConnectionHealth = 'EXCELLENT' | 'GOOD' | 'UNSTABLE' | 'DISCONNECTED';

/**
 * Cihazın hangi veriyi paylaşabildiği.
 *
 * Bu alan, iki farklı `null` durumunu birbirinden ayırmak için vardır:
 * - capability `false` + değer `null` → "Bu kulaklık bu veriyi paylaşmıyor."
 * - capability `true`  + değer `null` → "Henüz veri alınmadı."
 */
export interface DeviceCapabilities {
  battery: Record<BatterySlot, boolean>;
  rssi: boolean;
}

export interface HeadsetDevice {
  id: string;
  name: string;
  modelType: ModelType;
  /** Cihaz verisinin genel kaynağı. `MOCK` ise UI demo olduğunu belirtir. */
  dataSource: DataSource;
  capabilities: DeviceCapabilities;
  isConnected: boolean;
  battery: Record<BatterySlot, BatteryReading>;
  /** dBm. Desteklenmiyorsa, okunmadıysa veya bağlantı yoksa `null`. */
  rssi: number | null;
  connectionHealth: ConnectionHealth;
  /** Beklenmeyen (kullanıcı tarafından başlatılmayan) bağlantı kopması sayısı. */
  disconnectCount: number;
  /** Son başarılı bağlantı zamanı (epoch ms). Hiç bağlanmadıysa `null`. */
  lastConnectedAt: number | null;
}

export type ConnectionEventType =
  | 'CONNECTED'
  | 'DISCONNECTED'
  | 'SIGNAL_DROP'
  | 'BATTERY_UPDATED'
  | 'RSSI_UPDATED';

export interface ConnectionEvent {
  id: string;
  deviceId: string;
  timestamp: number;
  type: ConnectionEventType;
  description: string;
}

export const BATTERY_SLOTS: readonly BatterySlot[] = ['left', 'right', 'case', 'overall'];
