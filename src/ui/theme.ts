// Shared design tokens for the game's UI chrome (HUD, overlays, joystick).
// Deep purple translucent panels, gold for primary actions, pink/cyan as
// small accents. Bold modern font, rounded-rect buttons — not pill-shaped
// "bouncy" ones, no emoji. Matches khazanaMapLook.ts's night theme so the
// chrome and the map read as one system.
export const COLOR = {
  bg: '#1b1145',
  panel: 'rgba(36, 26, 88, 0.82)',
  panelBorder: 'rgba(255, 212, 71, 0.22)',
  gold: '#ffd447',
  pink: '#ff5fa2',
  cyan: '#29d3ff',
  text: '#f1eaff',
  textMuted: '#b9aee0',
  trackBg: 'rgba(0, 0, 0, 0.28)',
} as const;

export const FONT_FAMILY = "'Segoe UI', system-ui, sans-serif";

export const panelStyle = {
  background: COLOR.panel,
  border: `1px solid ${COLOR.panelBorder}`,
  backdropFilter: 'blur(6px)',
  color: COLOR.text,
  fontFamily: FONT_FAMILY,
} as const;

export const primaryButtonStyle = {
  ...panelStyle,
  background: COLOR.gold,
  border: 'none',
  color: '#1b1145',
  borderRadius: 10,
  fontWeight: 700,
  cursor: 'pointer',
} as const;

export const ghostButtonStyle = {
  ...panelStyle,
  borderRadius: 10,
  fontWeight: 600,
  cursor: 'pointer',
} as const;
