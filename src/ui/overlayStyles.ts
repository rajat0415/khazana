import type { CSSProperties } from 'react';
import { COLOR, FONT_FAMILY, primaryButtonStyle } from './theme';

/** Shared look for full-screen overlays (shelf, win, dig). */
export const overlayStyle: CSSProperties = {
  position: 'absolute',
  inset: 0,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 16,
  textAlign: 'center',
  padding: 20,
  overflow: 'auto',
  zIndex: 20,
  fontFamily: FONT_FAMILY,
  color: COLOR.text,
  background: 'linear-gradient(180deg, rgba(27,17,69,0.92) 0%, rgba(36,26,88,0.92) 100%)',
};

export const overlayButtonStyle: CSSProperties = {
  ...primaryButtonStyle,
  font: 'inherit',
  fontSize: 18,
  minHeight: 52,
  padding: '8px 28px',
};
