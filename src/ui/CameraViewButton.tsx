// Cycles the 4 camera views. The choice is remembered (see cameraStore).
import { useCameraStore } from '../camera/cameraStore';

const LABELS: Record<string, string> = {
  third: 'Third-person',
  overShoulder: 'Over shoulder',
  first: 'First-person',
  birdsEye: "Bird's-eye",
};

export function CameraViewButton() {
  const view = useCameraStore((s) => s.view);
  const cycleView = useCameraStore((s) => s.cycleView);

  return (
    <button
      onClick={cycleView}
      aria-label="Change camera view"
      style={{
        position: 'absolute',
        right: 16,
        bottom: 34,
        font: "inherit",
        fontWeight: 700,
        fontSize: 14,
        padding: '10px 16px',
        border: '2px solid #fff',
        borderRadius: 20,
        background: 'rgba(43,26,16,0.72)',
        color: '#fff6dc',
        cursor: 'pointer',
      }}
    >
      📷 {LABELS[view] ?? view}
    </button>
  );
}
