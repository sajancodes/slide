import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  AdditiveBlending,
  BackSide,
  Color,
  Group,
  type MeshStandardMaterial,
  ShaderMaterial,
  SphereGeometry,
} from 'three';
import { createEarthTextures } from './textures';
import { COLORS, GEOMETRY, RENDER } from '../content/theme';

interface EarthProps {
  readonly position?: readonly [number, number, number];
  readonly rotation?: readonly [number, number, number];
  readonly scale?: number;
  readonly spinSpeed?: number;
  readonly ozoneOpacity?: number;
  readonly holeAmount?: number;
  readonly heatTint?: number;
  readonly polarOrientation?: 'default' | 'south-up';
  readonly reducedMotion?: boolean;
}

const OZONE_VERTEX = `
varying vec3 vNormalWorld;
varying vec3 vNormalLocal;
varying vec3 vViewDir;

void main() {
  vNormalLocal = normalize(normal);
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vNormalWorld = normalize(mat3(modelMatrix) * normal);
  vViewDir = normalize(cameraPosition - worldPos.xyz);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

const OZONE_FRAGMENT = `
uniform vec3 uColor;
uniform float uOpacity;
uniform float uHoleAmount;
varying vec3 vNormalWorld;
varying vec3 vNormalLocal;
varying vec3 vViewDir;

void main() {
  float ndotv = max(dot(vNormalWorld, vViewDir), 0.0);
  float fresnel = pow(1.0 - ndotv, 2.35) * smoothstep(0.0, 0.22, ndotv);
  float southPolar = smoothstep(-0.32, -0.96, vNormalLocal.y);
  float holeRadius = mix(0.0, 0.72, uHoleAmount);
  float holeMask = 1.0 - smoothstep(1.0 - holeRadius - 0.18, 1.0 - holeRadius + 0.04, southPolar) * uHoleAmount;

  float baseShell = 0.06 + fresnel * 0.94;
  float alpha = baseShell * uOpacity * holeMask;
  float edge = smoothstep(0.04, 0.25, uHoleAmount) * (1.0 - holeMask) * southPolar * 0.28;
  vec3 finalColor = mix(uColor, vec3(1.0, 0.42, 0.37), edge);
  gl_FragColor = vec4(finalColor, clamp(alpha + edge * 0.25, 0.0, 0.88));
}
`;

const ATMO_FRAGMENT = `
uniform vec3 uColor;
uniform float uOpacity;
varying vec3 vNormalWorld;
varying vec3 vViewDir;

void main() {
  float ndotv = abs(dot(vNormalWorld, vViewDir));
  float outerFade = smoothstep(0.0, 0.74, ndotv);
  float innerGlow = pow(clamp(1.0 - ndotv, 0.0, 1.0), 1.65);
  gl_FragColor = vec4(uColor, outerFade * innerGlow * uOpacity * 1.55);
}
`;

const warmTintColor = new Color(COLORS.earthWarmTint);
const whiteColor = new Color('#ffffff');

export function Earth({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  spinSpeed = 0.08,
  ozoneOpacity = 0.72,
  holeAmount = 0,
  heatTint = 0,
  polarOrientation = 'default',
  reducedMotion = false,
}: EarthProps) {
  const { gl } = useThree();
  const globeRef = useRef<Group | null>(null);
  const cloudsRef = useRef<Group | null>(null);
  const earthMatRef = useRef<MeshStandardMaterial | null>(null);

  const maxAniso = useMemo(() => Math.min(8, gl.capabilities.getMaxAnisotropy()), [gl]);
  const textures = useMemo(() => createEarthTextures(maxAniso), [maxAniso]);

  const earthGeo = useMemo(() => new SphereGeometry(GEOMETRY.earthRadius, 64, 48), []);
  const cloudsGeo = useMemo(() => new SphereGeometry(GEOMETRY.cloudsRadius, 56, 40), []);
  const ozoneGeo = useMemo(() => new SphereGeometry(GEOMETRY.ozoneShellRadius, 56, 40), []);
  const atmoGeo = useMemo(() => new SphereGeometry(GEOMETRY.atmosphereRadius + 0.16, 48, 36), []);

  const ozoneMat = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uColor: { value: new Color(COLORS.ozone) },
          uOpacity: { value: ozoneOpacity },
          uHoleAmount: { value: holeAmount },
        },
        vertexShader: OZONE_VERTEX,
        fragmentShader: OZONE_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        toneMapped: false,
      }),
    [],
  );

  const atmoMat = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uColor: { value: new Color(COLORS.atmosphereRim) },
          uOpacity: { value: 0.46 },
        },
        vertexShader: OZONE_VERTEX,
        fragmentShader: ATMO_FRAGMENT,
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
      textures.dispose();
      earthGeo.dispose();
      cloudsGeo.dispose();
      ozoneGeo.dispose();
      atmoGeo.dispose();
      ozoneMat.dispose();
      atmoMat.dispose();
    };
  }, [textures, earthGeo, cloudsGeo, ozoneGeo, atmoGeo, ozoneMat, atmoMat]);

  const smoothHole = useRef(holeAmount);
  const smoothOpacity = useRef(ozoneOpacity);
  const smoothHeat = useRef(heatTint);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, RENDER.maxDeltaSec);
    if (!reducedMotion && spinSpeed !== 0) {
      if (globeRef.current) {
        globeRef.current.rotation.y += delta * spinSpeed;
      }
      if (cloudsRef.current) {
        cloudsRef.current.rotation.y += delta * spinSpeed * 1.28;
      }
    }

    const damp = reducedMotion ? 1 : 1 - Math.exp(-3.8 * delta);
    smoothHole.current += (holeAmount - smoothHole.current) * damp;
    smoothOpacity.current += (ozoneOpacity - smoothOpacity.current) * damp;
    smoothHeat.current += (heatTint - smoothHeat.current) * damp;

    ozoneMat.uniforms.uHoleAmount.value = smoothHole.current;
    ozoneMat.uniforms.uOpacity.value = smoothOpacity.current;

    if (earthMatRef.current) {
      earthMatRef.current.color.copy(whiteColor).lerp(warmTintColor, smoothHeat.current * 0.56);
      earthMatRef.current.emissiveIntensity = smoothHeat.current * 0.24;
    }
  });

  const baseRotX = polarOrientation === 'south-up' ? Math.PI : rotation[0];

  return (
    <group
      position={[position[0], position[1], position[2]]}
      rotation={[baseRotX, rotation[1], rotation[2]]}
      scale={scale}
    >
      <group ref={globeRef}>
        <mesh geometry={earthGeo} name="earth-globe">
          <meshStandardMaterial
            ref={earthMatRef}
            map={textures.colorMap}
            roughnessMap={textures.roughnessMap}
            bumpMap={textures.bumpMap}
            bumpScale={0.095}
            roughness={1}
            metalness={0.03}
            envMapIntensity={0.3}
            emissive={COLORS.earthWarmTint}
            emissiveIntensity={0}
          />
        </mesh>
      </group>
      <group ref={cloudsRef}>
        <mesh geometry={cloudsGeo} renderOrder={1} name="earth-clouds">
          <meshStandardMaterial
            map={textures.cloudsMap}
            transparent
            opacity={0.78}
            depthWrite={false}
            roughness={0.95}
            metalness={0}
            envMapIntensity={0.18}
          />
        </mesh>
      </group>
      <mesh geometry={ozoneGeo} material={ozoneMat} renderOrder={3} name="ozone-shell" />
      <mesh geometry={atmoGeo} material={atmoMat} renderOrder={2} name="atmosphere-halo" />
    </group>
  );
}
