// Everything that talks to device hardware goes through this interface.
// Today it's implemented by the browser APIs (webDevice.ts). A Capacitor
// implementation can be swapped in later for native Android/iOS builds
// without any game code changing.
import type { LatLng } from '../world/geo';

export interface PositionSample {
  coords: LatLng;
  accuracyM: number;
  timestampMs: number;
}

export interface DeviceProvider {
  /** One-shot current position, e.g. for "Use my location" on the start screen. */
  getCurrentPosition(): Promise<PositionSample>;
  /** Continuous position updates for real walking (Phase 5). Returns an unsubscribe function. */
  watchPosition(onUpdate: (p: PositionSample) => void, onError: (message: string) => void): () => void;
  /** Ask for motion/compass permission (iOS requires a tap-triggered prompt). */
  requestMotionPermission(): Promise<boolean>;
  /** Vibrate in a pattern of on/off durations (ms). No-op where unsupported. */
  vibrate(patternMs: number[]): void;
  /** Whether this device/browser can plausibly support geolocation + motion. */
  isSupported(): boolean;
}
