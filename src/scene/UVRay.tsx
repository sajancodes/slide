import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CatmullRomCurve3, MeshBasicMaterial, TubeGeometry, Vector3 } from 'three';
import { COLORS, RENDER } from '../content/theme';

interface UVRayProps {
  readonly start: readonly [number, number, number];
  readonly end: readonly [number, number, number];
  readonly amplitude?: number;
  readonly waves?: number;
  readonly opacity?: number;
  readonly speed?: number;
  readonly phaseOffset?: number;
  readonly color?: string;
  readonly reducedMotion?: boolean;
  readonly radius?: number;
}

export function UVRay({
  start,
  end,
  amplitude = 0.09,
  waves = 6,
  opacity = 0.85,
  speed = 2.6,
  phaseOffset = 0,
  color = COLORS.uv,
  reducedMotion = false,
  radius = 0.028,
}: UVRayProps) {
  const matRef = useRef<MeshBasicMaterial | null>(null);
  const pulseRef = useRef<number>(phaseOffset);

  const geometry = useMemo(() => {
    const a = new Vector3(start[0], start[1], start[2]);
    const b = new Vector3(end[0], end[1], end[2]);
    const dir = b.clone().sub(a);
    const up = new Vector3(0, 1, 0);
    const perp = dir.clone().cross(up);
    if (perp.lengthSq() < 0.001) {
      perp.set(0, 0, 1);
    }
    perp.normalize();
    const perp2 = dir.clone().cross(perp).normalize();

    const pts: Vector3[] = [];
    const steps = 40;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const p = a.clone().lerp(b, t);
      const env = Math.sin(t * Math.PI);
      const wave = Math.sin(t * Math.PI * 2 * waves) * amplitude * (0.45 + 0.55 * env);
      p.addScaledVector(perp2, wave);
      pts.push(p);
    }
    const curve = new CatmullRomCurve3(pts);
    return new TubeGeometry(curve, 44, radius, 6, false);
  }, [start, end, amplitude, waves, radius]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((_, rawDelta) => {
    const mat = matRef.current;
    if (!mat) return;
    if (reducedMotion) {
      mat.opacity = opacity;
      return;
    }
    const delta = Math.min(rawDelta, RENDER.maxDeltaSec);
    pulseRef.current += delta * speed;
    const wave = 0.72 + 0.28 * Math.sin(pulseRef.current);
    mat.opacity = opacity * wave;
  });

  return (
    <mesh geometry={geometry}>
      <meshBasicMaterial
        ref={matRef}
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}
