import { describe, expect, it } from '@jest/globals';
import { createMockDevices, MOCK_DEVICE_IDS } from '../services/mockDevices';
import { BATTERY_SLOTS } from '../types/device';

const devices = createMockDevices(1_000);
const byId = Object.fromEntries(devices.map((d) => [d.id, d]));

describe('mock cihaz profilleri', () => {
  it('dört farklı profil içerir', () => {
    expect(devices).toHaveLength(4);
    expect(new Set(devices.map((d) => d.id)).size).toBe(4);
  });

  it('her profilin farklı veri destekleme kapasitesi vardır', () => {
    const signatures = devices.map((d) => JSON.stringify(d.capabilities));
    expect(new Set(signatures).size).toBeGreaterThanOrEqual(3);
  });

  it('desteklenmeyen slotlar null kalır ve MOCK olarak işaretlenmez', () => {
    for (const d of devices) {
      for (const slot of BATTERY_SLOTS) {
        if (!d.capabilities.battery[slot]) {
          expect(d.battery[slot].value).toBeNull();
          expect(d.battery[slot].source).toBe('UNKNOWN');
        }
      }
      if (!d.capabilities.rssi) expect(d.rssi).toBeNull();
    }
  });

  it('tüm cihazlar mock veri kaynağı olarak işaretlidir', () => {
    for (const d of devices) {
      expect(d.dataSource).toBe('MOCK');
      for (const slot of BATTERY_SLOTS) {
        if (d.battery[slot].value !== null) expect(d.battery[slot].source).toBe('MOCK');
      }
    }
  });

  it('A — ProPods Max istenen değerlere sahip', () => {
    const a = byId[MOCK_DEVICE_IDS.FULL_SUPPORT];
    expect(a.battery.left.value).toBe(85);
    expect(a.battery.right.value).toBe(92);
    expect(a.battery.case.value).toBe(68);
    expect(a.rssi).toBe(-48);
    expect(a.connectionHealth).toBe('EXCELLENT');
  });

  it('B — TWS-i12 yalnızca genel pil paylaşır', () => {
    const b = byId[MOCK_DEVICE_IDS.GENERIC_CLONE];
    expect(b.battery.overall.value).toBe(76);
    expect(b.battery.left.value).toBeNull();
    expect(b.battery.right.value).toBeNull();
    expect(b.battery.case.value).toBeNull();
    expect(b.rssi).toBeNull();
  });

  it('C — Classic BT Headset hiçbir pil/RSSI verisi paylaşmaz', () => {
    const c = byId[MOCK_DEVICE_IDS.AUDIO_ONLY];
    for (const slot of BATTERY_SLOTS) expect(c.battery[slot].value).toBeNull();
    expect(c.rssi).toBeNull();
    expect(Object.values(c.capabilities.battery).some(Boolean)).toBe(false);
  });

  it('D — Buds Lite kararsız ve 7 kopma geçmişine sahip', () => {
    const d = byId[MOCK_DEVICE_IDS.UNSTABLE];
    expect(d.disconnectCount).toBe(7);
    expect(d.connectionHealth).toBe('UNSTABLE');
  });
});
