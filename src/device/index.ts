// Exported device instance. Game code imports from here, never directly
// from webDevice.ts, so swapping in a Capacitor implementation later is a
// one-line change.
import { webDevice } from './webDevice';
import type { DeviceProvider } from './DeviceProvider';

export const device: DeviceProvider = webDevice;
export type { DeviceProvider, PositionSample } from './DeviceProvider';
