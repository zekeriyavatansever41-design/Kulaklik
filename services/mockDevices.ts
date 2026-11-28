/**
 * Faz 1 — MOCK cihaz profilleri.
 *
 * Buradaki her değer SİMÜLASYONDUR; gerçek bir Bluetooth cihazından okunmamıştır.
 * Bütün okumalar `source: 'MOCK'` ile işaretlenir ve UI bunu açıkça gösterir.
 */
import type {
  BatteryReading,
  BatterySlot,
  DeviceCapabilities,
  HeadsetDevice,
} from '../types/device';

/** RSSI simülasyonu için profil parametreleri (yalnızca mock cihazlar). */
export interface RssiSimulationProfile {
  /** Ortalama sinyal seviyesi (dBm). */
  baseRssi: number;
  /** Ortalamadan ± sapma miktarı (dBm). */
  jitter: number;
}

export const MOCK_DEVICE_IDS = {
  FULL_SUPPORT: 'mock-propods-max',
  GENERIC_CLONE: 'mock-tws-i12',
  AUDIO_ONLY: 'mock-classic-bt',
  UNSTABLE: 'mock-buds-lite',
} as const;

/** Desteklenmeyen slot: değer yok, kaynak bilinmiyor. */
const unsupported = (): BatteryReading => ({
  value: null,
  source: 'UNKNOWN',
  updatedAt: null,
  confidence: 'UNKNOWN',
});

/** Desteklenen ama henüz okunmamış slot. */
const notYetRead = (): BatteryReading => ({
  value: null,
  source: 'MOCK',
  updatedAt: null,
  confidence: 'UNKNOWN',
});

const mockReading = (
  value: number,
  now: number,
  confidence: BatteryReading['confidence'] = 'VERIFIED',
): BatteryReading => ({ value, source: 'MOCK', updatedAt: now, confidence });

const caps = (
  battery: Partial<Record<BatterySlot, boolean>>,
  rssi: boolean,
): DeviceCapabilities => ({
  battery: {
    left: battery.left ?? false,
    right: battery.right ?? false,
    case: battery.case ?? false,
    overall: battery.overall ?? false,
  },
  rssi,
});

export function createMockDevices(now: number): HeadsetDevice[] {
  return [
    // A — Full Support: sol/sağ/kutu ve RSSI. Genel pil ayrıca raporlanmaz.
    {
      id: MOCK_DEVICE_IDS.FULL_SUPPORT,
      name: 'ProPods Max',
      modelType: 'ORIGINAL',
      dataSource: 'MOCK',
      capabilities: caps({ left: true, right: true, case: true }, true),
      isConnected: true,
      battery: {
        left: mockReading(85, now),
        right: mockReading(92, now),
        case: mockReading(68, now),
        overall: unsupported(),
      },
      rssi: -48,
      connectionHealth: 'EXCELLENT',
      disconnectCount: 0,
      lastConnectedAt: now,
    },
    // B — Generic Clone: yalnızca genel pil, doğrulanmamış. RSSI yok.
    {
      id: MOCK_DEVICE_IDS.GENERIC_CLONE,
      name: 'TWS-i12',
      modelType: 'CLONE',
      dataSource: 'MOCK',
      capabilities: caps({ overall: true }, false),
      isConnected: true,
      battery: {
        left: unsupported(),
        right: unsupported(),
        case: unsupported(),
        overall: mockReading(76, now, 'UNVERIFIED'),
      },
      rssi: null,
      connectionHealth: 'GOOD',
      disconnectCount: 0,
      lastConnectedAt: now,
    },
    // C — Audio Only: hiçbir pil verisi ve RSSI yok, yalnızca bağlantı durumu.
    {
      id: MOCK_DEVICE_IDS.AUDIO_ONLY,
      name: 'Classic BT Headset',
      modelType: 'GENERIC',
      dataSource: 'MOCK',
      capabilities: caps({}, false),
      isConnected: true,
      battery: {
        left: unsupported(),
        right: unsupported(),
        case: unsupported(),
        overall: unsupported(),
      },
      rssi: null,
      connectionHealth: 'GOOD',
      disconnectCount: 0,
      lastConnectedAt: now,
    },
    // D — Unstable: sık kopuyor, RSSI dalgalı. Kutu pili destekleniyor ama henüz okunmadı.
    {
      id: MOCK_DEVICE_IDS.UNSTABLE,
      name: 'Buds Lite',
      modelType: 'GENERIC',
      dataSource: 'MOCK',
      capabilities: caps({ left: true, right: true, case: true }, true),
      isConnected: true,
      battery: {
        left: mockReading(54, now, 'UNVERIFIED'),
        right: mockReading(61, now, 'UNVERIFIED'),
        case: notYetRead(),
        overall: unsupported(),
      },
      rssi: -79,
      connectionHealth: 'UNSTABLE',
      disconnectCount: 7,
      lastConnectedAt: now,
    },
  ];
}

export const RSSI_SIMULATION_PROFILES: Record<string, RssiSimulationProfile> = {
  [MOCK_DEVICE_IDS.FULL_SUPPORT]: { baseRssi: -50, jitter: 6 },
  [MOCK_DEVICE_IDS.UNSTABLE]: { baseRssi: -76, jitter: 16 },
};
