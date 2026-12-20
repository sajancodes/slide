import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BackSide, Color, ShaderMaterial } from 'three';
import { Earth } from '../../scene/Earth';
import { UVRay } from '../../scene/UVRay';
import { COLORS, GEOMETRY, RENDER } from '../../content/theme';
import { useSlideStore } from '../../store/slideStore';
import type { SlideSceneProps } from '../types';

const RAY_OFFSETS_Y = [-1.15, -0.55, 0.0, 0.55, 1.15];

const SUN_SURFACE_VERTEX = `
varying vec3 vNormalWorld;
varying vec3 vViewDir;
varying vec3 vPos;

void main() {
  vPos = position;
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vNormalWorld = normalize(mat3(modelMatrix) * normal);
  vViewDir = normalize(cameraPosition - worldPos.xyz);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

const SUN_SURFACE_FRAGMENT = `
uniform float uTime;
uniform vec3 uCoreColor;
uniform vec3 uCoronaColor;
varying vec3 vNormalWorld;
varying vec3 vViewDir;
varying vec3 vPos;

float hash(vec3 p) {
  return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453);
}

float noise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
        mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
        mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
    f.z
  );
}

void main() {
  float n = noise(vPos * 4.2 + uTime * 0.28) * 0.65 + noise(vPos * 8.5 - uTime * 0.22) * 0.35;
  float rim = pow(1.0 - max(dot(vNormalWorld, vViewDir), 0.0), 1.85);
  vec3 col = mix(uCoreColor, uCoronaColor, smoothstep(0.25, 0.85, n) * 0.6 + rim * 0.55);
  gl_FragColor = vec4(col * (1.0 + rim * 0.25), 1.0);
}
`;

const SUN_HALO_FRAGMENT = `
uniform vec3 uColor;
varying vec3 vNormalWorld;
varying vec3 vViewDir;

void main() {
  float ndotv = abs(dot(vNormalWorld, vViewDir));
  float fade = pow(smoothstep(0.0, 0.92, ndotv), 2.1);
  gl_FragColor = vec4(uColor, fade * 0.62);
}
`;

export function Slide08Scene({ reducedMotion }: SlideSceneProps) {
  const ozoneShieldOn = useSlideStore((s) => s.ozoneShieldOn);

  const sunSurfaceMat = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uCoreColor: { value: new Color(COLORS.sunCore) },
          uCoronaColor: { value: new Color(COLORS.sunCorona) },
        },
        vertexShader: SUN_SURFACE_VERTEX,
        fragmentShader: SUN_SURFACE_FRAGMENT,
        toneMapped: false,
      }),
    [],
  );

  const haloMat = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uColor: { value: new Color(COLORS.sunCorona) },
        },
        vertexShader: SUN_SURFACE_VERTEX,
        fragmentShader: SUN_HALO_FRAGMENT,
        transparent: true,
        depthWrite: false,
        side: BackSide,
        blending: AdditiveBlending,
        toneMapped: false,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      sunSurfaceMat.dispose();
      haloMat.dispose();
    };
  }, [sunSurfaceMat, haloMat]);

  useFrame((_, rawDelta) => {
    if (reducedMotion) return;
    sunSurfaceMat.uniforms.uTime.value += Math.min(rawDelta, RENDER.maxDeltaSec);
  });

  const sunX = -1.75;
  const earthX = 1.45;
  const earthScale = 0.72;
  const shellHitX = earthX - GEOMETRY.ozoneShellRadius * earthScale;
  const surfaceHitX = earthX - GEOMETRY.earthRadius * earthScale + 0.25;

  return (
    <group>
      {/* Animated plasma Sun emitter */}
      <group position={[sunX, 0, 0]}>
        <mesh material={sunSurfaceMat}>
          <sphereGeometry args={[0.56, 36, 28]} />
        </mesh>
        <mesh material={haloMat}>
          <sphereGeometry args={[1.1, 32, 24]} />
        </mesh>
      </group>

      {/* Incoming UV rays distributed in slight 3D cone */}
      {RAY_OFFSETS_Y.map((ry, idx) => {
        const zOff = (idx - 2) * 0.14;
        const curvature = Math.sqrt(Math.max(0.2, 1 - (ry / 2.2) ** 2));
        const endX = ozoneShieldOn
          ? shellHitX + (1 - curvature) * 0.85
          : surfaceHitX + (1 - curvature) * 0.9;
        return (
          <UVRay
            key={`${ozoneShieldOn ? 'on' : 'off'}-${ry}`}
            start={[sunX + 0.56, ry * 0.35, zOff * 0.3]}
            end={[endX, ry * 0.8, zOff]}
            amplitude={0.072}
            waves={6}
            opacity={ozoneShieldOn ? 0.78 : 0.96}
            phaseOffset={idx * 0.9}
            radius={ozoneShieldOn ? 0.024 : 0.036}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* Earth with bump relief, clouds, ozone shield, and warm heat alert tint */}
      <Earth
        position={[earthX, 0, 0]}
        scale={earthScale}
        rotation={[0.2, 0.7, 0]}
        spinSpeed={0.06}
        ozoneOpacity={ozoneShieldOn ? 0.94 : 0.04}
        heatTint={ozoneShieldOn ? 0 : 1}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
