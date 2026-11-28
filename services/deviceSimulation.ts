/**
 * Faz 1 — saf (yan etkisiz) simülasyon fonksiyonları.
 *
 * Store bu fonksiyonları çağırır; UI hiçbir zaman doğrudan çağırmaz.
 * Her fonksiyon yalnızca `dataSource === 'MOCK'` cihazlarda çalışır;
 * diğer durumlarda `null` döner (değişiklik yok, olay yok).
 */
import type {
  BatteryReading,
  ConnectionEventType,
  ConnectionHealth,
  HeadsetDevice,
} from '../types/device';
import { BATTERY_SLOTS } from '../types/device';
import { RSSI_SIMULATION_PROFILES } from './mockDevices';

export const BATTERY_DRAIN_STEP = 5;
/** Bu sayıya ulaşan kopma geçmişi bağlantıyı "UNSTABLE" yapar. */
export const UNSTABLE_DISCONNECT_THRESHOLD = 5;
export const RSSI_MIN = -100;
export const RSSI_MAX = -30;
/** Anlık kopma sırasında sinyalin düştüğü ek miktar (dBm). */
const SIGNAL_DROP_PENALTY = 12;

export interface SimulationContext {
  now: number;
  /** [0, 1) aralığında sayı üretir. Testlerde deterministik verilir. */
  random: () => number;
}

export interface SimulationResult {
  device: HeadsetDevice;
  event: { type: ConnectionEventType; description: string };
}

export const isSimulatable = (device: HeadsetDevice): boolean => device.dataSource === 'MOCK';

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/**
 * Bağlantı sağlığını yalnızca bilinen verilerden türetir.
 * RSSI bilinmiyorsa sinyal kalitesi hakkında "EXCELLENT" iddia edilmez.
 */
export function deriveConnectionHealth(
  device: Pick<HeadsetDevice, 'isConnected' | 'rssi' | 'disconnectCount'>,
): ConnectionHealth {
  if (!device.isConnected) return 'DISCONNECTED';
  if (device.disconnectCount >= UNSTABLE_DISCONNECT_THRESHOLD) return 'UNSTABLE';
  if (device.rssi === null) return 'GOOD';
  if (device.rssi >= -60) return 'EXCELLENT';
  if (device.rssi >= -75) return 'GOOD';
  return 'UNSTABLE';
}

function sampleRssi(device: HeadsetDevice, random: () => number): number | null {
  if (!device.capabilities.rssi) return null;
  const profile = RSSI_SIMULATION_PROFILES[device.id];
  if (!profile) return null;
  const offset = (random() * 2 - 1) * profile.jitter;
  return Math.round(clamp(profile.baseRssi + offset, RSSI_MIN, RSSI_MAX));
}

export function drainBattery(
  device: HeadsetDevice,
  ctx: SimulationContext,
  step: number = BATTERY_DRAIN_STEP,
): SimulationResult | null {
  if (!isSimulatable(device) || !device.isConnected) return null;

  const battery = { ...device.battery };
  const changed: string[] = [];
  for (const slot of BATTERY_SLOTS) {
    const reading = battery[slot];
    // null değerlere dokunulmaz: bilinmeyen değer uydurulmaz.
    if (reading.value === null) continue;
    const next: BatteryReading = {
      ...reading,
      value: Math.max(0, reading.value - step),
      updatedAt: ctx.now,
    };
    battery[slot] = next;
    changed.push(`${SLOT_LABELS[slot]} %${next.value}`);
  }
  if (changed.length === 0) return null;

  return {
    device: { ...device, battery },
    event: {
      type: 'BATTERY_UPDATED',
      description: `Pil %${step} düşürüldü (simülasyon): ${changed.join(', ')}`,
    },
  };
}

export function disconnect(device: HeadsetDevice): SimulationResult | null {
  if (!isSimulatable(device) || !device.isConnected) return null;
  return {
    device: { ...device, isConnected: false, rssi: null, connectionHealth: 'DISCONNECTED' },
    event: { type: 'DISCONNECTED', description: 'Bağlantı kullanıcı tarafından kesildi (simülasyon).' },
  };
}

export function reconnect(device: HeadsetDevice, ctx: SimulationContext): SimulationResult | null {
  if (!isSimulatable(device) || device.isConnected) return null;
  const rssi = sampleRssi(device, ctx.random);
  const next: HeadsetDevice = { ...device, isConnected: true, rssi, lastConnectedAt: ctx.now };
  next.connectionHealth = deriveConnectionHealth(next);
  return {
    device: next,
    event: { type: 'CONNECTED', description: 'Cihaz yeniden bağlandı (simülasyon).' },
  };
}

/** Anlık kopma: bağlantı kısa süre düşer ve kendiliğinden geri gelir. */
export function signalDrop(device: HeadsetDevice, ctx: SimulationContext): SimulationResult | null {
  if (!isSimulatable(device) || !device.isConnected) return null;
  const sampled = sampleRssi(device, ctx.random);
  const rssi = sampled === null ? null : clamp(sampled - SIGNAL_DROP_PENALTY, RSSI_MIN, RSSI_MAX);
  const next: HeadsetDevice = {
    ...device,
    rssi,
    disconnectCount: device.disconnectCount + 1,
    lastConnectedAt: ctx.now,
  };
  next.connectionHealth = deriveConnectionHealth(next);
  return {
    device: next,
    event: {
      type: 'SIGNAL_DROP',
      description: `Anlık bağlantı kopması; bağlantı yeniden kuruldu (simülasyon). Toplam kopma: ${next.disconnectCount}`,
    },
  };
}

export function fluctuateRssi(device: HeadsetDevice, ctx: SimulationContext): SimulationResult | null {
  if (!isSimulatable(device) || !device.isConnected) return null;
  const rssi = sampleRssi(device, ctx.random);
  if (rssi === null) return null;
  const next: HeadsetDevice = { ...device, rssi };
  next.connectionHealth = deriveConnectionHealth(next);
  return {
    device: next,
    event: { type: 'RSSI_UPDATED', description: `RSSI ${rssi} dBm olarak güncellendi (simülasyon).` },
  };
}

export const SLOT_LABELS: Record<(typeof BATTERY_SLOTS)[number], string> = {
  left: 'Sol',
  right: 'Sağ',
  case: 'Kutu',
  overall: 'Genel',
};
