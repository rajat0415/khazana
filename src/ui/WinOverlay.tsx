import { useHuntStore } from '../hunt/huntStore';
import { ItemIcon } from '../items/ItemIcon';
import { overlayStyle, overlayButtonStyle } from './overlayStyles';
import { COLOR } from './theme';

export function WinOverlay() {
  const lastFound = useHuntStore((s) => s.lastFound);
  const requestBury = useHuntStore((s) => s.requestBury);

  if (!lastFound) return null;

  const note = lastFound.isNew
    ? 'New on your shelf'
    : `You have ${lastFound.timesHeld} of these`;

  return (
    <div style={overlayStyle}>
      <h2 style={{ margin: 0, color: COLOR.gold, letterSpacing: 0.3 }}>{lastFound.name}</h2>
      <ItemIcon icon={lastFound.icon} style={{ width: 'min(180px, 34vh)' }} />
      <p style={{ margin: 0 }}>
        +{lastFound.pointsAwarded} points · {note}
        {lastFound.isGolden ? ' · Next one is a golden chest' : ''}
      </p>
      <button style={overlayButtonStyle} onClick={requestBury}>
        Find the next one
      </button>
    </div>
  );
}
