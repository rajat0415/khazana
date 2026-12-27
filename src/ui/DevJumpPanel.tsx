// Developer-only: jump to any lat/lng, for testing world generation in
// different places (dense cities, small towns, data-sparse areas).
import { useState } from 'react';
import { useUiStore } from './uiStore';
import { usePlayerStore } from '../player/playerStore';

export function DevJumpPanel() {
  const open = useUiStore((s) => s.devPanelOpen);
  const [lat, setLat] = useState('12.976528');
  const [lng, setLng] = useState('77.724763');

  if (!open) {
    return (
      <button style={toggleStyle} onClick={() => useUiStore.getState().toggleDevPanel()}>
        dev
      </button>
    );
  }

  const jump = () => {
    const la = Number(lat);
    const lo = Number(lng);
    if (Number.isFinite(la) && Number.isFinite(lo)) {
      usePlayerStore.getState().setOrigin({ lat: la, lng: lo });
      usePlayerStore.getState().setLocal({ x: 0, y: 0 });
    }
  };

  return (
    <div style={panelStyle}>
      <strong>Dev jump</strong>
      <label>
        lat <input value={lat} onChange={(e) => setLat(e.target.value)} style={inputStyle} />
      </label>
      <label>
        lng <input value={lng} onChange={(e) => setLng(e.target.value)} style={inputStyle} />
      </label>
      <div style={{ display: 'flex', gap: 6 }}>
        <button onClick={jump} style={{ ...inputStyle, cursor: 'pointer' }}>
          Go
        </button>
        <button onClick={() => useUiStore.getState().toggleDevPanel()} style={{ ...inputStyle, cursor: 'pointer' }}>
          Close
        </button>
      </div>
    </div>
  );
}

const panelStyle = {
  position: 'absolute' as const,
  top: 8,
  right: 8,
  background: 'rgba(0,0,0,0.75)',
  color: '#fff',
  padding: 10,
  borderRadius: 8,
  fontSize: 12,
  display: 'flex',
  flexDirection: 'column' as const,
  gap: 6,
  zIndex: 20,
  pointerEvents: 'auto' as const,
};

const toggleStyle = {
  position: 'absolute' as const,
  top: 8,
  right: 8,
  fontSize: 11,
  padding: '4px 10px',
  minHeight: 0,
  background: 'rgba(0,0,0,0.5)',
  color: '#fff',
  border: 0,
  borderRadius: 6,
  zIndex: 20,
  pointerEvents: 'auto' as const,
};

const inputStyle = {
  width: 90,
  fontSize: 12,
  padding: '4px 6px',
  borderRadius: 4,
  border: 0,
};
