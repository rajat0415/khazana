// Renders one item's inline SVG body (see ItemDef.icon in gameConfig.ts).
import type { CSSProperties } from 'react';

interface ItemIconProps {
  icon: string;
  style?: CSSProperties;
  dim?: boolean;
}

export function ItemIcon({ icon, style, dim }: ItemIconProps) {
  return (
    <svg
      viewBox="0 0 80 80"
      aria-hidden="true"
      style={{ display: 'block', margin: 'auto', filter: dim ? 'brightness(0) invert(1)' : undefined, opacity: dim ? 0.25 : 1, ...style }}
      dangerouslySetInnerHTML={{ __html: icon }}
    />
  );
}
