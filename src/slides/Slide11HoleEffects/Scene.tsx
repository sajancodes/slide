import { Html } from '@react-three/drei';
import { Earth } from '../../scene/Earth';
import type { SlideSceneProps } from '../types';

export function Slide11Scene({ stepIndex, reducedMotion }: SlideSceneProps) {
  const holeAmount = 0.42 + stepIndex * 0.19;

  return (
    <group position={[0, -0.05, 0]}>
      <Earth
        scale={0.94}
        polarOrientation="south-up"
        spinSpeed={0.04}
        ozoneOpacity={0.94}
        holeAmount={holeAmount}
        heatTint={0.12 + stepIndex * 0.14}
        reducedMotion={reducedMotion}
      />
      <Html position={[0, 1.5, 1.45]} center>
        <div className="scene-label scene-label--cl">Antarctic ozone hole</div>
      </Html>
    </group>
  );
}
