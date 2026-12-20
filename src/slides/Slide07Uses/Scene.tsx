import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Atom, Droplets, Shield, Snowflake, Sparkles } from 'lucide-react';
import type { Group } from 'three';
import { Bond } from '../../scene/Bond';
import { OzoneMolecule } from '../../scene/Molecule';
import { OZONE_USES, type OzoneUseItem } from '../../content/facts';
import { COLORS, RENDER } from '../../content/theme';
import type { SlideSceneProps } from '../types';

const ORBIT_RADIUS = 1.85;

function renderUseIcon(icon: OzoneUseItem['icon']) {
  switch (icon) {
    case 'droplets':
      return <Droplets size={13} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles size={13} aria-hidden="true" />;
    case 'snowflake':
      return <Snowflake size={13} aria-hidden="true" />;
    case 'shield':
      return <Shield size={13} aria-hidden="true" />;
    case 'atom':
      return <Atom size={13} aria-hidden="true" />;
  }
}

export function Slide07Scene({ stepIndex, reducedMotion }: SlideSceneProps) {
  const centerRef = useRef<Group | null>(null);

  useFrame((_, rawDelta) => {
    if (!centerRef.current || reducedMotion) return;
    const delta = Math.min(rawDelta, RENDER.maxDeltaSec);
    centerRef.current.rotation.y += delta * 0.22;
  });

  return (
    <group position={[0, 0.08, 0]}>
      {/* Dual 3D orbital guide rings */}
      <mesh rotation={[0.1, 0, 0]}>
        <torusGeometry args={[ORBIT_RADIUS, 0.015, 10, 64]} />
        <meshBasicMaterial color={COLORS.oxygen} transparent opacity={0.22} />
      </mesh>
      <mesh rotation={[Math.PI * 0.42, 0.25, 0]}>
        <torusGeometry args={[ORBIT_RADIUS * 0.92, 0.01, 8, 64]} />
        <meshBasicMaterial color={COLORS.ozone} transparent opacity={0.14} />
      </mesh>

      {/* Central O3 hero molecule */}
      <group ref={centerRef}>
        <OzoneMolecule scale={0.66} leftBond="partial" rightBond="partial" glow />
      </group>

      {/* Five orbital use nodes with genuine 3D parallax depth */}
      {OZONE_USES.map((item, idx) => {
        const angle = (idx / OZONE_USES.length) * Math.PI * 2 + Math.PI / 2;
        const x = Math.cos(angle) * ORBIT_RADIUS;
        const y = Math.sin(angle) * ORBIT_RADIUS;
        const z = Math.sin(angle * 2) * 0.48;
        const isActive = idx === stepIndex;
        const labelYOffset = y > 1.2 ? -0.44 : y < -1.0 ? 0.44 : 0.42;

        return (
          <group key={item.id}>
            <Bond
              start={[0, 0, 0]}
              end={[x, y, z]}
              radius={isActive ? 0.024 : 0.011}
              color={isActive ? COLORS.ozone : COLORS.sourceNeutral}
              opacity={isActive ? 0.8 : 0.26}
            />
            <mesh position={[x, y, z]}>
              <sphereGeometry args={[isActive ? 0.23 : 0.14, 28, 20]} />
              <meshPhysicalMaterial
                color={isActive ? COLORS.ozone : COLORS.oxygen}
                emissive={isActive ? COLORS.ozone : COLORS.oxygen}
                emissiveIntensity={isActive ? 0.72 : 0.16}
                roughness={0.22}
                metalness={0.16}
                clearcoat={0.85}
                clearcoatRoughness={0.14}
              />
            </mesh>
            <Html position={[x, y + labelYOffset, z + 0.1]} center>
              <div
                className={isActive ? 'scene-label scene-label--ozone' : 'scene-label'}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                {renderUseIcon(item.icon)}
                <span>{item.label}</span>
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
}
