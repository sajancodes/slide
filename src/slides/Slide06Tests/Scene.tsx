import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Color, type Mesh, type MeshPhysicalMaterial } from 'three';
import { COLORS, RENDER } from '../../content/theme';
import type { SlideSceneProps } from '../types';

const clearColor = new Color(COLORS.kiClear);
const blueColor = new Color(COLORS.starchBlue);
const mercuryShiny = new Color(COLORS.mercury);
const mercuryDark = new Color(COLORS.mercuryOxide);

const BUBBLES = 12;

export function Slide06Scene({ stepIndex, reducedMotion }: SlideSceneProps) {
  const liquidMatRef = useRef<MeshPhysicalMaterial | null>(null);
  const bubbleRefs = useRef<(Mesh | null)[]>([]);
  const dropRef = useRef<Mesh | null>(null);
  const tailRef = useRef<Mesh | null>(null);
  const dropMatRef = useRef<MeshPhysicalMaterial | null>(null);

  const progressRef = useRef(0);
  const kiLerp = useRef(0);
  const tailLerp = useRef(0);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, RENDER.maxDeltaSec);
    if (!reducedMotion) {
      progressRef.current += delta;
    }
    const t = progressRef.current;

    if (stepIndex === 0) {
      kiLerp.current = reducedMotion ? 1 : Math.min(1, kiLerp.current + delta * 0.28);
      tailLerp.current = 0;
    } else {
      tailLerp.current = reducedMotion ? 1 : Math.min(1, tailLerp.current + delta * 0.35);
      kiLerp.current = 0;
    }

    if (liquidMatRef.current) {
      liquidMatRef.current.color.copy(clearColor).lerp(blueColor, kiLerp.current);
      liquidMatRef.current.emissive.copy(blueColor);
      liquidMatRef.current.emissiveIntensity = kiLerp.current * 0.42;
      liquidMatRef.current.opacity = 0.48 + kiLerp.current * 0.36;
    }

    for (let i = 0; i < BUBBLES; i += 1) {
      const b = bubbleRefs.current[i];
      if (!b) continue;
      const frac = (t * 0.55 + i * 0.13) % 1;
      b.position.set(
        -0.35 + Math.sin(t * 2.1 + i * 1.9) * 0.24,
        -0.95 + frac * 1.68,
        Math.cos(i * 2.1) * 0.24,
      );
    }

    if (dropRef.current && tailRef.current && dropMatRef.current) {
      const k = tailLerp.current;
      dropRef.current.scale.set(1.0 + k * 0.38, 0.56 - k * 0.18, 0.96 - k * 0.14);
      dropRef.current.position.x = -0.35 * k;
      tailRef.current.scale.set(0.16 + k * 1.28, 0.22 - k * 0.08, 0.48 - k * 0.12);
      tailRef.current.position.x = 0.28 + k * 0.65;
      tailRef.current.visible = k > 0.08;
      dropMatRef.current.color.copy(mercuryShiny).lerp(mercuryDark, k * 0.8);
      dropMatRef.current.roughness = 0.06 + k * 0.72;
      dropMatRef.current.metalness = 0.98 - k * 0.56;
    }
  });

  return (
    <group position={[0, -0.1, 0]}>
      {stepIndex === 0 ? (
        <group>
          {/* Borosilicate delivery tube dipping into solution */}
          <mesh position={[-0.35, 0.72, 0]}>
            <cylinderGeometry args={[0.075, 0.075, 2.85, 24]} />
            <meshPhysicalMaterial color={COLORS.glass} transparent opacity={0.44} roughness={0.08} clearcoat={1} />
          </mesh>
          <mesh position={[-0.35, 2.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.075, 0.018, 8, 20]} />
            <meshPhysicalMaterial color={COLORS.glass} roughness={0.1} clearcoat={1} transparent opacity={0.62} />
          </mesh>

          {/* Liquid volume transitioning clear -> deep starch-iodine blue */}
          <mesh position={[0, -0.22, 0]}>
            <cylinderGeometry args={[1.12, 1.12, 1.62, 44]} />
            <meshPhysicalMaterial
              ref={liquidMatRef}
              color={COLORS.kiClear}
              transparent
              opacity={0.48}
              roughness={0.12}
              metalness={0.04}
              clearcoat={0.9}
              clearcoatRoughness={0.08}
            />
          </mesh>
          {/* Crisp top liquid meniscus ring */}
          <mesh position={[0, 0.59, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.1, 0.025, 10, 44]} />
            <meshPhysicalMaterial color={COLORS.glass} roughness={0.08} clearcoat={1} transparent opacity={0.45} />
          </mesh>

          {/* Rising glowing ozone bubbles */}
          {Array.from({ length: BUBBLES }, (_, i) => (
            <mesh
              key={i}
              ref={(el) => {
                bubbleRefs.current[i] = el;
              }}
            >
              <sphereGeometry args={[0.064 + (i % 3) * 0.018, 16, 12]} />
              <meshPhysicalMaterial
                color={COLORS.ozone}
                emissive={COLORS.ozone}
                emissiveIntensity={0.7}
                transparent
                opacity={0.86}
                clearcoat={1}
                roughness={0.08}
              />
            </mesh>
          ))}

          {/* Thick beveled glass beaker base */}
          <mesh position={[0, -1.14, 0]}>
            <cylinderGeometry args={[1.2, 1.24, 0.14, 44]} />
            <meshPhysicalMaterial color={COLORS.glass} transparent opacity={0.48} roughness={0.08} clearcoat={1} />
          </mesh>

          {/* Outer clearcoat glass beaker wall */}
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[1.22, 1.2, 2.38, 48, 1, true]} />
            <meshPhysicalMaterial
              color={COLORS.glass}
              transparent
              opacity={0.22}
              roughness={0.06}
              metalness={0.06}
              clearcoat={1}
              clearcoatRoughness={0.05}
              ior={1.52}
              side={2}
              depthWrite={false}
            />
          </mesh>
          {/* Flared glass beaker lip & graduation tick rings */}
          <mesh position={[0, 1.27, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.23, 0.048, 12, 48]} />
            <meshPhysicalMaterial color={COLORS.glass} roughness={0.08} metalness={0.12} clearcoat={1} transparent opacity={0.62} />
          </mesh>
          {[-0.65, -0.1, 0.45].map((gy) => (
            <mesh key={gy} position={[0, gy, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.215, 0.009, 6, 48, Math.PI * 0.42]} />
              <meshBasicMaterial color={COLORS.oxygen} transparent opacity={0.34} />
            </mesh>
          ))}

          <Html position={[0, -1.58, 0]} center>
            <div className="scene-label scene-label--ozone">KI (pH 9.2) + Starch → Deep blue</div>
          </Html>
        </group>
      ) : (
        <group rotation={[0.36, -0.22, 0]}>
          {/* Optical bevelled glass plate */}
          <mesh position={[0, -0.45, 0]}>
            <boxGeometry args={[4.2, 0.18, 2.45]} />
            <meshPhysicalMaterial
              color={COLORS.glassPlate}
              transparent
              opacity={0.44}
              roughness={0.08}
              metalness={0.12}
              clearcoat={1}
              clearcoatRoughness={0.05}
            />
          </mesh>
          {/* Liquid mercury meniscus droplet oxidizing to Hg2O */}
          <mesh ref={dropRef} position={[0, -0.02, 0]}>
            <sphereGeometry args={[0.72, 44, 32]} />
            <meshPhysicalMaterial
              ref={dropMatRef}
              color={COLORS.mercury}
              roughness={0.05}
              metalness={0.98}
              clearcoat={0.9}
              envMapIntensity={1.4}
            />
          </mesh>
          <mesh ref={tailRef} position={[0.45, -0.26, 0]} visible={false}>
            <sphereGeometry args={[0.72, 32, 24]} />
            <meshStandardMaterial color={COLORS.mercuryOxide} roughness={0.84} metalness={0.28} />
          </mesh>
          <Html position={[0, -1.18, 0.45]} center>
            <div className="scene-label">Black Hg₂O film sticks to glass</div>
          </Html>
        </group>
      )}
    </group>
  );
}
