import { ITEMS } from '../config/gameConfig';
import { useHuntStore } from '../hunt/huntStore';
import { ItemIcon } from '../items/ItemIcon';
import { overlayStyle, overlayButtonStyle } from './overlayStyles';
import { COLOR } from './theme';

export function ShelfOverlay({ onClose }: { onClose: () => void }) {
  const itemCounts = useHuntStore((s) => s.itemCounts);

  return (
    <div style={overlayStyle}>
      <h2 style={{ margin: 0, color: COLOR.gold, letterSpacing: 0.3 }}>Your shelf</h2>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: '12px 8px',
          width: '100%',
          maxWidth: 520,
        }}
      >
        {ITEMS.map((item, i) => {
          const count = itemCounts[i] ?? 0;
          return (
            <div key={item.name} style={{ fontSize: 13, lineHeight: 1.15, textAlign: 'center', color: count > 0 ? COLOR.text : COLOR.textMuted }}>
              <ItemIcon icon={item.icon} dim={count === 0} style={{ width: 'min(100%, 84px)' }} />
              {count > 0 ? item.name + (count > 1 ? ` ×${count}` : '') : 'Not found'}
            </div>
          );
        })}
      </div>
      <button style={overlayButtonStyle} onClick={onClose}>
        Keep hunting
      </button>
    </div>
  );
}
