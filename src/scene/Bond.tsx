import { useMemo } from 'react';
import { CylinderGeometry, Quaternion, TorusGeometry, Vector3 } from 'three';
import { COLORS, GEOMETRY } from '../content/theme';

export type BondOrder = 'single' | 'double' | 'partial';

interface BondProps {
  readonly start: readonly [number, number, number];
  readonly end: readonly [number, number, number];
  readonly order?: BondOrder;
  readonly color?: string;
  readonly radius?: number;
  readonly opacity?: number;
}

const sharedCylinder = new CylinderGeometry(1, 1, 1, 20);
const sharedCollar = new TorusGeometry(1.16, 0.22, 10, 20);
const UP = new Vector3(0, 1, 0);

export function Bond({
  start,
  end,
  order = 'single',
  color = COLORS.oxygen,
  radius = GEOMETRY.bondRadius,
  opacity = 1,
}: BondProps) {
  const transform = useMemo(() => {
    const a = new Vector3(start[0], start[1], start[2]);
    const b = new Vector3(end[0], end[1], end[2]);
    const dir = b.clone().sub(a);
    const length = dir.length();
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const quat = new Quaternion();
    if (length > 0.0001) {
      quat.setFromUnitVectors(UP, dir.clone().normalize());
    }
    const perp = new Vector3(-dir.y, dir.x, 0);
    if (perp.lengthSq() < 0.0001) {
      perp.set(0, 0, 1);
    }
    perp.normalize();
    return { mid, length, quat, perp };
  }, [start, end]);

  const transparent = opacity < 0.99;

  if (order === 'double') {
    const offset = radius * 1.48;
    const pA: [number, number, number] = [
      transform.mid.x + transform.perp.x * offset,
      transform.mid.y + transform.perp.y * offset,
      transform.mid.z + transform.perp.z * offset,
    ];
    const pB: [number, number, number] = [
      transform.mid.x - transform.perp.x * offset,
      transform.mid.y - transform.perp.y * offset,
      transform.mid.z - transform.perp.z * offset,
    ];
    return (
      <group>
        {[pA, pB].map((pos, idx) => (
          <mesh
            key={idx}
            geometry={sharedCylinder}
            position={pos}
            quaternion={transform.quat}
            scale={[radius * 0.72, transform.length, radius * 0.72]}
          >
            <meshPhysicalMaterial
              color={color}
              emissive={color}
              emissiveIntensity={0.2}
              roughness={0.24}
              metalness={0.42}
              clearcoat={0.7}
              clearcoatRoughness={0.18}
              transparent={transparent}
              opacity={opacity}
            />
          </mesh>
        ))}
      </group>
    );
  }

  if (order === 'partial') {
    const offset = radius * 1.45;
    const segments = [0.22, 0.5, 0.78];
    const a = new Vector3(start[0], start[1], start[2]);
    const b = new Vector3(end[0], end[1], end[2]);
    const segLen = transform.length * 0.16;

    return (
      <group>
        <mesh
          geometry={sharedCylinder}
          position={[
            transform.mid.x + transform.perp.x * offset * 0.65,
            transform.mid.y + transform.perp.y * offset * 0.65,
            transform.mid.z + transform.perp.z * offset * 0.65,
          ]}
          quaternion={transform.quat}
          scale={[radius * 0.72, transform.length, radius * 0.72]}
        >
          <meshPhysicalMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.18}
            roughness={0.25}
            metalness={0.42}
            clearcoat={0.68}
            clearcoatRoughness={0.2}
            transparent={transparent}
            opacity={opacity}
          />
        </mesh>
        {segments.map((t) => {
          const pt = a.clone().lerp(b, t);
          return (
            <mesh
              key={t}
              geometry={sharedCylinder}
              position={[
                pt.x - transform.perp.x * offset * 0.85,
                pt.y - transform.perp.y * offset * 0.85,
                pt.z - transform.perp.z * offset * 0.85,
              ]}
              quaternion={transform.quat}
              scale={[radius * 0.62, segLen, radius * 0.62]}
            >
              <meshPhysicalMaterial
                color={COLORS.ozone}
                emissive={COLORS.ozone}
                emissiveIntensity={0.55}
                roughness={0.2}
                metalness={0.18}
                clearcoat={0.75}
                transparent
                opacity={0.88 * opacity}
              />
            </mesh>
          );
        })}
      </group>
    );
  }

  return (
    <group
      position={[transform.mid.x, transform.mid.y, transform.mid.z]}
      quaternion={transform.quat}
    >
      <mesh geometry={sharedCylinder} scale={[radius, transform.length, radius]}>
        <meshPhysicalMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.14}
          roughness={0.28}
          metalness={0.38}
          clearcoat={0.62}
          clearcoatRoughness={0.2}
          transparent={transparent}
          opacity={opacity}
        />
      </mesh>
      <mesh geometry={sharedCollar} rotation={[Math.PI / 2, 0, 0]} scale={[radius, radius, radius * 0.8]}>
        <meshStandardMaterial
          color={COLORS.tinFoil}
          roughness={0.28}
          metalness={0.82}
          transparent={transparent}
          opacity={opacity * 0.72}
        />
      </mesh>
    </group>
  );
}
