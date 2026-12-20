import { useEffect, useMemo } from 'react';
import { SphereGeometry, TorusGeometry } from 'three';
import { COLORS, GEOMETRY } from '../content/theme';

export type AtomElement = 'O' | 'O3' | 'Cl' | 'C' | 'F';

interface AtomProps {
  readonly element: AtomElement;
  readonly position?: readonly [number, number, number];
  readonly scale?: number;
  readonly emissiveIntensity?: number;
  readonly radical?: boolean;
  readonly opacity?: number;
}

const sharedSphere = new SphereGeometry(1, 40, 28);
const sharedRadicalRing = new TorusGeometry(1.32, 0.046, 12, 40);
const sharedRadicalRingOuter = new TorusGeometry(1.48, 0.02, 8, 44);

export function getAtomStyle(element: AtomElement): {
  readonly color: string;
  readonly emissive: string;
  readonly radius: number;
  readonly roughness: number;
  readonly metalness: number;
  readonly clearcoat: number;
  readonly baseEmissive: number;
} {
  switch (element) {
    case 'O3':
      return {
        color: COLORS.ozone,
        emissive: COLORS.ozone,
        radius: GEOMETRY.atomRadiusOxygen,
        roughness: 0.24,
        metalness: 0.16,
        clearcoat: 0.85,
        baseEmissive: 0.2,
      };
    case 'Cl':
      return {
        color: COLORS.chlorine,
        emissive: COLORS.chlorine,
        radius: GEOMETRY.atomRadiusChlorine,
        roughness: 0.22,
        metalness: 0.18,
        clearcoat: 0.8,
        baseEmissive: 0.36,
      };
    case 'C':
      return {
        color: COLORS.carbon,
        emissive: COLORS.carbon,
        radius: GEOMETRY.atomRadiusCarbon,
        roughness: 0.42,
        metalness: 0.34,
        clearcoat: 0.55,
        baseEmissive: 0.05,
      };
    case 'F':
      return {
        color: COLORS.fluorine,
        emissive: COLORS.fluorine,
        radius: GEOMETRY.atomRadiusFluorine,
        roughness: 0.28,
        metalness: 0.12,
        clearcoat: 0.72,
        baseEmissive: 0.12,
      };
    case 'O':
    default:
      return {
        color: COLORS.oxygen,
        emissive: COLORS.oxygen,
        radius: GEOMETRY.atomRadiusOxygen,
        roughness: 0.22,
        metalness: 0.14,
        clearcoat: 0.82,
        baseEmissive: 0.15,
      };
  }
}

export function Atom({
  element,
  position = [0, 0, 0],
  scale = 1,
  emissiveIntensity,
  radical = false,
  opacity = 1,
}: AtomProps) {
  const style = useMemo(() => getAtomStyle(element), [element]);
  const r = style.radius * scale;
  const isTransparent = opacity < 0.99;

  useEffect(() => {
    return () => {
      // shared geometries are intentionally module-scoped and reused
    };
  }, []);

  const ringColor = element === 'Cl' ? COLORS.chlorine : COLORS.uv;

  return (
    <group position={[position[0], position[1], position[2]]}>
      <mesh geometry={sharedSphere} scale={r}>
        <meshPhysicalMaterial
          color={style.color}
          emissive={style.emissive}
          emissiveIntensity={emissiveIntensity ?? style.baseEmissive}
          roughness={style.roughness}
          metalness={style.metalness}
          clearcoat={style.clearcoat}
          clearcoatRoughness={0.14}
          reflectivity={0.92}
          envMapIntensity={1.15}
          transparent={isTransparent}
          opacity={opacity}
        />
      </mesh>
      {radical && (
        <group scale={r}>
          <mesh geometry={sharedRadicalRing} rotation={[Math.PI * 0.18, 0.22, 0]}>
            <meshBasicMaterial
              color={ringColor}
              transparent
              opacity={0.86 * opacity}
              toneMapped={false}
            />
          </mesh>
          <mesh geometry={sharedRadicalRingOuter} rotation={[-Math.PI * 0.34, 0.55, 0.15]}>
            <meshBasicMaterial
              color={ringColor}
              transparent
              opacity={0.4 * opacity}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}
