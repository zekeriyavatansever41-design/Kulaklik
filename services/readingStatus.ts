/**
 * Ham veriyi UI'nin göstereceği duruma çevirir.
 *
 * İki farklı "değer yok" durumu ASLA birbirine karıştırılmaz:
 * - `unsupported`: cihaz bu veriyi paylaşmıyor.
 * - `not_read`:    cihaz destekliyor ama henüz veri alınmadı.
 */
import type { BatteryReading, BatterySlot, HeadsetDevice } from '../types/device';

export const UNSUPPORTED_TEXT = 'Bu kulaklık bu veriyi paylaşmıyor.';
export const NOT_READ_TEXT = 'Henüz veri alınmadı.';
export const DISCONNECTED_TEXT = 'Bağlantı yok; canlı veri okunamıyor.';

export type BatteryStatus =
  | { kind: 'unsupported' }
  | { kind: 'not_read' }
  | { kind: 'value'; value: number; reading: BatteryReading; isStale: boolean };

export function getBatteryStatus(device: HeadsetDevice, slot: BatterySlot): BatteryStatus {
  if (!device.capabilities.battery[slot]) return { kind: 'unsupported' };
  const reading = device.battery[slot];
  if (reading.value === null) return { kind: 'not_read' };
  // Bağlantı yoksa değer "son bilinen" olarak işaretlenir, canlı gibi sunulmaz.
  return { kind: 'value', value: reading.value, reading, isStale: !device.isConnected };
}

export type RssiStatus =
  | { kind: 'unsupported' }
  | { kind: 'disconnected' }
  | { kind: 'not_read' }
  | { kind: 'value'; value: number; isSimulated: boolean };

export function getRssiStatus(device: HeadsetDevice): RssiStatus {
  if (!device.capabilities.rssi) return { kind: 'unsupported' };
  if (!device.isConnected) return { kind: 'disconnected' };
  if (device.rssi === null) return { kind: 'not_read' };
  return { kind: 'value', value: device.rssi, isSimulated: device.dataSource === 'MOCK' };
}

export function hasAnyBatterySupport(device: HeadsetDevice): boolean {
  return Object.values(device.capabilities.battery).some(Boolean);
}

export function hasAnyBatteryValue(device: HeadsetDevice): boolean {
  return Object.values(device.battery).some((r) => r.value !== null);
}
