import { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { MathUtils, PerspectiveCamera, Vector3 } from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { RENDER, type CameraPose } from '../content/theme';
import { useSlideStore } from '../store/slideStore';

interface CameraRigProps {
  readonly pose: CameraPose;
  readonly reducedMotion: boolean;
  readonly isSoftwareGl: boolean;
}

const goalPos = new Vector3();
const goalTarget = new Vector3();

/**
 * Persistent full-3D OrbitControls + perspective frustum view offset so every
 * slide's hero model sits cleanly on the right side of the viewport and spins
 * smoothly around its own center when dragged.
 */
export function CameraRig({ pose, reducedMotion, isSoftwareGl }: CameraRigProps) {
  const { camera, size } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const initialized = useRef(false);
  const transitioningRef = useRef(true);
  const userInteractingRef = useRef(false);

  const slideIndex = useSlideStore((s) => s.slideIndex);
  const atmosphereViewMode = useSlideStore((s) => s.atmosphereViewMode);
  const cameraResetNonce = useSlideStore((s) => s.cameraResetNonce);
  const setCameraUserRotated = useSlideStore((s) => s.setCameraUserRotated);

  // Shift perspective frustum so world (0,0,0) projects into the open right stage
  useEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const isNarrow = size.width <= 960;
    const offsetX = isNarrow ? 0 : size.width * RENDER.viewOffsetDesktopX;
    const offsetY = isNarrow ? size.height * RENDER.viewOffsetMobileY : 0;
    camera.setViewOffset(size.width, size.height, offsetX, offsetY, size.width, size.height);
    camera.updateProjectionMatrix();

    return () => {
      camera.clearViewOffset();
      camera.updateProjectionMatrix();
    };
  }, [camera, size.width, size.height]);

  // Smoothly glide to the slide's hero pose whenever slide or reset changes
  useEffect(() => {
    transitioningRef.current = true;
  }, [slideIndex, cameraResetNonce, pose.position[0], pose.position[1], pose.position[2]]);

  useFrame((_, rawDelta) => {
    const controls = controlsRef.current;
    goalPos.set(pose.position[0], pose.position[1], pose.position[2]);
    goalTarget.set(pose.target[0], pose.target[1], pose.target[2]);

    if (!initialized.current || (reducedMotion && transitioningRef.current)) {
      camera.position.copy(goalPos);
      if (controls) {
        controls.target.copy(goalTarget);
        controls.update();
      } else {
        camera.lookAt(goalTarget);
      }
      if (camera instanceof PerspectiveCamera && pose.fov) {
        camera.fov = pose.fov;
        camera.updateProjectionMatrix();
      }
      initialized.current = true;
      transitioningRef.current = false;
      return;
    }

    if (transitioningRef.current && !userInteractingRef.current) {
      const delta = Math.min(rawDelta, RENDER.maxDeltaSec);
      const lambda = RENDER.cameraDampLambda;

      camera.position.x = MathUtils.damp(camera.position.x, goalPos.x, lambda, delta);
      camera.position.y = MathUtils.damp(camera.position.y, goalPos.y, lambda, delta);
      camera.position.z = MathUtils.damp(camera.position.z, goalPos.z, lambda, delta);

      if (controls) {
        controls.target.x = MathUtils.damp(controls.target.x, goalTarget.x, lambda, delta);
        controls.target.y = MathUtils.damp(controls.target.y, goalTarget.y, lambda, delta);
        controls.target.z = MathUtils.damp(controls.target.z, goalTarget.z, lambda, delta);
        controls.update();
      }

      if (camera instanceof PerspectiveCamera && pose.fov) {
        if (Math.abs(camera.fov - pose.fov) > 0.05) {
          camera.fov = MathUtils.damp(camera.fov, pose.fov, lambda, delta);
          camera.updateProjectionMatrix();
        }
      }

      const posDist = camera.position.distanceTo(goalPos);
      const tgtDist = controls ? controls.target.distanceTo(goalTarget) : 0;
      if (posDist < 0.025 && tgtDist < 0.025) {
        camera.position.copy(goalPos);
        if (controls) {
          controls.target.copy(goalTarget);
          controls.update();
        }
        transitioningRef.current = false;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableRotate
      enableZoom
      enableDamping={!isSoftwareGl && !reducedMotion}
      dampingFactor={0.07}
      rotateSpeed={0.78}
      zoomSpeed={0.85}
      minDistance={
        slideIndex === 1 && atmosphereViewMode === 'globe' ? 3.25 : RENDER.orbitMinDistance
      }
      maxDistance={RENDER.orbitMaxDistance}
      onStart={() => {
        userInteractingRef.current = true;
        transitioningRef.current = false;
        setCameraUserRotated(true);
      }}
      onEnd={() => {
        userInteractingRef.current = false;
      }}
    />
  );
}
