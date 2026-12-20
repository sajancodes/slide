import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { Atom } from '../../scene/Atom';
import { DioxygenMolecule, OzoneMolecule } from '../../scene/Molecule';
import { Particles } from '../../scene/Particles';
import { UVRay } from '../../scene/UVRay';
import { COLORS, RENDER } from '../../content/theme';
import type { SlideSceneProps } from '../types';

export function Slide03Scene({ stepIndex, reducedMotion }: SlideSceneProps) {
  const splitRef = useRef<Group | null>(null);
  const progressRef = useRef(0);
  const freeAtomARef = useRef<Group | null>(null);
  const freeAtomBRef = useRef<Group | null>(null);
  const heroO3Ref = useRef<Group | null>(null);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, RENDER.maxDeltaSec);
    if (!reducedMotion) {
      progressRef.current += delta;
    }
    const t = progressRef.current;

    if (splitRef.current) {
      splitRef.current.rotation.z = reducedMotion ? 0.15 : Math.sin(t * 0.65) * 0.12;
      splitRef.current.rotation.y = reducedMotion ? 0.1 : Math.sin(t * 0.45) * 0.25;
    }

    if (freeAtomARef.current && freeAtomBRef.current) {
      const sep = stepIndex === 0 ? 0.62 : stepIndex === 1 ? 1.5 : 1.65;
      freeAtomARef.current.position.set(
        stepIndex === 2 ? -0.15 : -sep * 0.65,
        stepIndex === 2 ? -0.15 : Math.sin(t * 1.4) * 0.08 + 0.45,
        0.15,
      );
      freeAtomBRef.current.position.set(
        sep * 0.85,
        stepIndex === 2 ? 0.85 : -Math.sin(t * 1.4) * 0.08 + 0.3,
        0.35,
      );
    }

    if (heroO3Ref.current) {
      heroO3Ref.current.rotation.y = reducedMotion ? 0.2 : Math.sin(t * 0.55) * 0.38;
      heroO3Ref.current.rotation.x = reducedMotion ? 0.05 : Math.cos(t * 0.4) * 0.1;
    }
  });

  return (
    <group position={[0, 0.05, 0]} scale={0.92}>
      {/* Open 3D spherical reaction chamber rings */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -1.65, 0]}>
        <torusGeometry args={[2.15, 0.018, 10, 64]} />
        <meshStandardMaterial color={COLORS.oxygen} metalness={0.65} roughness={0.35} transparent opacity={0.32} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 1.65, 0]}>
        <torusGeometry args={[2.15, 0.018, 10, 64]} />
        <meshStandardMaterial color={COLORS.oxygen} metalness={0.65} roughness={0.35} transparent opacity={0.22} />
      </mesh>
      <mesh rotation={[0, 0, 0]}>
        <torusGeometry args={[2.25, 0.012, 8, 64]} />
        <meshBasicMaterial color={COLORS.ozone} transparent opacity={0.18} />
      </mesh>

      <Particles
        count={42}
        spread={[4.0, 2.9, 2.4]}
        radius={0.042}
        color={COLORS.oxygen}
        opacity={0.34}
        driftSpeed={0.32}
        reducedMotion={reducedMotion}
        seed={31}
      />

      {/* Ambient 3D depth O2 spectators */}
      <DioxygenMolecule position={[-1.45, -0.95, -0.8]} rotation={[0.3, 0.5, 0.4]} scale={0.55} opacity={0.7} />
      <DioxygenMolecule position={[1.5, -0.85, -0.75]} rotation={[-0.25, -0.6, 0.2]} scale={0.55} opacity={0.7} />
      <DioxygenMolecule position={[-1.4, 0.98, -0.85]} rotation={[0.25, 0.3, -0.35]} scale={0.52} opacity={0.55} />
      <DioxygenMolecule position={[1.4, 1.0, -1.0]} rotation={[-0.35, 0.4, 0.25]} scale={0.46} opacity={0.48} />

      {/* Step 0: intact O2 waiting for UV */}
      {stepIndex === 0 && (
        <group ref={splitRef} position={[0, 0.22, 0.28]}>
          <DioxygenMolecule scale={1.18} />
        </group>
      )}

      {/* Step 1: UV ray hits and splits O2 into two free O atoms */}
      {stepIndex === 1 && (
        <group>
          <UVRay
            start={[-1.95, 2.25, 0.3]}
            end={[-0.18, 0.45, 0.2]}
            amplitude={0.1}
            waves={7}
            radius={0.038}
            reducedMotion={reducedMotion}
          />
          <group ref={freeAtomARef}>
            <Atom element="O" scale={1.12} emissiveIntensity={0.8} radical />
          </group>
          <group ref={freeAtomBRef}>
            <Atom element="O" scale={1.12} emissiveIntensity={0.8} radical />
          </group>
        </group>
      )}

      {/* Step 2: Free O combines with O2 into glowing bent O3 */}
      {stepIndex === 2 && (
        <group>
          <group ref={heroO3Ref} position={[0.05, 0.15, 0.3]}>
            <OzoneMolecule scale={1.2} leftBond="double" rightBond="single" glow />
          </group>
          <group ref={freeAtomBRef}>
            <Atom element="O" scale={0.88} emissiveIntensity={0.62} radical />
          </group>
          <DioxygenMolecule position={[-1.45, -0.15, 0.2]} scale={0.72} opacity={0.75} />
        </group>
      )}
    </group>
  );
}
