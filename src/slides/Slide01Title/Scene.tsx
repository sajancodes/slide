import { Earth } from '../../scene/Earth';
import type { SlideSceneProps } from '../types';

export function Slide01Scene({ reducedMotion }: SlideSceneProps) {
  return (
    <group position={[0, 0, 0]}>
      <Earth
        scale={0.98}
        rotation={[0.22, 0.4, -0.14]}
        spinSpeed={0.07}
        ozoneOpacity={0.88}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
