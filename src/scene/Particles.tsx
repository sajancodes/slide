import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { InstancedMesh, Object3D, SphereGeometry } from 'three';
import { COLORS, RENDER } from '../content/theme';

interface ParticlesProps {
  readonly count?: number;
  readonly spread?: readonly [number, number, number];
  readonly radius?: number;
  readonly color?: string;
  readonly opacity?: number;
  readonly driftSpeed?: number;
  readonly reducedMotion?: boolean;
  readonly seed?: number;
}

const dummy = new Object3D();

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export function Particles({
  count = 240,
  spread = [28, 16, 18],
  radius = 0.032,
  color = COLORS.oxygen,
  opacity = 0.42,
  driftSpeed = 0.22,
  reducedMotion = false,
  seed = 17,
}: ParticlesProps) {
  const meshRef = useRef<InstancedMesh | null>(null);
  const geometry = useMemo(() => new SphereGeometry(1, 6, 5), []);

  const data = useMemo(() => {
    const base = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    const scales = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      const k = i * 4 + seed;
      base[i * 3] = (pseudoRandom(k) - 0.5) * spread[0];
      base[i * 3 + 1] = (pseudoRandom(k + 1) - 0.5) * spread[1];
      base[i * 3 + 2] = (pseudoRandom(k + 2) - 0.5) * spread[2];
      phases[i] = pseudoRandom(k + 3) * Math.PI * 2;
      scales[i] = radius * (0.55 + pseudoRandom(k + 5) * 0.9);
    }
    return { base, phases, scales };
  }, [count, spread, radius, seed]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    for (let i = 0; i < count; i += 1) {
      dummy.position.set(data.base[i * 3], data.base[i * 3 + 1], data.base[i * 3 + 2]);
      dummy.scale.setScalar(data.scales[i]);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [count, data]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const timeRef = useRef(0);

  useFrame((_, rawDelta) => {
    const mesh = meshRef.current;
    if (!mesh || reducedMotion || driftSpeed === 0) return;
    const delta = Math.min(rawDelta, RENDER.maxDeltaSec);
    timeRef.current += delta * driftSpeed;
    const t = timeRef.current;

    for (let i = 0; i < count; i += 1) {
      const phase = data.phases[i];
      const bx = data.base[i * 3];
      const by = data.base[i * 3 + 1];
      const bz = data.base[i * 3 + 2];
      dummy.position.set(
        bx + Math.sin(t + phase) * 0.14,
        by + Math.cos(t * 0.8 + phase * 1.3) * 0.12,
        bz,
      );
      dummy.scale.setScalar(data.scales[i]);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, undefined, count]}
      frustumCulled={false}
    >
      <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} />
    </instancedMesh>
  );
}
