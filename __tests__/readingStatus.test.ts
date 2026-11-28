import { describe, expect, it } from '@jest/globals';
import { createMockDevices, MOCK_DEVICE_IDS } from '../services/mockDevices';
import { getBatteryStatus, getRssiStatus } from '../services/readingStatus';

const byId = Object.fromEntries(createMockDevices(1_000).map((d) => [d.id, d]));

describe('okuma durumu ayrımı', () => {
  it('desteklenmeyen veri ile henüz okunmamış veri karıştırılmaz', () => {
    const d = byId[MOCK_DEVICE_IDS.UNSTABLE];
    expect(getBatteryStatus(d, 'case').kind).toBe('not_read');
    expect(getBatteryStatus(d, 'overall').kind).toBe('unsupported');
  });

  it('değer varsa sayı olarak döner, null asla 0/100 olmaz', () => {
    const a = byId[MOCK_DEVICE_IDS.FULL_SUPPORT];
    expect(getBatteryStatus(a, 'left')).toMatchObject({ kind: 'value', value: 85, isStale: false });
    const c = byId[MOCK_DEVICE_IDS.AUDIO_ONLY];
    for (const slot of ['left', 'right', 'case', 'overall'] as const) {
      const s = getBatteryStatus(c, slot);
      expect(s.kind).toBe('unsupported');
      expect('value' in s).toBe(false);
    }
  });

  it('bağlantı yokken pil değeri "son bilinen" olarak işaretlenir', () => {
    const a = { ...byId[MOCK_DEVICE_IDS.FULL_SUPPORT], isConnected: false };
    expect(getBatteryStatus(a, 'left')).toMatchObject({ kind: 'value', isStale: true });
  });

  it('RSSI durumları doğru ayrılır', () => {
    expect(getRssiStatus(byId[MOCK_DEVICE_IDS.GENERIC_CLONE]).kind).toBe('unsupported');
    expect(getRssiStatus(byId[MOCK_DEVICE_IDS.FULL_SUPPORT])).toEqual({
      kind: 'value',
      value: -48,
      isSimulated: true,
    });
    const off = { ...byId[MOCK_DEVICE_IDS.FULL_SUPPORT], isConnected: false, rssi: null };
    expect(getRssiStatus(off).kind).toBe('disconnected');
  });
});
