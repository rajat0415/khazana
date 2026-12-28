// The player's on-map marker: a dark round puck with a gold ring and arrow,
// sitting inside flat (ground-aligned) radar rings and a sweeping beam. Pure
// DOM — used as a MapLibre Marker element, not a React component, since
// MapLibre owns its position/rotation every frame.
const STYLE_ID = 'khz-player-marker-style';

function ensureStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .khz-marker { width: 96px; height: 96px; position: relative; }
    .khz-rings {
      position: absolute; inset: 0; border-radius: 50%;
      border: 1px solid rgba(255, 212, 71, 0.35);
      box-shadow:
        0 0 0 14px rgba(255, 212, 71, 0.07),
        0 0 0 28px rgba(255, 212, 71, 0.05),
        0 0 0 42px rgba(255, 212, 71, 0.03);
    }
    .khz-sweep {
      position: absolute; inset: 0; border-radius: 50%;
      background: conic-gradient(from 0deg, rgba(255, 212, 71, 0.55), rgba(255, 212, 71, 0) 35%);
      animation: khz-spin 2.6s linear infinite;
      mix-blend-mode: screen;
    }
    @keyframes khz-spin { to { transform: rotate(360deg); } }
    .khz-dot {
      position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
      width: 34px; height: 34px; border-radius: 50%;
      background: #140c33;
      border: 3px solid #ffd447;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.45);
      display: flex; align-items: center; justify-content: center;
    }
    .khz-arrow {
      width: 0; height: 0;
      border-left: 6px solid transparent;
      border-right: 6px solid transparent;
      border-bottom: 11px solid #ffd447;
      transform: translateY(-1px);
    }
  `;
  document.head.appendChild(style);
}

export function createPlayerMarkerElement(): HTMLDivElement {
  ensureStyles();
  const el = document.createElement('div');
  el.className = 'khz-marker';
  el.innerHTML = `
    <div class="khz-rings"></div>
    <div class="khz-sweep"></div>
    <div class="khz-dot"><div class="khz-arrow"></div></div>
  `;
  return el;
}
