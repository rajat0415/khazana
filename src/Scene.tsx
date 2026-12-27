// The 3D world: lights, sky, ground, loaded chunks, player and camera.
import { WorldChunks } from './world/WorldChunks';
import { GroundPlane } from './world/GroundPlane';
import { Player } from './player/Player';
import { CameraRig } from './camera/CameraRig';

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
    </>
  );
}
