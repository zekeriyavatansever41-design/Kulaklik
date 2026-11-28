import { createStore, useStore } from 'zustand';

import { createMockDevices } from '../services/mockDevices';
import * as sim from '../services/deviceSimulation';
import type { ConnectionEvent, ConnectionEventType, HeadsetDevice } from '../types/device';

/** Cihaz başına tutulan en fazla olay sayısı. */
export const MAX_EVENTS_PER_DEVICE = 50;

export interface DeviceStoreState {
  /** Her cihaz kendi verisini korur; aktif cihaz değişince veri kaybolmaz. */
  devices: Record<string, HeadsetDevice>;
  deviceOrder: string[];
  /** Cihaz başına olay geçmişi, en yenisi başta. */
  events: Record<string, ConnectionEvent[]>;
  activeDeviceId: string;
  eventSeq: number;

  setActiveDevice: (id: string) => void;
  disconnect: () => void;
  reconnect: () => void;
  toggleConnection: () => void;
  drainBattery: () => void;
  simulateSignalDrop: () => void;
  simulateRssiChange: () => void;
  addEvent: (deviceId: string, type: ConnectionEventType, description: string) => void;
}

export interface DeviceStoreDeps {
  now?: () => number;
  random?: () => number;
}

export function createDeviceStore(deps: DeviceStoreDeps = {}) {
  const now = deps.now ?? Date.now;
  const random = deps.random ?? Math.random;

  return createStore<DeviceStoreState>()((set, get) => {
    const initialTime = now();
    const initialDevices = createMockDevices(initialTime);

    const devices: Record<string, HeadsetDevice> = {};
    const events: Record<string, ConnectionEvent[]> = {};
    let eventSeq = 0;
    for (const d of initialDevices) {
      devices[d.id] = d;
      eventSeq += 1;
      events[d.id] = [
        {
          id: `evt-${eventSeq}`,
          deviceId: d.id,
          timestamp: initialTime,
          type: 'CONNECTED',
          description: 'Demo profili yüklendi; mock cihaz bağlı.',
        },
      ];
    }

    const addEvent: DeviceStoreState['addEvent'] = (deviceId, type, description) => {
      set((s) => {
        if (!s.devices[deviceId]) return s;
        const seq = s.eventSeq + 1;
        const event: ConnectionEvent = {
          id: `evt-${seq}`,
          deviceId,
          timestamp: now(),
          type,
          description,
        };
        const list = [event, ...(s.events[deviceId] ?? [])].slice(0, MAX_EVENTS_PER_DEVICE);
        return { eventSeq: seq, events: { ...s.events, [deviceId]: list } };
      });
    };

    /** Aktif cihaza bir simülasyon uygular; başarılıysa cihazı ve olayı kaydeder. */
    const applyToActive = (
      fn: (device: HeadsetDevice, ctx: sim.SimulationContext) => sim.SimulationResult | null,
    ) => {
      const { activeDeviceId, devices: current } = get();
      const device = current[activeDeviceId];
      if (!device) return;
      const result = fn(device, { now: now(), random });
      if (!result) return;
      set((s) => ({ devices: { ...s.devices, [device.id]: result.device } }));
      addEvent(device.id, result.event.type, result.event.description);
    };

    return {
      devices,
      deviceOrder: initialDevices.map((d) => d.id),
      events,
      activeDeviceId: initialDevices[0].id,
      eventSeq,

      setActiveDevice: (id) => {
        if (get().devices[id]) set({ activeDeviceId: id });
      },
      disconnect: () => applyToActive((d) => sim.disconnect(d)),
      reconnect: () => applyToActive(sim.reconnect),
      toggleConnection: () => {
        const d = get().devices[get().activeDeviceId];
        if (!d) return;
        if (d.isConnected) get().disconnect();
        else get().reconnect();
      },
      drainBattery: () => applyToActive((d, ctx) => sim.drainBattery(d, ctx)),
      simulateSignalDrop: () => applyToActive(sim.signalDrop),
      simulateRssiChange: () => applyToActive(sim.fluctuateRssi),
      addEvent,
    };
  });
}

export const deviceStore = createDeviceStore();

export function useDeviceStore<T>(selector: (state: DeviceStoreState) => T): T {
  return useStore(deviceStore, selector);
}

/** Aktif cihaz (referansı yalnızca cihaz değişince değişir). */
export const useActiveDevice = () => useDeviceStore((s) => s.devices[s.activeDeviceId]);

const EMPTY_EVENTS: ConnectionEvent[] = [];
export const useActiveEvents = () =>
  useDeviceStore((s) => s.events[s.activeDeviceId] ?? EMPTY_EVENTS);
