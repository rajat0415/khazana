// "Use my location" / "Play in Nallurhalli" — if location is refused or
// unavailable, we fall back to Nallurhalli automatically.
import { useState, type CSSProperties } from 'react';
import { useUiStore } from './uiStore';
import { usePlayerStore } from '../player/playerStore';
import { useCharacterStore } from '../player/characterStore';
import { device } from '../device';
import { WORLD_CONFIG } from '../config/gameConfig';

export function StartScreen() {
  const [loading, setLoading] = useState(false);
  const locationError = useUiStore((s) => s.locationError);
  const character = useCharacterStore((s) => s.character);
  const setCharacter = useCharacterStore((s) => s.setCharacter);

  const startAt = (lat: number, lng: number) => {
    usePlayerStore.getState().setOrigin({ lat, lng });
    usePlayerStore.getState().setLocal({ x: 0, y: 0 });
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
        gap: 16,
        textAlign: 'center',
        padding: 20,
        background: '#86bf4ed9',
        zIndex: 10,
        fontFamily: "'Baloo 2', system-ui, sans-serif",
        color: '#2b1a10',
      }}
    >
      <h1 style={{ fontSize: 48, margin: 0 }}>Khazana</h1>
      <p style={{ maxWidth: '30ch', margin: 0 }}>
        Treasure is buried in real streets near you. Walk, follow the beeps, and dig it up.
      </p>
      <div role="radiogroup" aria-label="Choose a character" style={{ display: 'flex', gap: 10 }}>
        <button
          role="radio"
          aria-checked={character === 'man'}
          onClick={() => setCharacter('man')}
          style={{ ...characterButtonStyle, outline: character === 'man' ? '3px solid #2b1a10' : 'none' }}
        >
          🧑 Man
        </button>
        <button
          role="radio"
          aria-checked={character === 'woman'}
          onClick={() => setCharacter('woman')}
          style={{ ...characterButtonStyle, outline: character === 'woman' ? '3px solid #2b1a10' : 'none' }}
        >
          👩 Woman
        </button>
      </div>
      <button onClick={useMyLocation} disabled={loading} style={buttonStyle}>
        {loading ? 'Finding you…' : 'Use my location'}
      </button>
      <button onClick={playNallurhalli} style={{ ...buttonStyle, background: '#fff6dc', color: '#2b1a10' }}>
        Play in Nallurhalli
      </button>
      {locationError && <p role="status">{locationError}</p>}
    </div>
  );
}

const characterButtonStyle: CSSProperties = {
  font: 'inherit',
  fontWeight: 700,
  fontSize: 16,
  minHeight: 44,
  padding: '6px 18px',
  border: 0,
  borderRadius: 22,
  background: '#fff6dc',
  color: '#2b1a10',
  cursor: 'pointer',
};

const buttonStyle: CSSProperties = {
  font: 'inherit',
  fontWeight: 800,
  fontSize: 20,
  minHeight: 54,
  padding: '8px 26px',
  border: 0,
  borderRadius: 27,
  background: '#2b1a10',
  color: '#fff6dc',
  cursor: 'pointer',
};
