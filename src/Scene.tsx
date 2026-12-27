// The 3D world: lights, sky, ground, loaded chunks, player and camera.
import { useThree } from '@react-three/fiber';
import { WorldChunks } from './world/WorldChunks';
import { GroundPlane } from './world/GroundPlane';
import { Player } from './player/Player';
import { CameraRig } from './camera/CameraRig';
import { CameraControls } from './camera/CameraControls';

function DevSceneHook() {
  const { camera, scene } = useThree();
  if (import.meta.env.DEV) {
    (window as unknown as Record<string, unknown>).__khazanaScene = { camera, scene };
  }
  return null;
}

export function Scene() {
  return (
    <>
      <color attach="background" args={['#bfe6f5']} />
      <fog attach="fog" args={['#bfe6f5', 80, 420]} />
      <hemisphereLight args={['#ffffff', '#9ccf6a', 1.1]} />
      <directionalLight position={[-30, 60, 40]} intensity={1.4} castShadow />
      <GroundPlane />
      <WorldChunks />
      <Player />
      <CameraRig />
      <CameraControls />
      <DevSceneHook />
    </>
  );
}
