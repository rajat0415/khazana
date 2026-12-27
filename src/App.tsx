import { Canvas } from '@react-three/fiber';
import { useMemo } from 'react';
import { Scene } from './Scene';
import { StartScreen } from './ui/StartScreen';
import { Joystick } from './ui/Joystick';
import { KeyboardInput } from './ui/KeyboardInput';
import { CameraViewButton } from './ui/CameraViewButton';
import { Minimap } from './ui/Minimap';
import { Attribution } from './ui/Attribution';
import { DevJumpPanel } from './ui/DevJumpPanel';
import { useUiStore } from './ui/uiStore';
import { useWorldManager } from './world/useWorldManager';
import { hasWebGL } from './supportCheck';

export default function App() {
  const screen = useUiStore((s) => s.screen);
  const webglOk = useMemo(hasWebGL, []);

  useWorldManager();

  if (!webglOk) {
    return (
      <div style={{ padding: 24, fontFamily: 'system-ui, sans-serif' }}>
        <h1>3D is off on this browser</h1>
        <p>
          Khazana needs 3D graphics. Turn on hardware acceleration in your browser's settings and
          reload this page.
        </p>
      </div>
    );
  }

  return (
    <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', touchAction: 'none' }}>
      <Canvas camera={{ fov: 60, near: 0.1, far: 1000, position: [0, 3, 6] }} shadows>
        <Scene />
      </Canvas>
      {screen === 'start' && <StartScreen />}
      {screen === 'playing' && (
        <>
          <Joystick />
          <KeyboardInput />
          <CameraViewButton />
          <Minimap />
        </>
      )}
      <Attribution />
      <DevJumpPanel />
    </div>
  );
}
