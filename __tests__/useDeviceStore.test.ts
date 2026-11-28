import { describe, expect, it } from '@jest/globals';
import { MOCK_DEVICE_IDS } from '../services/mockDevices';
import { RSSI_MAX, RSSI_MIN } from '../services/deviceSimulation';
import { createDeviceStore } from '../store/useDeviceStore';

function setup(random: () => number = () => 0.5) {
  let t = 10_000;
  const store = createDeviceStore({ now: () => (t += 1_000), random });
  const active = () => store.getState().devices[store.getState().activeDeviceId];
  const events = () => store.getState().events[store.getState().activeDeviceId];
  return { store, active, events };
}

describe('useDeviceStore', () => {
  it('başlangıçta her cihaz için bir olay kaydı vardır', () => {
    const { store } = setup();
    for (const id of store.getState().deviceOrder) {
      expect(store.getState().events[id]).toHaveLength(1);
    }
  });

  it('aktif cihaz değişince her cihaz kendi verisini korur', () => {
    const { store, active } = setup();
    store.getState().drainBattery(); // A
    expect(active().battery.left.value).toBe(80);

    store.getState().setActiveDevice(MOCK_DEVICE_IDS.UNSTABLE);
    expect(active().name).toBe('Buds Lite');
    expect(active().battery.left.value).toBe(54);

    store.getState().setActiveDevice(MOCK_DEVICE_IDS.FULL_SUPPORT);
    expect(active().battery.left.value).toBe(80);
  });

  it('bilinmeyen cihaz id ile aktif cihaz değişmez', () => {
    const { store } = setup();
    store.getState().setActiveDevice('yok');
    expect(store.getState().activeDeviceId).toBe(MOCK_DEVICE_IDS.FULL_SUPPORT);
  });

  it('pil düşürme null değerlere dokunmaz ve olay oluşturur', () => {
    const { store, active, events } = setup();
    store.getState().setActiveDevice(MOCK_DEVICE_IDS.GENERIC_CLONE);
    store.getState().drainBattery();
    expect(active().battery.overall.value).toBe(71);
    expect(active().battery.left.value).toBeNull();
    expect(active().battery.case.value).toBeNull();
    expect(events()[0].type).toBe('BATTERY_UPDATED');
  });

  it('pil değeri 0’ın altına düşmez', () => {
    const { store, active } = setup();
    for (let i = 0; i < 30; i++) store.getState().drainBattery();
    expect(active().battery.left.value).toBe(0);
    expect(active().battery.right.value).toBe(0);
    expect(active().battery.case.value).toBe(0);
    expect(active().battery.overall.value).toBeNull();
  });

  it('hiç pil verisi olmayan cihazda pil simülasyonu olay üretmez', () => {
    const { store, events } = setup();
    store.getState().setActiveDevice(MOCK_DEVICE_IDS.AUDIO_ONLY);
    store.getState().drainBattery();
    expect(events()).toHaveLength(1);
  });

  it('bağlantı kesilince DISCONNECTED olur, RSSI temizlenir ve olay eklenir', () => {
    const { store, active, events } = setup();
    store.getState().disconnect();
    expect(active().isConnected).toBe(false);
    expect(active().connectionHealth).toBe('DISCONNECTED');
    expect(active().rssi).toBeNull();
    expect(events()[0].type).toBe('DISCONNECTED');
  });

  it('bağlı değilken pil ve kopma simülasyonları çalışmaz', () => {
    const { store, active, events } = setup();
    store.getState().disconnect();
    const before = events().length;
    store.getState().drainBattery();
    store.getState().simulateSignalDrop();
    store.getState().simulateRssiChange();
    expect(events()).toHaveLength(before);
    expect(active().battery.left.value).toBe(85);
  });

  it('yeniden bağlanınca durum tutarlı biçimde güncellenir', () => {
    const { store, active, events } = setup(() => 0.5);
    const firstConnectedAt = active().lastConnectedAt;
    store.getState().toggleConnection();
    store.getState().toggleConnection();
    expect(active().isConnected).toBe(true);
    expect(active().rssi).toBe(-50); // baseRssi, jitter 0
    expect(active().connectionHealth).toBe('EXCELLENT');
    expect(active().lastConnectedAt).toBeGreaterThan(firstConnectedAt ?? 0);
    expect(events()[0].type).toBe('CONNECTED');
  });

  it('RSSI desteklemeyen cihaz yeniden bağlandığında RSSI uydurulmaz', () => {
    const { store, active } = setup();
    store.getState().setActiveDevice(MOCK_DEVICE_IDS.GENERIC_CLONE);
    store.getState().disconnect();
    store.getState().reconnect();
    expect(active().rssi).toBeNull();
    expect(active().connectionHealth).toBe('GOOD');
  });

  it('anlık kopma sayacı artırır, olay ekler ve eşik aşılınca UNSTABLE yapar', () => {
    const { store, active, events } = setup();
    for (let i = 0; i < 5; i++) store.getState().simulateSignalDrop();
    expect(active().disconnectCount).toBe(5);
    expect(active().isConnected).toBe(true);
    expect(active().connectionHealth).toBe('UNSTABLE');
    expect(events().filter((e) => e.type === 'SIGNAL_DROP')).toHaveLength(5);
  });

  it('RSSI simülasyonu sınırlar içinde kalır ve olay ekler', () => {
    const values = [0, 0.999, 0.25, 0.75];
    let i = 0;
    const { store, active, events } = setup(() => values[i++ % values.length]);
    store.getState().setActiveDevice(MOCK_DEVICE_IDS.UNSTABLE);
    for (let n = 0; n < values.length; n++) {
      store.getState().simulateRssiChange();
      const rssi = active().rssi;
      expect(rssi).not.toBeNull();
      expect(rssi!).toBeGreaterThanOrEqual(RSSI_MIN);
      expect(rssi!).toBeLessThanOrEqual(RSSI_MAX);
    }
    expect(events()[0].type).toBe('RSSI_UPDATED');
  });

  it('RSSI desteklemeyen cihazda RSSI simülasyonu hiçbir şey yapmaz', () => {
    const { store, active, events } = setup();
    store.getState().setActiveDevice(MOCK_DEVICE_IDS.AUDIO_ONLY);
    store.getState().simulateRssiChange();
    expect(active().rssi).toBeNull();
    expect(events()).toHaveLength(1);
  });

  it('simülasyonlar mock olmayan cihazlarda çalışmaz', () => {
    const { store, active, events } = setup();
    const id = store.getState().activeDeviceId;
    store.setState((s) => ({
      devices: { ...s.devices, [id]: { ...s.devices[id], dataSource: 'BLE_GATT' } },
    }));
    store.getState().drainBattery();
    store.getState().disconnect();
    store.getState().simulateSignalDrop();
    store.getState().simulateRssiChange();
    expect(active().battery.left.value).toBe(85);
    expect(active().isConnected).toBe(true);
    expect(events()).toHaveLength(1);
  });

  it('olay geçmişi en yeni olay başta olacak şekilde güncellenir ve benzersiz id taşır', () => {
    const { store, events } = setup();
    store.getState().addEvent(MOCK_DEVICE_IDS.FULL_SUPPORT, 'BATTERY_UPDATED', 'test');
    store.getState().simulateSignalDrop();
    const list = events();
    expect(list[0].type).toBe('SIGNAL_DROP');
    expect(list[1].description).toBe('test');
    expect(new Set(list.map((e) => e.id)).size).toBe(list.length);
    expect(list[0].timestamp).toBeGreaterThan(list[1].timestamp);
  });
});
