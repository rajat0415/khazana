// Browser implementation of DeviceProvider using Geolocation, DeviceMotion
// and the Vibration API.
import type { DeviceProvider, PositionSample } from './DeviceProvider';

function toSample(p: GeolocationPosition): PositionSample {
  return {
    coords: { lat: p.coords.latitude, lng: p.coords.longitude },
    accuracyM: p.coords.accuracy,
    timestampMs: p.timestamp,
  };
}

export const webDevice: DeviceProvider = {
  getCurrentPosition() {
    return new Promise((resolve, reject) => {
      if (!('geolocation' in navigator)) {
        reject(new Error('Geolocation is not available on this device.'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (p) => resolve(toSample(p)),
        (err) => reject(new Error(err.message || 'Could not get your location.')),
        { enableHighAccuracy: true, timeout: 10_000, maximumAge: 0 },
      );
    });
  },

  watchPosition(onUpdate, onError) {
    if (!('geolocation' in navigator)) {
      onError('Geolocation is not available on this device.');
      return () => {};
    }
    const id = navigator.geolocation.watchPosition(
      (p) => onUpdate(toSample(p)),
      (err) => onError(err.message || 'Lost GPS signal.'),
      { enableHighAccuracy: true, maximumAge: 1000 },
    );
    return () => navigator.geolocation.clearWatch(id);
  },

  async requestMotionPermission() {
    const DME = (window as unknown as { DeviceMotionEvent?: { requestPermission?: () => Promise<string> } })
      .DeviceMotionEvent;
    if (DME?.requestPermission) {
      try {
        return (await DME.requestPermission()) === 'granted';
      } catch {
        return false;
      }
    }
    return true;
  },

  vibrate(patternMs) {
    try {
      navigator.vibrate?.(patternMs);
    } catch {
      // Unsupported (e.g. iOS Safari) — callers should also use sound/colour.
    }
  },

  isSupported() {
    return 'geolocation' in navigator;
  },
};
