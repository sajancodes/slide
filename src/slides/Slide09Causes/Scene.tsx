import { useEffect, useMemo } from 'react';
import { Html } from '@react-three/drei';
import { CatmullRomCurve3, TubeGeometry, Vector3 } from 'three';
import { Earth } from '../../scene/Earth';
import { DEPLETION_CAUSES } from '../../content/facts';
import { COLORS } from '../../content/theme';
import type { SlideSceneProps } from '../types';

interface ArcLayout {
  readonly start: readonly [number, number, number];
  readonly tip: readonly [number, number, number];
  readonly labelOffset: readonly [number, number, number];
}

const ARC_LAYOUTS: readonly ArcLayout[] = [
  // 0: CFC gases (primary right)
  { start: [1.55, 0.15, 0.4], tip: [2.58, 0.92, 0.25], labelOffset: [0, 0.36, 0] },
  // 1: Fossil fuels & organic matter (upper right)
  { start: [0.85, 1.28, 0.25], tip: [1.85, 2.02, 0.1], labelOffset: [0.15, 0.32, 0] },
  // 2: Nitrogenous fertilisers (top)
  { start: [-0.25, 1.5, 0.35], tip: [-0.65, 2.25, 0.1], labelOffset: [0, 0.3, 0] },
  // 3: Nuclear tests (upper left)
  { start: [-1.25, 0.9, 0.35], tip: [-2.18, 1.48, 0.15], labelOffset: [-0.15, 0.3, 0] },
  // 4: Rockets & supersonic transport (mid left)
  { start: [-1.52, -0.1, 0.35], tip: [-2.45, 0.28, 0.15], labelOffset: [-0.1, -0.34, 0] },
  // 5: Industry & factories (lower right)
  { start: [1.32, -0.82, 0.35], tip: [2.35, -1.25, 0.2], labelOffset: [0, -0.34, 0] },
];

function EmissionArc({
  layout,
  isPrimary,
  dimmed,
  label,
}: {
  readonly layout: ArcLayout;
  readonly isPrimary: boolean;
  readonly dimmed: boolean;
  readonly label: string;
}) {
  const geometry = useMemo(() => {
    const start = new Vector3(layout.start[0], layout.start[1], layout.start[2]);
    const end = new Vector3(layout.tip[0], layout.tip[1], layout.tip[2]);
    const mid = start.clone().lerp(end, 0.5);
    mid.y += isPrimary ? 0.34 : 0.2;
    const curve = new CatmullRomCurve3([start, mid, end]);
    return new TubeGeometry(curve, 24, isPrimary ? 0.042 : 0.02, 8, false);
  }, [layout, isPrimary]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const color = isPrimary ? COLORS.chlorine : COLORS.sourceNeutral;
  const opacity = isPrimary ? 0.95 : dimmed ? 0.16 : 0.56;

  return (
    <group>
      <mesh geometry={geometry}>
        <meshBasicMaterial color={color} transparent opacity={opacity} toneMapped={false} />
      </mesh>
      <mesh position={[layout.tip[0], layout.tip[1], layout.tip[2]]}>
        <sphereGeometry args={[isPrimary ? 0.11 : 0.065, 12, 10]} />
        <meshBasicMaterial color={color} transparent opacity={opacity} toneMapped={false} />
      </mesh>
      {(!dimmed || isPrimary) && (
        <Html
          position={[
            layout.tip[0] + layout.labelOffset[0],
            layout.tip[1] + layout.labelOffset[1],
            layout.tip[2] + layout.labelOffset[2],
          ]}
          center
        >
          <div className={isPrimary ? 'scene-label scene-label--cl' : 'scene-label'}>
            {label}
          </div>
        </Html>
      )}
    </group>
  );
}

export function Slide09Scene({ stepIndex, reducedMotion }: SlideSceneProps) {
  return (
    <group position={[0, -0.04, 0]}>
      <Earth
        scale={0.72}
        rotation={[0.25, 0.2, 0]}
        spinSpeed={0.05}
        ozoneOpacity={stepIndex === 1 ? 0.52 : 0.82}
        holeAmount={stepIndex === 1 ? 0.28 : 0.08}
        reducedMotion={reducedMotion}
      />

      {DEPLETION_CAUSES.map((cause, idx) => {
        const layout = ARC_LAYOUTS[idx] ?? ARC_LAYOUTS[0];
        return (
          <EmissionArc
            key={cause.id}
            layout={layout}
            isPrimary={Boolean(cause.isPrimary)}
            dimmed={stepIndex === 1}
            label={cause.label}
          />
        );
      })}
    </group>
  );
}
