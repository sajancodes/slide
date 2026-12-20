export const COLORS = {
  background: '#070a0f',
  ozone: '#7fe3f0',
  uv: '#ffb547',
  oxygen: '#cfe3ff',
  chlorine: '#ff6b5e',
  carbon: '#8a97a8',
  fluorine: '#99e2b4',
  text: '#e8eef5',
  muted: '#8a97a8',
  earthOcean: '#0d2238',
  earthOceanDeep: '#081526',
  earthLand: '#1d3a44',
  earthIce: '#cddbe8',
  earthWarmTint: '#d9534f',
  atmosphereRim: '#62b6ff',
  glass: '#b8d7f0',
  tinFoil: '#9faab8',
  dischargeViolet: '#a78bfa',
  dischargeCyan: '#93f0ff',
  kiClear: '#c7dce8',
  starchBlue: '#17389c',
  mercury: '#cbd5e1',
  mercuryOxide: '#1a1d24',
  glassPlate: '#88a8c4',
  keyLight: '#f8fafc',
  rimLight: '#9be7f5',
  ambientLight: '#6c85a3',
  sourceNeutral: '#7f93a8',
  copper: '#b8734b',
  sunCore: '#ffe0a3',
  sunCorona: '#ffb547',
} as const;

export const RENDER = {
  dprMin: 1,
  dprMax: 1.75,
  dprSoftware: 1,
  transitionDurationSec: 0.7,
  cameraDampLambda: 4.8,
  maxDeltaSec: 0.05,
  bloomIntensity: 0.34,
  bloomLuminanceThreshold: 0.76,
  bloomMipmapBlur: true,
  starCount: 720,
  chamberParticleCount: 40,
  viewOffsetDesktopX: -0.145,
  viewOffsetMobileY: 0.16,
  orbitMinDistance: 4.2,
  orbitMaxDistance: 16.0,
} as const;

export const GEOMETRY = {
  earthRadius: 2.05,
  cloudsRadius: 2.085,
  ozoneShellRadius: 2.27,
  atmosphereRadius: 2.42,
  ozoneBondAngleDeg: 116.8,
  ozoneBondLengthVisual: 1.38,
  oxygenBondLengthVisual: 1.24,
  atomRadiusOxygen: 0.38,
  atomRadiusChlorine: 0.44,
  atomRadiusCarbon: 0.32,
  atomRadiusFluorine: 0.28,
  bondRadius: 0.085,
  slideOffsetRight: 1.85,
} as const;

export type CameraPose = {
  readonly position: readonly [number, number, number];
  readonly target: readonly [number, number, number];
  readonly fov?: number;
};

export const CAMERA_POSES: readonly CameraPose[] = [
  { position: [1.8, 0.75, 8.2], target: [0, 0.0, 0.0], fov: 38 }, // 01 Title
  { position: [1.5, 0.65, 10.6], target: [0.35, 0.05, 0.0], fov: 36 }, // 02 Atmosphere
  { position: [1.6, 0.85, 8.6], target: [0, 0.05, 0.0], fov: 38 }, // 03 Formation
  { position: [2.1, 1.85, 9.2], target: [0, -0.05, 0.0], fov: 36 }, // 04 Ozonizer
  { position: [1.1, 0.65, 8.0], target: [0, 0.05, 0.0], fov: 38 }, // 05 Structure
  { position: [1.85, 1.65, 8.0], target: [0, -0.08, 0.0], fov: 38 }, // 06 Tests
  { position: [1.2, 0.7, 9.5], target: [0, 0.08, 0.0], fov: 38 }, // 07 Uses
  { position: [0.95, 1.35, 9.2], target: [0, 0.0, 0.0], fov: 38 }, // 08 Shield
  { position: [1.15, 1.55, 8.8], target: [0, 0.0, 0.0], fov: 38 }, // 09 Causes
  { position: [1.25, 0.75, 8.6], target: [0, 0.05, 0.0], fov: 38 }, // 10 Mechanism
  { position: [0.85, 4.15, 6.8], target: [0, -0.1, 0.0], fov: 38 }, // 11 Hole & Effects
  { position: [1.15, 3.35, 7.6], target: [0, -0.05, 0.0], fov: 38 }, // 12 Protection
] as const;
