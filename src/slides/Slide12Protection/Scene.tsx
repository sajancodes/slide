import { Html } from '@react-three/drei';
import { Earth } from '../../scene/Earth';
import type { SlideSceneProps } from '../types';

export function Slide12Scene({ stepIndex, reducedMotion }: SlideSceneProps) {
  // Hole heals progressively across steps 0 -> 5
  const healProgress = Math.min(1, stepIndex / 5);
  const holeAmount = Math.max(0, 0.85 * (1 - healProgress));

  return (
    <group position={[0, -0.05, 0]}>
      <Earth
        scale={0.94}
        polarOrientation="south-up"
        spinSpeed={0.05}
        ozoneOpacity={0.62 + healProgress * 0.34}
        holeAmount={holeAmount}
        reducedMotion={reducedMotion}
      />
      <Html position={[0, 1.55, 1.4]} center>
        <div className="scene-label scene-label--ozone">
          {healProgress >= 1 ? 'Shield restored' : `Recovery · ${Math.round(healProgress * 100)}%`}
        </div>
      </Html>
    </group>
  );
}
