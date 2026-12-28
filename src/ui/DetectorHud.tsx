// Points/shelf bar, "Bury a new one" skip button, and the cold-to-hot
// detector panel (word + progress bar + hint).
import { useState, type CSSProperties } from 'react';
import { useHuntStore } from '../hunt/huntStore';
import { heatWord } from '../hunt/huntMath';
import { ITEMS } from '../config/gameConfig';
import { ShelfOverlay } from './ShelfOverlay';
import { COLOR, FONT_FAMILY, panelStyle } from './theme';

const HEAT_COLORS = ['#29d3ff', '#3a8fe0', '#8b5cff', '#ff8a3d', '#ff5fa2', '#ff3b5c'];

function heatColor(heat: number): string {
  return HEAT_COLORS[Math.min(5, Math.floor(heat * 6))];
}

export function DetectorHud() {
  const [shelfOpen, setShelfOpen] = useState(false);
  const mode = useHuntStore((s) => s.mode);
  const heat = useHuntStore((s) => s.heat);
  const trend = useHuntStore((s) => s.trend);
  const points = useHuntStore((s) => s.points);
  const itemCounts = useHuntStore((s) => s.itemCounts);
  const requestBury = useHuntStore((s) => s.requestBury);

  const foundCount = Object.keys(itemCounts).length;

  let word: string = heatWord(heat);
  let sub = trend === 'closer' ? 'Getting closer' : trend === 'away' ? 'Going away' : 'Move to walk toward it';
  let fillPct = heat * 100;
  let barColor = heatColor(heat);

  if (mode === 'digging' || mode === 'win') {
    word = mode === 'win' ? 'Treasure' : 'Right here';
    sub = mode === 'win' ? 'The next one is already buried' : 'Something is down there';
    fillPct = 100;
    barColor = HEAT_COLORS[5];
  }

  return (
    <>
      <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: 8, flexWrap: 'wrap' as const }}>
        <span style={badgeStyle}>{points} pts</span>
        <button style={badgeButtonStyle} onClick={() => setShelfOpen(true)}>
          Shelf {foundCount}/{ITEMS.length}
        </button>
      </div>

      {mode === 'hunting' && (
        <button style={skipButtonStyle} onClick={requestBury}>
          Bury a new one
        </button>
      )}

      <div style={{ ...heatPanelStyle, borderColor: barColor }}>
        <h2 style={{ margin: 0, fontSize: 19, letterSpacing: 0.3 }}>{word}</h2>
        <div style={trackStyle}>
          <div style={{ ...fillStyle, width: `${fillPct}%`, background: barColor }} />
        </div>
        <p style={{ margin: 0, fontSize: 13, color: COLOR.textMuted }}>{sub}</p>
      </div>

      {shelfOpen && <ShelfOverlay onClose={() => setShelfOpen(false)} />}
    </>
  );
}

const badgeStyle: CSSProperties = {
  ...panelStyle,
  borderRadius: 10,
  padding: '7px 16px',
  fontWeight: 700,
  fontSize: 14,
};

const badgeButtonStyle: CSSProperties = {
  ...badgeStyle,
  font: FONT_FAMILY,
  fontWeight: 700,
  cursor: 'pointer',
};

const skipButtonStyle: CSSProperties = {
  position: 'absolute',
  top: 150,
  right: 16,
  ...panelStyle,
  color: COLOR.gold,
  borderRadius: 10,
  padding: '8px 14px',
  font: FONT_FAMILY,
  fontWeight: 700,
  fontSize: 13,
  cursor: 'pointer',
};

const heatPanelStyle: CSSProperties = {
  position: 'absolute',
  left: 12,
  right: 12,
  bottom: 112,
  ...panelStyle,
  borderWidth: 1.5,
  borderRadius: 14,
  padding: '10px 16px',
  textAlign: 'center' as const,
  transition: 'border-color 0.3s',
};

const trackStyle: CSSProperties = {
  height: 10,
  borderRadius: 5,
  background: COLOR.trackBg,
  margin: '8px auto',
  maxWidth: 420,
  overflow: 'hidden',
};

const fillStyle: CSSProperties = {
  height: '100%',
  borderRadius: 5,
  transition: 'width 0.2s, background 0.3s',
};
