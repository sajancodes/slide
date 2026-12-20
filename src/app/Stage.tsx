import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import { ACESFilmicToneMapping, PMREMGenerator, SRGBColorSpace } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { COLORS, RENDER } from '../content/theme';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useSoftwareWebGL } from '../hooks/useSoftwareWebGL';
import { CameraRig } from '../scene/CameraRig';
import { Particles } from '../scene/Particles';
import { SLIDES } from '../slides';
import { useSlideStore } from '../store/slideStore';

function StudioEnvironment() {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;

    return () => {
      scene.environment = null;
      envTarget.dispose();
      roomEnv.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return null;
}

function TransitionDriver() {
  const isTransitioning = useSlideStore((s) => s.isTransitioning);
  const advanceTransition = useSlideStore((s) => s.advanceTransition);
  const finishTransition = useSlideStore((s) => s.finishTransition);
  const elapsedRef = useRef(0);

  useEffect(() => {
    if (isTransitioning) {
      elapsedRef.current = 0;
    }
  }, [isTransitioning]);

  useFrame((_, rawDelta) => {
    if (!isTransitioning) return;
    elapsedRef.current += Math.min(rawDelta, RENDER.maxDeltaSec);
    const progress = elapsedRef.current / RENDER.transitionDurationSec;
    if (progress >= 1) {
      finishTransition();
    } else {
      advanceTransition(progress);
    }
  });

  return null;
}

function MemoryProbe() {
  const { gl } = useThree();
  useFrame(() => {
    (window as unknown as Record<string, unknown>).__ozoneRendererInfo = {
      geometries: gl.info.memory.geometries,
      textures: gl.info.memory.textures,
      calls: gl.info.render.calls,
    };
  });
  return null;
}

export function Stage() {
  const slideIndex = useSlideStore((s) => s.slideIndex);
  const stepIndex = useSlideStore((s) => s.stepIndex);
  const reducedMotion = useReducedMotion();
  const isSoftwareGl = useSoftwareWebGL();

  const activeSlide = SLIDES[slideIndex] ?? SLIDES[0];
  const ActiveScene = activeSlide.Scene;

  return (
    <div className="stage-container" data-testid="three-stage">
      <Canvas
        dpr={isSoftwareGl ? RENDER.dprSoftware : [RENDER.dprMin, RENDER.dprMax]}
        camera={{ fov: 38, near: 0.1, far: 120, position: [1.8, 0.75, 8.2] }}
        gl={{
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          toneMapping: ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
          outputColorSpace: SRGBColorSpace,
        }}
      >
        <color attach="background" args={[COLORS.background]} />
        <StudioEnvironment />
        <TransitionDriver />
        <MemoryProbe />

        {/* Studio 3-point warm/cool lighting rig for realistic PBR depth */}
        <hemisphereLight args={[COLORS.oxygen, COLORS.earthOceanDeep, 0.48]} />
        <directionalLight position={[7, 6, 8]} intensity={2.6} color={COLORS.keyLight} />
        <directionalLight position={[-6, 3.5, -5]} intensity={1.35} color={COLORS.rimLight} />
        <directionalLight position={[0, -6, 3]} intensity={0.45} color={COLORS.atmosphereRim} />

        {/* Subtle cosmic dust field */}
        <Particles
          count={isSoftwareGl ? 180 : RENDER.starCount}
          spread={[38, 22, 24]}
          radius={0.025}
          color={COLORS.oxygen}
          opacity={0.32}
          driftSpeed={0.08}
          reducedMotion={reducedMotion}
          seed={11}
        />

        <CameraRig
          pose={activeSlide.camera}
          reducedMotion={reducedMotion}
          isSoftwareGl={isSoftwareGl}
        />

        <ActiveScene
          stepIndex={stepIndex}
          reducedMotion={reducedMotion}
          isActive
        />

        {!isSoftwareGl && (
          <EffectComposer multisampling={0}>
            <Bloom
              intensity={RENDER.bloomIntensity}
              luminanceThreshold={RENDER.bloomLuminanceThreshold}
              mipmapBlur={RENDER.bloomMipmapBlur}
            />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
