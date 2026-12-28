import { MapView } from './map/MapView';
import { StartScreen } from './ui/StartScreen';
import { Joystick } from './ui/Joystick';
import { KeyboardInput } from './ui/KeyboardInput';
import { DetectorHud } from './ui/DetectorHud';
import { DigOverlay } from './ui/DigOverlay';
import { WinOverlay } from './ui/WinOverlay';
import { useUiStore } from './ui/uiStore';
import { useHuntStore } from './hunt/huntStore';

export default function App() {
  const screen = useUiStore((s) => s.screen);
  const huntMode = useHuntStore((s) => s.mode);

  return (
    <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', touchAction: 'none' }}>
      {screen === 'playing' && <MapView />}
      {screen === 'start' && <StartScreen />}
      {screen === 'playing' && (
        <>
          <Joystick />
          <KeyboardInput />
          <DetectorHud />
          {huntMode === 'digging' && <DigOverlay />}
          {huntMode === 'win' && <WinOverlay />}
        </>
      )}
    </div>
  );
}
