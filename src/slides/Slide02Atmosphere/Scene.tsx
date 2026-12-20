import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import {
  AdditiveBlending,
  CatmullRomCurve3,
  DoubleSide,
  InstancedMesh,
  MathUtils,
  Object3D,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  type Group,
} from 'three';
import { Earth } from '../../scene/Earth';
import { Particles } from '../../scene/Particles';
import { ATMOSPHERE_FACTS, getOzonePpmAtAltitude } from '../../content/facts';
import { COLORS, GEOMETRY, RENDER } from '../../content/theme';
import { useSlideStore } from '../../store/slideStore';
import type { SlideSceneProps } from '../types';

/* -------------------------------------------------------------------------- */
/*  Globe View (concentric zoomable atmospheric shells around Earth)          */
/* -------------------------------------------------------------------------- */

const EARTH_SCALE = 0.72;
const R_SURFACE = GEOMETRY.earthRadius * EARTH_SCALE; // ~1.48
const R_SPAN = 1.02; // exaggerated 0 -> 50 km span for classroom visibility

function kmToRadius(km: number): number {
  return R_SURFACE + (km / ATMOSPHERE_FACTS.ozoneLayerMaxKm) * R_SPAN;
}

const SHELL_O3_COUNT = 180;
const TROPO_DOT_COUNT = 26;
const scratchObj = new Object3D();

interface ShellParticleSeed {
  readonly theta: number;
  readonly phi: number;
  readonly radialFrac: number;
  readonly speed: number;
  readonly scale: number;
}

function createShellSeeds(count: number, seedOffset: number, equatorialBias: number): ShellParticleSeed[] {
  const out: ShellParticleSeed[] = [];
  for (let i = 0; i < count; i += 1) {
    const h1 = Math.sin((i + 1 + seedOffset) * 12.9898) * 43758.5453;
    const h2 = Math.sin((i + 1 + seedOffset) * 78.233) * 24634.6345;
    const h3 = Math.sin((i + 1 + seedOffset) * 39.425) * 19532.1234;
    const f1 = h1 - Math.floor(h1);
    const f2 = h2 - Math.floor(h2);
    const f3 = h3 - Math.floor(h3);

    // Latitude distribution (concentrated slightly toward equatorial band if requested)
    const rawLat = f2 * 2 - 1;
    const lat = Math.sign(rawLat) * Math.pow(Math.abs(rawLat), equatorialBias) * (Math.PI * 0.44);
    out.push({
      theta: f1 * Math.PI * 2,
      phi: lat,
      radialFrac: f3,
      speed: 0.04 + (i % 5) * 0.012,
      scale: 0.72 + f3 * 0.56,
    });
  }
  return out;
}

function GlobeAtmosphere({ stepIndex, reducedMotion }: SlideSceneProps) {
  const altitudeKm = useSlideStore((s) => s.altitudeKm);
  const probeRingRef = useRef<Group | null>(null);
  const probeBeaconRef = useRef<Group | null>(null);
  const o3MeshRef = useRef<InstancedMesh | null>(null);
  const tropoMeshRef = useRef<InstancedMesh | null>(null);
  const smoothR = useRef(kmToRadius(altitudeKm));
  const spinRef = useRef(0);

  const r10 = kmToRadius(ATMOSPHERE_FACTS.ozoneLayerMinKm);
  const r12 = kmToRadius(ATMOSPHERE_FACTS.peakBandMinKm);
  const r25 = kmToRadius(ATMOSPHERE_FACTS.peakBandMaxKm);
  const r50 = kmToRadius(ATMOSPHERE_FACTS.ozoneLayerMaxKm);
  const rPeakMid = (r12 + r25) * 0.5;

  const o3Seeds = useMemo(() => createShellSeeds(SHELL_O3_COUNT, 10, 0.72), []);
  const tropoSeeds = useMemo(() => createShellSeeds(TROPO_DOT_COUNT, 97, 0.9), []);
  const dotGeo = useMemo(() => new SphereGeometry(0.032, 8, 8), []);

  useEffect(() => {
    return () => {
      dotGeo.dispose();
    };
  }, [dotGeo]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, RENDER.maxDeltaSec);
    if (!reducedMotion) {
      spinRef.current += delta;
    }

    const targetR = kmToRadius(altitudeKm);
    if (reducedMotion) {
      smoothR.current = targetR;
    } else {
      smoothR.current = MathUtils.damp(smoothR.current, targetR, 6, delta);
    }

    const pr = smoothR.current;
    if (probeRingRef.current) {
      probeRingRef.current.scale.setScalar(pr);
    }
    if (probeBeaconRef.current) {
      probeBeaconRef.current.position.set(pr, 0, 0);
    }

    // Update spherical peak ozone shell particles (12–25 km)
    if (o3MeshRef.current) {
      for (let i = 0; i < o3Seeds.length; i += 1) {
        const s = o3Seeds[i];
        const angle = s.theta + spinRef.current * s.speed;
        const r = r12 + s.radialFrac * (r25 - r12);
        const cosPhi = Math.cos(s.phi);
        scratchObj.position.set(
          Math.cos(angle) * cosPhi * r,
          Math.sin(s.phi) * r,
          Math.sin(angle) * cosPhi * r,
        );
        scratchObj.scale.setScalar(s.scale);
        scratchObj.updateMatrix();
        o3MeshRef.current.setMatrixAt(i, scratchObj.matrix);
      }
      o3MeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // Update sparse troposphere particles (0–10 km)
    if (tropoMeshRef.current) {
      for (let i = 0; i < tropoSeeds.length; i += 1) {
        const s = tropoSeeds[i];
        const angle = s.theta + spinRef.current * s.speed * 0.7;
        const r = R_SURFACE + 0.04 + s.radialFrac * (r10 - R_SURFACE - 0.06);
        const cosPhi = Math.cos(s.phi);
        scratchObj.position.set(
          Math.cos(angle) * cosPhi * r,
          Math.sin(s.phi) * r,
          Math.sin(angle) * cosPhi * r,
        );
        scratchObj.scale.setScalar(s.scale * 0.72);
        scratchObj.updateMatrix();
        tropoMeshRef.current.setMatrixAt(i, scratchObj.matrix);
      }
      tropoMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const isPeakEmphasized = stepIndex >= 1;
  const ppm = getOzonePpmAtAltitude(altitudeKm);

  return (
    <group position={[-0.42, 0.0, 0]} rotation={[0.18, -0.16, 0]}>
      {/* Textured 3D Earth at true center */}
      <Earth
        scale={EARTH_SCALE}
        spinSpeed={0.045}
        ozoneOpacity={0.22}
        reducedMotion={reducedMotion}
      />

      {/* Troposphere subtle inner spherical shell (0–10 km) */}
      <mesh>
        <sphereGeometry args={[r10, 48, 36]} />
        <meshBasicMaterial
          color={COLORS.oxygen}
          transparent
          opacity={stepIndex === 0 ? 0.1 : 0.055}
          depthWrite={false}
          side={DoubleSide}
        />
      </mesh>

      {/* Peak Ozone Layer glowing translucent shell (12–25 km) */}
      <mesh>
        <sphereGeometry args={[rPeakMid, 52, 38]} />
        <meshBasicMaterial
          color={COLORS.ozone}
          transparent
          opacity={isPeakEmphasized ? 0.16 : 0.11}
          blending={AdditiveBlending}
          depthWrite={false}
          side={DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* Outer Stratosphere boundary shell (50 km) */}
      <mesh>
        <sphereGeometry args={[r50, 52, 36]} />
        <meshBasicMaterial
          color={COLORS.atmosphereRim}
          transparent
          opacity={0.06}
          depthWrite={false}
          side={DoubleSide}
        />
      </mesh>

      {/* Concentric equatorial slice rings for crisp altitude reading */}
      <group rotation={[Math.PI / 2, 0, 0]}>
        {/* Troposphere top (10 km) */}
        <mesh>
          <ringGeometry args={[R_SURFACE + 0.01, r10, 72]} />
          <meshBasicMaterial
            color={COLORS.oxygen}
            transparent
            opacity={stepIndex === 0 ? 0.2 : 0.1}
            side={DoubleSide}
            depthWrite={false}
          />
        </mesh>

        {/* Peak ozone equatorial band (12–25 km) */}
        <mesh>
          <ringGeometry args={[r12, r25, 80]} />
          <meshBasicMaterial
            color={COLORS.ozone}
            transparent
            opacity={isPeakEmphasized ? 0.42 : 0.26}
            blending={AdditiveBlending}
            side={DoubleSide}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>

        {/* Crisp ring boundaries at 10, 12, 25, and 50 km */}
        <mesh>
          <torusGeometry args={[r10, 0.012, 8, 96]} />
          <meshBasicMaterial color={COLORS.oxygen} transparent opacity={0.42} toneMapped={false} />
        </mesh>
        <mesh>
          <torusGeometry args={[r12, 0.016, 8, 96]} />
          <meshBasicMaterial color={COLORS.ozone} transparent opacity={0.82} toneMapped={false} />
        </mesh>
        <mesh>
          <torusGeometry args={[r25, 0.016, 8, 96]} />
          <meshBasicMaterial color={COLORS.ozone} transparent opacity={0.82} toneMapped={false} />
        </mesh>
        <mesh>
          <torusGeometry args={[r50, 0.014, 8, 96]} />
          <meshBasicMaterial color={COLORS.atmosphereRim} transparent opacity={0.5} toneMapped={false} />
        </mesh>
      </group>

      {/* Delicate meridian rings to emphasize full 3D spherical enclosure */}
      <mesh rotation={[0, Math.PI * 0.25, 0]}>
        <torusGeometry args={[r50, 0.008, 6, 96]} />
        <meshBasicMaterial color={COLORS.atmosphereRim} transparent opacity={0.22} />
      </mesh>
      <mesh rotation={[0, -Math.PI * 0.25, 0]}>
        <torusGeometry args={[r50, 0.008, 6, 96]} />
        <meshBasicMaterial color={COLORS.atmosphereRim} transparent opacity={0.18} />
      </mesh>

      {/* Orbiting ozone molecule cloud inside 12–25 km shell */}
      <instancedMesh ref={o3MeshRef} args={[dotGeo, undefined, SHELL_O3_COUNT]}>
        <meshBasicMaterial
          color={COLORS.ozone}
          transparent
          opacity={isPeakEmphasized ? 0.92 : 0.72}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </instancedMesh>

      {/* Sparse troposphere dots inside 0–10 km shell */}
      <instancedMesh ref={tropoMeshRef} args={[dotGeo, undefined, TROPO_DOT_COUNT]}>
        <meshBasicMaterial color={COLORS.oxygen} transparent opacity={0.46} depthWrite={false} />
      </instancedMesh>

      {/* Moving warm-amber altitude probe ring around the globe */}
      <group ref={probeRingRef} rotation={[Math.PI / 2, 0, 0]}>
        <mesh>
          <torusGeometry args={[1, 0.014, 12, 96]} />
          <meshBasicMaterial color={COLORS.uv} toneMapped={false} />
        </mesh>
      </group>

      {/* Glowing probe marker dot & live readout on right limb */}
      <group ref={probeBeaconRef} position={[kmToRadius(altitudeKm), 0, 0]}>
        <mesh>
          <sphereGeometry args={[0.088, 18, 14]} />
          <meshBasicMaterial color={COLORS.uv} toneMapped={false} />
        </mesh>
        <Html position={[0.22, -0.34, 0]} center>
          <div className="scene-label scene-label--uv">
            Probe: {altitudeKm} km · {ppm} ppm
          </div>
        </Html>
      </group>

      {/* North-pole radial altitude gauge axis (0 -> 50 km) */}
      <mesh position={[0, (R_SURFACE + r50) * 0.5, 0]}>
        <cylinderGeometry args={[0.012, 0.012, r50 - R_SURFACE + 0.08, 8]} />
        <meshBasicMaterial color={COLORS.oxygen} transparent opacity={0.62} />
      </mesh>
      {[
        { km: 0, xOffset: -0.62, yOffset: -0.06 },
        { km: 12, xOffset: -0.78, yOffset: 0.02 },
        { km: 25, xOffset: -0.78, yOffset: 0.08 },
        { km: 50, xOffset: -0.0, yOffset: 0.3 },
      ].map(({ km, xOffset, yOffset }) => {
        const y = kmToRadius(km);
        return (
          <group key={km} position={[0, y, 0]}>
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[km === 12 || km === 25 ? 0.036 : 0.028, 10, 8]} />
              <meshBasicMaterial
                color={km === 12 || km === 25 ? COLORS.ozone : COLORS.oxygen}
                toneMapped={false}
              />
            </mesh>
            {xOffset !== 0 && (
              <mesh position={[xOffset * 0.42, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.008, 0.008, Math.abs(xOffset) * 0.84, 6]} />
                <meshBasicMaterial color={COLORS.oxygen} transparent opacity={0.42} />
              </mesh>
            )}
            <Html position={[xOffset, yOffset, 0]} center>
              <div className={km === 12 || km === 25 ? 'scene-label scene-label--ozone' : 'scene-label'}>
                {km} km
              </div>
            </Html>
          </group>
        );
      })}

      {/* Clean non-overlapping right-side layer callouts */}
      {/* Upper Stratosphere */}
      <mesh position={[r50 * 0.72 + 0.28, r50 * 0.68, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.008, 0.008, 0.56, 6]} />
        <meshBasicMaterial color={COLORS.atmosphereRim} transparent opacity={0.5} />
      </mesh>
      <Html position={[r50 * 0.72 + 1.08, r50 * 0.68, 0]} center>
        <div className="scene-label">Stratosphere · 10–50 km</div>
      </Html>

      {/* Peak Ozone Layer (12–25 km) */}
      <mesh position={[rPeakMid * 0.94 + 0.36, rPeakMid * 0.34, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.011, 0.011, 0.66, 6]} />
        <meshBasicMaterial color={COLORS.ozone} transparent opacity={0.85} toneMapped={false} />
      </mesh>
      <Html position={[rPeakMid * 0.94 + 1.38, rPeakMid * 0.34, 0]} center>
        <div className="scene-label scene-label--ozone">Peak O₃ · 12–25 km · ~10 ppm</div>
      </Html>

      {/* Troposphere (0–10 km) */}
      <mesh position={[r10 * 0.78 + 0.4, -r10 * 0.56, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.008, 0.008, 0.62, 6]} />
        <meshBasicMaterial color={COLORS.oxygen} transparent opacity={0.48} />
      </mesh>
      <Html position={[r10 * 0.78 + 1.24, -r10 * 0.56, 0]} center>
        <div className="scene-label">Troposphere · {ATMOSPHERE_FACTS.surfacePpm} ppm</div>
      </Html>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Cylindrical Column View (vertical cross-section + concentration curve)    */
/* -------------------------------------------------------------------------- */

const COLUMN_HEIGHT = 4.7;
const COLUMN_BOTTOM = -2.35;
const COLUMN_RADIUS = 1.18;

function kmToY(km: number): number {
  return COLUMN_BOTTOM + (km / ATMOSPHERE_FACTS.ozoneLayerMaxKm) * COLUMN_HEIGHT;
}

function CylinderAtmosphere({ stepIndex, reducedMotion }: SlideSceneProps) {
  const altitudeKm = useSlideStore((s) => s.altitudeKm);
  const markerRef = useRef<Group | null>(null);
  const probeLineRef = useRef<Group | null>(null);
  const smoothY = useRef(kmToY(altitudeKm));

  const curveGeo = useMemo(() => {
    const pts: Vector3[] = [];
    const baseX = COLUMN_RADIUS + 0.14;
    const steps = 40;
    for (let i = 0; i <= steps; i += 1) {
      const km = (i / steps) * ATMOSPHERE_FACTS.ozoneLayerMaxKm;
      const ppm = getOzonePpmAtAltitude(km);
      const x = baseX + (ppm / ATMOSPHERE_FACTS.peakOzonePpm) * 0.78;
      pts.push(new Vector3(x, kmToY(km), 0));
    }
    const curve = new CatmullRomCurve3(pts);
    return new TubeGeometry(curve, 64, 0.028, 10, false);
  }, []);

  useEffect(() => {
    return () => {
      curveGeo.dispose();
    };
  }, [curveGeo]);

  useFrame((_, rawDelta) => {
    const targetY = kmToY(altitudeKm);
    if (reducedMotion) {
      smoothY.current = targetY;
    } else {
      const delta = Math.min(rawDelta, RENDER.maxDeltaSec);
      smoothY.current = MathUtils.damp(smoothY.current, targetY, 6, delta);
    }
    if (markerRef.current) {
      markerRef.current.position.y = smoothY.current;
    }
    if (probeLineRef.current) {
      probeLineRef.current.position.y = smoothY.current;
    }
  });

  const y10 = kmToY(ATMOSPHERE_FACTS.ozoneLayerMinKm);
  const y12 = kmToY(ATMOSPHERE_FACTS.peakBandMinKm);
  const y25 = kmToY(ATMOSPHERE_FACTS.peakBandMaxKm);
  const bandHeight = y25 - y12;
  const bandCenterY = (y12 + y25) / 2;

  const stratHeight = COLUMN_HEIGHT - (y10 - COLUMN_BOTTOM);
  const stratCenterY = (y10 + (COLUMN_BOTTOM + COLUMN_HEIGHT)) / 2;
  const tropoHeight = y10 - COLUMN_BOTTOM;
  const tropoCenterY = (COLUMN_BOTTOM + y10) / 2;

  const upperHeight = COLUMN_BOTTOM + COLUMN_HEIGHT - y25;
  const upperCenterY = (y25 + (COLUMN_BOTTOM + COLUMN_HEIGHT)) / 2;

  const ticks = [0, 10, 25, 50];
  const isPeakEmphasized = stepIndex >= 1;
  const bandOpacity = isPeakEmphasized ? 0.56 : 0.36;

  return (
    <group position={[-0.1, 0.08, 0]} scale={0.84}>
      {/* Grounded Earth surface pedestal */}
      <mesh position={[0, COLUMN_BOTTOM - 0.16, 0]}>
        <cylinderGeometry args={[COLUMN_RADIUS + 0.2, COLUMN_RADIUS + 0.3, 0.3, 48]} />
        <meshStandardMaterial color={COLORS.earthOceanDeep} roughness={0.55} metalness={0.35} />
      </mesh>
      <mesh position={[0, COLUMN_BOTTOM - 0.005, 0]}>
        <cylinderGeometry args={[COLUMN_RADIUS + 0.16, COLUMN_RADIUS + 0.18, 0.04, 48]} />
        <meshStandardMaterial color={COLORS.earthOcean} roughness={0.32} metalness={0.2} />
      </mesh>
      <mesh position={[0, COLUMN_BOTTOM + 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[COLUMN_RADIUS * 0.85, COLUMN_RADIUS + 0.16, 48]} />
        <meshStandardMaterial color={COLORS.earthLand} roughness={0.88} metalness={0.04} />
      </mesh>

      {/* Troposphere cylinder (0–10 km) */}
      <mesh position={[0, tropoCenterY, 0]}>
        <cylinderGeometry args={[COLUMN_RADIUS, COLUMN_RADIUS, tropoHeight, 44]} />
        <meshPhysicalMaterial
          color={COLORS.oxygen}
          transparent
          opacity={stepIndex === 0 ? 0.22 : 0.12}
          roughness={0.2}
          clearcoat={0.5}
          depthWrite={false}
        />
      </mesh>

      {/* Sparse surface ozone dots inside troposphere */}
      <group position={[0, tropoCenterY, 0]}>
        <Particles
          count={10}
          spread={[COLUMN_RADIUS * 1.35, tropoHeight * 0.7, COLUMN_RADIUS * 1.35]}
          radius={0.04}
          color={COLORS.oxygen}
          opacity={0.45}
          driftSpeed={0.12}
          reducedMotion={reducedMotion}
          seed={210}
        />
      </group>

      {/* Full Stratosphere shell (10–50 km) */}
      <mesh position={[0, stratCenterY, 0]}>
        <cylinderGeometry args={[COLUMN_RADIUS, COLUMN_RADIUS, stratHeight, 44]} />
        <meshPhysicalMaterial
          color={COLORS.atmosphereRim}
          transparent
          opacity={0.08}
          roughness={0.25}
          depthWrite={false}
        />
      </mesh>

      {/* Sparse upper stratosphere ozone dots (25–50 km) */}
      <group position={[0, upperCenterY, 0]}>
        <Particles
          count={16}
          spread={[COLUMN_RADIUS * 1.35, upperHeight * 0.8, COLUMN_RADIUS * 1.35]}
          radius={0.042}
          color={COLORS.ozone}
          opacity={0.38}
          driftSpeed={0.14}
          reducedMotion={reducedMotion}
          seed={215}
        />
      </group>

      {/* Glowing Peak Ozone Band (12–25 km) */}
      <mesh position={[0, bandCenterY, 0]}>
        <cylinderGeometry args={[COLUMN_RADIUS + 0.04, COLUMN_RADIUS + 0.04, bandHeight, 48]} />
        <meshPhysicalMaterial
          color={COLORS.ozone}
          emissive={COLORS.ozone}
          emissiveIntensity={isPeakEmphasized ? 0.52 : 0.34}
          transparent
          opacity={bandOpacity}
          roughness={0.2}
          clearcoat={0.7}
          depthWrite={false}
        />
      </mesh>

      {/* Dense O3 molecules concentrated inside the peak 12–25 km band */}
      <group position={[0, bandCenterY, 0]}>
        <Particles
          count={64}
          spread={[COLUMN_RADIUS * 1.48, bandHeight * 0.85, COLUMN_RADIUS * 1.48]}
          radius={0.056}
          color={COLORS.ozone}
          opacity={isPeakEmphasized ? 0.94 : 0.78}
          driftSpeed={0.18}
          reducedMotion={reducedMotion}
          seed={202}
        />
      </group>

      {/* Top rim cap ring */}
      <mesh position={[0, COLUMN_BOTTOM + COLUMN_HEIGHT, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[COLUMN_RADIUS, 0.022, 10, 48]} />
        <meshStandardMaterial color={COLORS.tinFoil} metalness={0.8} roughness={0.3} />
      </mesh>

      {/* 3D Vertical Ozone Concentration Profile Curve along right side */}
      <mesh position={[COLUMN_RADIUS + 0.14, 0, 0]}>
        <cylinderGeometry args={[0.01, 0.01, COLUMN_HEIGHT, 8]} />
        <meshBasicMaterial color={COLORS.oxygen} transparent opacity={0.22} />
      </mesh>
      <mesh geometry={curveGeo}>
        <meshBasicMaterial color={COLORS.ozone} toneMapped={false} />
      </mesh>

      {/* Left vertical metallic altitude gauge mast */}
      <mesh position={[-(COLUMN_RADIUS + 0.34), 0, 0]}>
        <cylinderGeometry args={[0.028, 0.028, COLUMN_HEIGHT + 0.1, 12]} />
        <meshStandardMaterial color={COLORS.tinFoil} metalness={0.85} roughness={0.26} />
      </mesh>

      {ticks.map((km) => {
        const y = kmToY(km);
        const isPeakTick = km === 25;
        return (
          <group key={km} position={[0, y, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[COLUMN_RADIUS + 0.03, isPeakTick ? 0.016 : 0.012, 8, 48]} />
              <meshBasicMaterial
                color={isPeakTick || km === 10 ? COLORS.ozone : COLORS.oxygen}
                transparent
                opacity={isPeakTick ? 0.78 : km === 10 ? 0.45 : 0.25}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[-(COLUMN_RADIUS + 0.22), 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.014, 0.014, 0.22, 8]} />
              <meshBasicMaterial color={COLORS.oxygen} transparent opacity={0.72} />
            </mesh>
            <Html position={[-(COLUMN_RADIUS + 0.78), 0, 0]} center>
              <div className="scene-label">{km} km</div>
            </Html>
          </group>
        );
      })}

      {/* Crisp boundary ring at 12 km */}
      <mesh position={[0, y12, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[COLUMN_RADIUS + 0.035, 0.016, 8, 48]} />
        <meshBasicMaterial color={COLORS.ozone} transparent opacity={0.72} toneMapped={false} />
      </mesh>

      {/* Right-side clean layer callouts */}
      <mesh position={[COLUMN_RADIUS + 0.56, upperCenterY, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.008, 0.008, 0.85, 6]} />
        <meshBasicMaterial color={COLORS.atmosphereRim} transparent opacity={0.45} />
      </mesh>
      <Html position={[COLUMN_RADIUS + 1.95, upperCenterY, 0]} center>
        <div className="scene-label">Stratosphere · 10–50 km</div>
      </Html>

      <mesh position={[COLUMN_RADIUS + 0.72, bandCenterY, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.012, 0.012, 0.9, 6]} />
        <meshBasicMaterial color={COLORS.ozone} transparent opacity={0.8} toneMapped={false} />
      </mesh>
      <Html position={[COLUMN_RADIUS + 2.02, bandCenterY, 0]} center>
        <div className="scene-label scene-label--ozone">Peak O₃ · 12–25 km · ~10 ppm</div>
      </Html>

      <mesh position={[COLUMN_RADIUS + 0.56, tropoCenterY, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.008, 0.008, 0.85, 6]} />
        <meshBasicMaterial color={COLORS.oxygen} transparent opacity={0.45} />
      </mesh>
      <Html position={[COLUMN_RADIUS + 1.95, tropoCenterY, 0]} center>
        <div className="scene-label">Troposphere · {ATMOSPHERE_FACTS.surfacePpm} ppm</div>
      </Html>

      {/* Moving glowing 3D altitude probe ring & indicator dot on curve */}
      <group ref={markerRef} position={[0, kmToY(altitudeKm), 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[COLUMN_RADIUS + 0.13, 0.032, 12, 56]} />
          <meshBasicMaterial color={COLORS.uv} toneMapped={false} />
        </mesh>
        <mesh position={[-(COLUMN_RADIUS + 0.34), 0, 0]}>
          <sphereGeometry args={[0.12, 20, 14]} />
          <meshPhysicalMaterial
            color={COLORS.uv}
            emissive={COLORS.uv}
            emissiveIntensity={0.85}
            clearcoat={0.9}
            roughness={0.18}
          />
        </mesh>
      </group>
      <group ref={probeLineRef} position={[0, kmToY(altitudeKm), 0]}>
        <mesh
          position={[
            COLUMN_RADIUS + 0.14 + (getOzonePpmAtAltitude(altitudeKm) / ATMOSPHERE_FACTS.peakOzonePpm) * 0.78,
            0,
            0,
          ]}
        >
          <sphereGeometry args={[0.085, 16, 12]} />
          <meshBasicMaterial color={COLORS.uv} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Slide 02 Scene Entry                                                      */
/* -------------------------------------------------------------------------- */

export function Slide02Scene(props: SlideSceneProps) {
  const atmosphereViewMode = useSlideStore((s) => s.atmosphereViewMode);
  return atmosphereViewMode === 'globe' ? (
    <GlobeAtmosphere {...props} />
  ) : (
    <CylinderAtmosphere {...props} />
  );
}
