import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import {
  AdditiveBlending,
  Color,
  type Group,
  type Mesh,
  type MeshPhysicalMaterial,
} from 'three';
import { COLORS, RENDER } from '../../content/theme';
import { useSlideStore } from '../../store/slideStore';
import type { SlideSceneProps } from '../types';

const GAS_COUNT = 28;
const FLASK_CENTER_X = 2.75;
const FLASK_CENTER_Y = -0.26;
const DISCHARGE_X_SLOTS = [-0.95, -0.48, 0, 0.48, 0.95];

const oxygenColor = new Color('#cfe3ff');
const ozoneColor = new Color('#36dff5');
const dischargeViolet = new Color(COLORS.dischargeViolet);
const dischargeCyan = new Color(COLORS.dischargeCyan);

interface GasSeed {
  readonly offset: number;
  readonly angleOffset: number;
  readonly swirlRate: number;
  readonly radialJitter: number;
  readonly convertsToOzone: boolean;
}

function buildGasSeeds(): readonly GasSeed[] {
  return Array.from({ length: GAS_COUNT }, (_, i) => {
    const pseudo = ((i * 37) % 100) / 100;
    return {
      offset: i / GAS_COUNT,
      angleOffset: (i / GAS_COUNT) * Math.PI * 2 + pseudo * 1.4,
      swirlRate: 1.5 + (i % 3) * 0.45,
      radialJitter: ((i % 5) - 2) * 0.032,
      // Partial conversion (~40%): authentic "ozonized oxygen" mixture
      convertsToOzone: i % 5 === 1 || i % 5 === 3,
    };
  });
}

export function Slide04Scene({ stepIndex, reducedMotion }: SlideSceneProps) {
  const ozonizerPlaying = useSlideStore((s) => s.ozonizerPlaying);
  const ozonizerSpeed = useSlideStore((s) => s.ozonizerSpeed);

  const arcsRef = useRef<Group | null>(null);
  const filamentsRef = useRef<Group | null>(null);
  const arrowsRef = useRef<Group | null>(null);
  const flaskMistRef = useRef<MeshPhysicalMaterial | null>(null);
  const gasRefs = useRef<(Mesh | null)[]>([]);
  const gasMatRefs = useRef<(MeshPhysicalMaterial | null)[]>([]);

  const phaseRef = useRef(0);
  const fillRef = useRef(stepIndex === 2 ? 0.85 : 0.05);

  const seeds = useMemo(() => buildGasSeeds(), []);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, RENDER.maxDeltaSec);
    const dischargeOn = stepIndex >= 1;
    const isPlaying = ozonizerPlaying && !reducedMotion;

    if (isPlaying) {
      phaseRef.current += delta * ozonizerSpeed;
    }
    const t = phaseRef.current;

    // Smoothly fill the receiver flask mist while discharge is active
    const targetFill = stepIndex === 2 ? 0.92 : dischargeOn ? 0.65 : 0.04;
    if (isPlaying || reducedMotion) {
      const rate = reducedMotion ? 1 : delta * (0.28 + 0.35 * ozonizerSpeed);
      fillRef.current += (targetFill - fillRef.current) * Math.min(1, rate);
    }
    if (flaskMistRef.current) {
      flaskMistRef.current.opacity = 0.05 + fillRef.current * 0.46;
      flaskMistRef.current.emissiveIntensity = fillRef.current * 0.62;
    }

    // Animate silent electric discharge corona rings inside annular gap
    if (arcsRef.current) {
      arcsRef.current.children.forEach((child, idx) => {
        child.visible = dischargeOn;
        if (dischargeOn) {
          child.rotation.z = reducedMotion ? idx * 0.6 : t * (1.35 + idx * 0.22) + idx * 1.1;
          const s = reducedMotion ? 1 : 0.92 + 0.16 * Math.sin(t * 7.5 + idx * 2.1);
          child.scale.set(1, s, 1);
        }
      });
    }

    // Subtle pulsing silent-discharge filament spokes between inner & outer tin-foil tubes
    if (filamentsRef.current) {
      filamentsRef.current.children.forEach((child, idx) => {
        child.visible = dischargeOn;
        if (dischargeOn) {
          const angle = t * (0.9 + (idx % 3) * 0.35) + (idx / 10) * Math.PI * 2;
          child.rotation.x = angle;
          const pulse = reducedMotion ? 1 : 0.6 + 0.4 * Math.sin(t * 11 + idx * 1.7);
          child.scale.set(1, 0.85 + 0.25 * pulse, 1);
        }
      });
    }

    // Gently move directional flow chevron rings on inlet & outlet
    if (arrowsRef.current) {
      arrowsRef.current.children.forEach((child, idx) => {
        const isInlet = idx < 2;
        const localFrac = (t * 0.42 + (idx % 2) * 0.5) % 1;
        if (isInlet) {
          child.position.x = -2.65 + localFrac * 1.0;
        } else {
          child.position.x = 1.62 + localFrac * 0.72;
        }
        child.visible = true;
      });
    }

    // Live helical gas trajectory: Inlet -> Annular Gap (O2 -> O3) -> Outlet -> Swirl inside Flask
    for (let i = 0; i < GAS_COUNT; i += 1) {
      const m = gasRefs.current[i];
      const mat = gasMatRefs.current[i];
      if (!m || !mat) continue;

      const seed = seeds[i];
      const u = (seed.offset + t * 0.18) % 1;

      let x = 0;
      let y = 0;
      let z = 0;
      let convertFrac = 0;
      let scaleBoost = 1;

      if (u < 0.18) {
        // Pure dry O2 entering left inlet nozzle
        const f = u / 0.18;
        x = -2.85 + f * 1.3;
        const r = 0.08 + f * 0.12;
        const a = seed.angleOffset + t * 0.8;
        y = Math.sin(a) * r;
        z = Math.cos(a) * r;
      } else if (u < 0.64) {
        // Annular gap between concentric glass tubes (where silent electric discharge occurs)
        const f = (u - 0.18) / 0.46;
        x = -1.55 + f * 3.1;
        const r = 0.66 + seed.radialJitter;
        const a = seed.angleOffset + f * Math.PI * 1.6 * seed.swirlRate * 0.5;
        y = Math.sin(a) * r;
        z = Math.cos(a) * r;

        if (dischargeOn && seed.convertsToOzone) {
          // Smooth conversion right across the electric discharge zone
          convertFrac = Math.max(0, Math.min(1, (f - 0.16) / 0.42));
          if (f > 0.22 && f < 0.52) {
            scaleBoost = 1 + 0.28 * Math.sin(((f - 0.22) / 0.3) * Math.PI);
          }
        }
      } else if (u < 0.78) {
        // Exit nozzle toward round-bottom receiver flask
        const f = (u - 0.64) / 0.14;
        x = 1.55 + f * 0.85;
        const r = 0.16 * (1 - f * 0.4);
        const a = seed.angleOffset + f * 2.1;
        y = -f * 0.12 + Math.sin(a) * r;
        z = Math.cos(a) * r;
        if (dischargeOn && seed.convertsToOzone) {
          convertFrac = 1;
        }
      } else {
        // Swirling inside the round-bottom receiver flask
        const f = (u - 0.78) / 0.22;
        const a = seed.angleOffset + f * Math.PI * 2.8;
        const swirlR = 0.16 + 0.22 * Math.sin(f * Math.PI);
        x = FLASK_CENTER_X + Math.cos(a) * swirlR;
        y = FLASK_CENTER_Y + Math.sin(a * 1.2) * swirlR * 0.78;
        z = Math.sin(a) * swirlR * 0.85;
        if (dischargeOn && seed.convertsToOzone) {
          convertFrac = 1;
        }
        // Fade/shrink slightly at end of loop so recycling looks effortless
        scaleBoost = Math.max(0.15, Math.sin((1 - f) * Math.PI * 0.5));
      }

      m.position.set(x, y, z);
      const baseScale = convertFrac > 0.5 ? 1.18 : 0.92;
      m.scale.setScalar(baseScale * scaleBoost);

      mat.color.copy(oxygenColor).lerp(ozoneColor, convertFrac);
      if (convertFrac > 0.2 && convertFrac < 0.85) {
        mat.emissive.copy(dischargeCyan);
        mat.emissiveIntensity = 0.92;
      } else {
        mat.emissive.copy(oxygenColor).lerp(ozoneColor, convertFrac);
        mat.emissiveIntensity = 0.14 + convertFrac * 0.56;
      }
    }
  });

  const dischargeOn = stepIndex >= 1;
  const collected = stepIndex === 2;

  return (
    <group position={[0, 0.15, 0]} rotation={[0.08, -0.2, 0]} scale={0.84}>
      {/* Outer borosilicate glass cylinder (cutaway revealing concentric gap) */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.92, 0.92, 3.15, 44, 1, true, 0, Math.PI * 1.34]} />
        <meshPhysicalMaterial
          color={COLORS.glass}
          transparent
          opacity={0.25}
          roughness={0.08}
          metalness={0.06}
          clearcoat={1}
          clearcoatRoughness={0.06}
          ior={1.52}
          reflectivity={0.95}
          side={2}
          depthWrite={false}
        />
      </mesh>

      {/* Flanged glass end collars */}
      {[-1.56, 1.56].map((fx) => (
        <mesh key={fx} position={[fx, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.92, 0.026, 12, 48]} />
          <meshPhysicalMaterial
            color={COLORS.glass}
            roughness={0.08}
            metalness={0.12}
            clearcoat={1}
            transparent
            opacity={0.42}
          />
        </mesh>
      ))}

      {/* Outer brushed tin-foil coating band */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.96, 0.96, 1.95, 40, 1, true, Math.PI * 0.15, Math.PI * 1.0]} />
        <meshStandardMaterial
          color={COLORS.tinFoil}
          roughness={0.26}
          metalness={0.92}
          transparent
          opacity={0.62}
          side={2}
        />
      </mesh>

      {/* Inner glass dielectric tube */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.42, 0.42, 3.3, 36]} />
        <meshPhysicalMaterial
          color={COLORS.glass}
          transparent
          opacity={0.34}
          roughness={0.08}
          metalness={0.08}
          clearcoat={1}
          clearcoatRoughness={0.08}
          depthWrite={false}
        />
      </mesh>

      {/* Inner brushed tin-foil electrode cylinder */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.37, 0.37, 2.08, 32]} />
        <meshStandardMaterial color={COLORS.tinFoil} roughness={0.22} metalness={0.95} envMapIntensity={1.25} />
      </mesh>

      {/* Tapered inlet & outlet glass nozzles */}
      <mesh position={[-1.95, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.15, 0.25, 0.85, 24]} />
        <meshPhysicalMaterial color={COLORS.glass} transparent opacity={0.42} roughness={0.1} clearcoat={1} depthWrite={false} />
      </mesh>
      <mesh position={[1.95, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.25, 0.15, 0.85, 24]} />
        <meshPhysicalMaterial color={COLORS.glass} transparent opacity={0.42} roughness={0.1} clearcoat={1} depthWrite={false} />
      </mesh>

      {/* Moving directional flow indicator rings along inlet & outlet */}
      <group ref={arrowsRef}>
        {[0, 1, 2, 3].map((idx) => (
          <mesh key={idx} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[idx < 2 ? 0.21 : 0.2, 0.016, 8, 20]} />
            <meshBasicMaterial
              color={idx < 2 ? COLORS.oxygen : dischargeOn ? COLORS.ozone : COLORS.oxygen}
              transparent
              opacity={0.72}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>

      {/* Detailed induction coil & slate plinth base */}
      <group position={[0, -1.55, 0]}>
        <mesh position={[0, -0.34, 0]}>
          <boxGeometry args={[2.2, 0.12, 1.25]} />
          <meshStandardMaterial color={COLORS.earthOceanDeep} roughness={0.48} metalness={0.38} />
        </mesh>
        <mesh>
          <boxGeometry args={[1.65, 0.56, 0.92]} />
          <meshStandardMaterial color={COLORS.earthOceanDeep} roughness={0.58} metalness={0.28} />
        </mesh>
        {[-0.5, -0.3, -0.1, 0.1, 0.3, 0.5].map((cx) => (
          <mesh key={cx} position={[cx, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.28, 0.042, 12, 24]} />
            <meshStandardMaterial color={COLORS.copper} roughness={0.24} metalness={0.92} envMapIntensity={1.2} />
          </mesh>
        ))}
        {/* Brass insulated terminal posts + electrode leads */}
        {[-0.65, 0.65].map((lx) => (
          <group key={lx}>
            <mesh position={[lx, 0.31, 0]}>
              <cylinderGeometry args={[0.065, 0.075, 0.12, 14]} />
              <meshStandardMaterial color={COLORS.copper} roughness={0.26} metalness={0.88} />
            </mesh>
            <mesh position={[lx, 0.68, 0]}>
              <cylinderGeometry args={[0.024, 0.024, 0.85, 10]} />
              <meshStandardMaterial color={COLORS.tinFoil} roughness={0.24} metalness={0.92} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Subtle silent-discharge plasma sheen filling the annular gap */}
      {dischargeOn && (
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.88, 0.88, 1.98, 36, 1, true]} />
          <meshBasicMaterial
            color={dischargeViolet}
            transparent
            opacity={0.075}
            blending={AdditiveBlending}
            depthWrite={false}
            side={2}
            toneMapped={false}
          />
        </mesh>
      )}

      {/* Silent electric discharge glowing violet corona rings inside annular gap */}
      <group ref={arcsRef}>
        {DISCHARGE_X_SLOTS.map((ax) => (
          <mesh key={ax} position={[ax, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.66, 0.026, 8, 28]} />
            <meshBasicMaterial
              color={dischargeViolet}
              transparent
              opacity={0.9}
              blending={AdditiveBlending}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>

      {/* Radial silent-discharge filaments bridging inner and outer foil */}
      <group ref={filamentsRef}>
        {Array.from({ length: 10 }, (_, idx) => {
          const x = -0.9 + (idx / 9) * 1.8;
          return (
            <group key={idx} position={[x, 0, 0]}>
              <mesh position={[0, 0.66, 0]}>
                <cylinderGeometry args={[0.012, 0.012, 0.44, 6]} />
                <meshBasicMaterial
                  color={idx % 2 === 0 ? dischargeCyan : dischargeViolet}
                  transparent
                  opacity={0.78}
                  blending={AdditiveBlending}
                  toneMapped={false}
                />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Live flowing gas spheres (O2 white-blue converting smoothly -> glowing cyan O3) */}
      {seeds.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            gasRefs.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.082, 14, 12]} />
          <meshPhysicalMaterial
            ref={(el) => {
              gasMatRefs.current[i] = el;
            }}
            color={COLORS.oxygen}
            emissive={COLORS.oxygen}
            emissiveIntensity={0.28}
            roughness={0.2}
            clearcoat={0.85}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Round-bottom borosilicate receiver flask with animated ozone mist fill */}
      <group position={[FLASK_CENTER_X, FLASK_CENTER_Y, 0]}>
        <mesh>
          <sphereGeometry args={[0.5, 28, 20]} />
          <meshPhysicalMaterial
            ref={flaskMistRef}
            color="#36dff5"
            emissive="#36dff5"
            emissiveIntensity={0.28}
            transparent
            opacity={0.08}
            roughness={0.35}
            depthWrite={false}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.56, 32, 24]} />
          <meshPhysicalMaterial
            color={COLORS.glass}
            transparent
            opacity={0.24}
            roughness={0.08}
            clearcoat={1}
            ior={1.52}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[-0.45, 0.26, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.14, 0.14, 0.42, 20]} />
          <meshPhysicalMaterial color={COLORS.glass} transparent opacity={0.42} roughness={0.1} clearcoat={1} depthWrite={false} />
        </mesh>
        <Html position={[0, -0.92, 0]} center>
          <div className={collected || dischargeOn ? 'scene-label scene-label--ozone' : 'scene-label'}>
            {collected ? 'Ozonized O₂' : dischargeOn ? 'Collecting O₂ + O₃' : 'Receiver'}
          </div>
        </Html>
      </group>

      <Html position={[-2.35, 0.78, 0]} center>
        <div className="scene-label">Pure dry O₂ in</div>
      </Html>
      <Html position={[0, -2.26, 0]} center>
        <div className="scene-label">Induction coil</div>
      </Html>
      <Html position={[0, 1.32, 0]} center>
        <div className={dischargeOn ? 'scene-label scene-label--ozone' : 'scene-label'}>
          {dischargeOn ? 'Silent discharge active' : 'Tin-foil coated glass tubes'}
        </div>
      </Html>
    </group>
  );
}
