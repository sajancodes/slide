import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type { Group } from 'three';
import { Atom } from '../../scene/Atom';
import { Bond } from '../../scene/Bond';
import { DioxygenMolecule, Freon12Molecule, OzoneMolecule } from '../../scene/Molecule';
import { UVRay } from '../../scene/UVRay';
import { COLORS, RENDER } from '../../content/theme';
import { useSlideStore } from '../../store/slideStore';
import type { SlideSceneProps } from '../types';

export function Slide10Scene({ stepIndex, reducedMotion }: SlideSceneProps) {
  const cfcLoopPlaying = useSlideStore((s) => s.cfcLoopPlaying);
  const goToStep = useSlideStore((s) => s.goToStep);
  const incrementCfcDestroyed = useSlideStore((s) => s.incrementCfcDestroyed);

  const clGroupRef = useRef<Group | null>(null);
  const timerRef = useRef(0);
  const loopCycleRef = useRef(0);
  const animRef = useRef(0);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, RENDER.maxDeltaSec);
    if (!reducedMotion) {
      animRef.current += delta;
    }

    if (cfcLoopPlaying) {
      timerRef.current += delta;
      if (timerRef.current >= 1.5) {
        timerRef.current = 0;
        const nextStep = stepIndex === 3 ? 1 : stepIndex + 1;
        goToStep(nextStep);
        if (nextStep === 2 || nextStep === 1) {
          loopCycleRef.current += 1;
          // Escalate visibly across a few demo loops toward 100,000
          const jump = loopCycleRef.current < 3 ? 1 : loopCycleRef.current < 5 ? 1200 : 24000;
          incrementCfcDestroyed(jump);
        }
      }
    }

    if (clGroupRef.current) {
      const t = animRef.current;
      const angle = ((stepIndex / 4) * Math.PI * 2) - Math.PI * 0.5;
      const radius = 1.65;
      const hover = reducedMotion ? 0 : Math.sin(t * 2.2) * 0.08;
      clGroupRef.current.position.set(
        Math.cos(angle) * radius * 0.45,
        Math.sin(angle) * radius * 0.25 + hover,
        0.5,
      );
    }
  });

  return (
    <group position={[0, 0.05, 0]} scale={0.95}>
      {/* Dual 3D catalytic cycle rings */}
      <mesh rotation={[0.12, 0, 0]}>
        <torusGeometry args={[1.95, 0.018, 10, 64]} />
        <meshBasicMaterial color={COLORS.chlorine} transparent opacity={0.32} toneMapped={false} />
      </mesh>
      <mesh rotation={[Math.PI * 0.44, 0.18, 0]}>
        <torusGeometry args={[1.78, 0.01, 8, 64]} />
        <meshBasicMaterial color={COLORS.ozone} transparent opacity={0.14} />
      </mesh>

      {/* Step 0: UV splits CCl2F2 releasing red Cl• */}
      {stepIndex === 0 && (
        <group>
          <UVRay
            start={[-1.95, 1.9, 0.2]}
            end={[-0.25, 0.35, 0.1]}
            amplitude={0.1}
            waves={7}
            radius={0.036}
            reducedMotion={reducedMotion}
          />
          <Freon12Molecule position={[-0.3, -0.05, 0]} scale={1.08} detachedClOffset={0.65} />
          <Html position={[1.22, 1.82, 0.15]} center>
            <div className="scene-label scene-label--cl">Cl• free radical</div>
          </Html>
          <Html position={[-0.85, -1.42, 0]} center>
            <div className="scene-label">Freon-12 (CCl₂F₂)</div>
          </Html>
        </group>
      )}

      {/* Step 1: Cl• + O3 -> ClO• + O2 */}
      {stepIndex === 1 && (
        <group>
          <OzoneMolecule position={[0.65, 0.3, 0]} scale={0.95} />
          <group position={[-1.05, 0.35, 0.2]}>
            <Atom element="Cl" scale={1.1} radical emissiveIntensity={0.8} />
          </group>
          <Bond
            start={[-0.62, 0.32, 0.15]}
            end={[0.05, 0.3, 0.05]}
            color={COLORS.chlorine}
            radius={0.03}
            opacity={0.6}
          />
          <DioxygenMolecule position={[0.9, -1.15, -0.1]} scale={0.72} />
          <Html position={[-1.05, 1.15, 0.2]} center>
            <div className="scene-label scene-label--cl">Cl• attacks O₃</div>
          </Html>
          <Html position={[0.9, -1.7, 0]} center>
            <div className="scene-label">O₂ released</div>
          </Html>
        </group>
      )}

      {/* Step 2: ClO• -UV-> Cl• + O• */}
      {stepIndex === 2 && (
        <group>
          <UVRay
            start={[-1.85, 1.9, 0.2]}
            end={[-0.25, 0.35, 0.1]}
            amplitude={0.1}
            waves={7}
            radius={0.036}
            reducedMotion={reducedMotion}
          />
          <group position={[-0.7, 0.1, 0.2]}>
            <Atom element="Cl" scale={1.1} radical emissiveIntensity={0.85} />
          </group>
          <group position={[0.85, 0.1, 0.2]}>
            <Atom element="O" scale={1.08} radical emissiveIntensity={0.85} />
          </group>
          <Html position={[-0.7, 0.9, 0.2]} center>
            <div className="scene-label scene-label--cl">Cl• regenerated</div>
          </Html>
          <Html position={[0.85, 0.9, 0.2]} center>
            <div className="scene-label scene-label--uv">O• free atom</div>
          </Html>
        </group>
      )}

      {/* Step 3: O• + O3 -> 2 O2 while Cl• re-enters loop */}
      {stepIndex === 3 && (
        <group>
          <DioxygenMolecule position={[-0.8, 0.5, 0]} scale={0.82} />
          <DioxygenMolecule position={[0.95, 0.4, 0]} scale={0.82} />
          <group ref={clGroupRef}>
            <Atom element="Cl" scale={0.95} radical emissiveIntensity={0.9} />
          </group>
          <Html position={[0.05, 1.35, 0]} center>
            <div className="scene-label">2 O₂ formed</div>
          </Html>
          <Html position={[0, -1.25, 0.3]} center>
            <div className="scene-label scene-label--cl">Cl• re-enters loop</div>
          </Html>
        </group>
      )}
    </group>
  );
}
