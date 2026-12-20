import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { TorusGeometry, type Group } from 'three';
import { DioxygenMolecule, OzoneMolecule, getOzoneAtomPositions } from '../../scene/Molecule';
import { STRUCTURE_FACTS } from '../../content/facts';
import { COLORS, GEOMETRY, RENDER } from '../../content/theme';
import { useSlideStore } from '../../store/slideStore';
import type { SlideSceneProps } from '../types';

export function Slide05Scene({ stepIndex, reducedMotion }: SlideSceneProps) {
  const structureMode = useSlideStore((s) => s.structureMode);
  const resonanceAuto = useSlideStore((s) => s.resonanceAuto);
  const setStructureMode = useSlideStore((s) => s.setStructureMode);
  const cameraUserRotated = useSlideStore((s) => s.cameraUserRotated);

  const moleculeRef = useRef<Group | null>(null);
  const swapTimer = useRef(0);

  const arcGeo = useMemo(() => {
    const angleRad = (GEOMETRY.ozoneBondAngleDeg * Math.PI) / 180;
    return new TorusGeometry(0.68, 0.02, 10, 32, angleRad);
  }, []);

  useEffect(() => {
    return () => {
      arcGeo.dispose();
    };
  }, [arcGeo]);

  const pts = useMemo(() => getOzoneAtomPositions(), []);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, RENDER.maxDeltaSec);

    if (resonanceAuto && structureMode !== 'hybrid') {
      swapTimer.current += delta;
      if (swapTimer.current >= 1.35) {
        swapTimer.current = 0;
        setStructureMode(structureMode === 'resonanceA' ? 'resonanceB' : 'resonanceA');
      }
    }

    if (moleculeRef.current && !cameraUserRotated && !reducedMotion) {
      moleculeRef.current.rotation.y += delta * 0.14;
    }
  });

  const effectiveMode = stepIndex === 1 && structureMode === 'resonanceA' ? 'hybrid' : structureMode;
  const leftBond = effectiveMode === 'hybrid' ? 'partial' : effectiveMode === 'resonanceA' ? 'double' : 'single';
  const rightBond = effectiveMode === 'hybrid' ? 'partial' : effectiveMode === 'resonanceA' ? 'single' : 'double';

  const startAngle = -Math.PI / 2 - ((GEOMETRY.ozoneBondAngleDeg / 2) * Math.PI) / 180;

  return (
    <group position={[0, 0.08, 0]}>
      <group ref={moleculeRef} scale={1.06} position={[0, 0.22, 0]}>
        <OzoneMolecule leftBond={leftBond} rightBond={rightBond} glow />

        {/* Angle arc showing 116.8 degrees */}
        <mesh
          geometry={arcGeo}
          position={[pts.center[0], pts.center[1], 0]}
          rotation={[0, 0, startAngle]}
        >
          <meshBasicMaterial color={COLORS.uv} transparent opacity={0.92} toneMapped={false} />
        </mesh>

        {/* Subtle equatorial plane ring for 3D depth perception */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.3, 0]}>
          <torusGeometry args={[1.65, 0.008, 6, 64]} />
          <meshBasicMaterial color={COLORS.ozone} transparent opacity={0.14} />
        </mesh>

        <Html position={[pts.center[0], pts.center[1] - 0.96, 0]} center>
          <div className="scene-label scene-label--uv">{STRUCTURE_FACTS.bondAngleDeg}°</div>
        </Html>

        <Html
          position={[(pts.center[0] + pts.left[0]) * 0.56 - 0.2, (pts.center[1] + pts.left[1]) * 0.56 + 0.36, 0]}
          center
        >
          <div className="scene-label scene-label--ozone">
            {STRUCTURE_FACTS.bondLengthAngstrom} Å
          </div>
        </Html>
      </group>

      {/* Small O2 comparison molecule */}
      <group position={[0.45, -1.55, 0.2]}>
        <DioxygenMolecule scale={0.56} opacity={0.92} />
        <Html position={[0, -0.52, 0]} center>
          <div className="scene-label">O₂ double bond comparison</div>
        </Html>
      </group>
    </group>
  );
}
