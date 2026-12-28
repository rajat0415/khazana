// "Use my location" / "Play in Nallurhalli" — if location is refused or
// unavailable, we fall back to Nallurhalli automatically.
import { useState, type CSSProperties } from 'react';
import { useUiStore } from './uiStore';
import { usePlayerStore } from '../player/playerStore';
import { useHuntStore } from '../hunt/huntStore';
import { unlockAudio } from '../hunt/sound';
import { device } from '../device';
import { WORLD_CONFIG } from '../config/gameConfig';

export function StartScreen() {
  const [loading, setLoading] = useState(false);
  const locationError = useUiStore((s) => s.locationError);

  const startAt = (lat: number, lng: number) => {
    unlockAudio();
    usePlayerStore.getState().setOrigin({ lat, lng });
    usePlayerStore.getState().setLocal({ x: 0, y: 0 });
    useHuntStore.getState().setCoins([]);
    useHuntStore.getState().requestBury();
    useUiStore.getState().setScreen('playing');
  };

  const useMyLocation = async () => {
    setLoading(true);
    useUiStore.getState().setLocationError(null);
    try {
      const sample = await device.getCurrentPosition();
      startAt(sample.coords.lat, sample.coords.lng);
    } catch (err) {
      useUiStore
        .getState()
        .setLocationError(
          (err instanceof Error ? err.message : 'Could not get your location.') +
            ' Playing in Nallurhalli instead.',
        );
      startAt(WORLD_CONFIG.defaultHome.lat, WORLD_CONFIG.defaultHome.lng);
    } finally {
      setLoading(false);
    }
  };

  const playNallurhalli = () => startAt(WORLD_CONFIG.defaultHome.lat, WORLD_CONFIG.defaultHome.lng);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 18,
        textAlign: 'center',
        padding: 20,
        background: 'linear-gradient(180deg, #1b1145 0%, #241a58 100%)',
        zIndex: 10,
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        color: '#f1eaff',
      }}
    >
      <h1 style={{ fontSize: 44, margin: 0, letterSpacing: 1, color: '#ffd447' }}>KHAZANA</h1>
      <p style={{ maxWidth: '32ch', margin: 0, color: '#d8ceff', fontSize: 15 }}>
        Treasure is buried in the real streets near you. Walk, follow the signal, and dig it up.
      </p>
      <button onClick={useMyLocation} disabled={loading} style={primaryButtonStyle}>
        {loading ? 'Finding you…' : 'Use my location'}
      </button>
      <button onClick={playNallurhalli} style={secondaryButtonStyle}>
        Play in Nallurhalli
      </button>
      {locationError && (
        <p role="status" style={{ color: '#ff5fa2', fontSize: 13, maxWidth: '32ch' }}>
          {locationError}
        </p>
      )}
    </div>
  );
}

const primaryButtonStyle: CSSProperties = {
  font: 'inherit',
  fontWeight: 700,
  fontSize: 18,
  minHeight: 52,
  padding: '8px 30px',
  border: 0,
  borderRadius: 10,
  background: '#ffd447',
  color: '#1b1145',
  cursor: 'pointer',
};

const secondaryButtonStyle: CSSProperties = {
  font: 'inherit',
  fontWeight: 600,
  fontSize: 16,
  minHeight: 48,
  padding: '8px 26px',
  border: '1px solid #4d2fb0',
  borderRadius: 10,
  background: 'rgba(77,47,176,0.35)',
  color: '#f1eaff',
  cursor: 'pointer',
};
