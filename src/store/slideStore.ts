import { create } from 'zustand';
import { computeNextCursor, computePrevCursor } from './navigationLogic';
import { CFC_DESTRUCTION_FACTOR } from '../content/facts';

export type StructureMode = 'resonanceA' | 'resonanceB' | 'hybrid';
export type AtmosphereViewMode = 'globe' | 'cylinder';

export interface SlideStoreState {
  readonly slideIndex: number;
  readonly previousSlideIndex: number | null;
  readonly stepIndex: number;
  readonly stepCounts: readonly number[];
  readonly isTransitioning: boolean;
  readonly transitionProgress: number;
  readonly notesOpen: boolean;
  readonly slidesModalOpen: boolean;

  // Slide-specific interactive states
  readonly altitudeKm: number;
  readonly atmosphereViewMode: AtmosphereViewMode;
  readonly structureMode: StructureMode;
  readonly resonanceAuto: boolean;
  readonly ozoneShieldOn: boolean;
  readonly cfcLoopPlaying: boolean;
  readonly cfcDestroyedCount: number;
  readonly ozonizerPlaying: boolean;
  readonly ozonizerSpeed: number;
  readonly cameraUserRotated: boolean;
  readonly cameraResetNonce: number;

  // Actions
  setStepCounts: (counts: readonly number[]) => void;
  next: () => void;
  prev: () => void;
  goToStep: (step: number) => void;
  advanceTransition: (progress: number) => void;
  finishTransition: () => void;
  toggleNotes: () => void;
  setNotesOpen: (open: boolean) => void;
  setSlidesModalOpen: (open: boolean) => void;

  setAltitudeKm: (km: number) => void;
  setAtmosphereViewMode: (mode: AtmosphereViewMode) => void;
  setStructureMode: (mode: StructureMode) => void;
  setResonanceAuto: (on: boolean) => void;
  setOzoneShieldOn: (on: boolean) => void;
  toggleCfcLoop: () => void;
  setCfcLoopPlaying: (playing: boolean) => void;
  incrementCfcDestroyed: (amount: number) => void;
  resetCfcDestroyed: () => void;
  toggleOzonizerPlaying: () => void;
  setOzonizerSpeed: (speed: number) => void;
  setCameraUserRotated: (rotated: boolean) => void;
  requestCameraReset: () => void;
}

const DEFAULT_COUNTS: readonly number[] = [1, 3, 3, 3, 2, 2, 5, 2, 2, 4, 4, 6];

function buildStepUpdate(slideIndex: number, stepIndex: number): Partial<SlideStoreState> {
  if (slideIndex === 1) {
    const altitudeKm = stepIndex === 0 ? 0 : stepIndex === 1 ? 18 : 2;
    return { stepIndex, altitudeKm };
  }
  if (slideIndex === 7) {
    return { stepIndex, ozoneShieldOn: stepIndex === 0 };
  }
  return { stepIndex };
}

export const useSlideStore = create<SlideStoreState>((set, get) => ({
  slideIndex: 0,
  previousSlideIndex: null,
  stepIndex: 0,
  stepCounts: DEFAULT_COUNTS,
  isTransitioning: false,
  transitionProgress: 1,
  notesOpen: false,
  slidesModalOpen: false,

  altitudeKm: 18,
  atmosphereViewMode: 'globe',
  structureMode: 'resonanceA',
  resonanceAuto: false,
  ozoneShieldOn: true,
  cfcLoopPlaying: false,
  cfcDestroyedCount: 0,
  ozonizerPlaying: true,
  ozonizerSpeed: 1.0,
  cameraUserRotated: false,
  cameraResetNonce: 0,

  setStepCounts: (counts) => set({ stepCounts: counts }),

  next: () => {
    const state = get();
    if (state.isTransitioning || state.slidesModalOpen) return;
    const result = computeNextCursor(
      { slideIndex: state.slideIndex, stepIndex: state.stepIndex },
      state.stepCounts,
    );
    if (!result) return;

    if (result.slideChanged) {
      set({
        previousSlideIndex: state.slideIndex,
        slideIndex: result.next.slideIndex,
        stepIndex: result.next.stepIndex,
        isTransitioning: true,
        transitionProgress: 0,
        cfcLoopPlaying: false,
        cameraUserRotated: false,
      });
    } else {
      set(buildStepUpdate(state.slideIndex, result.next.stepIndex));
    }
  },

  prev: () => {
    const state = get();
    if (state.isTransitioning || state.slidesModalOpen) return;
    const result = computePrevCursor(
      { slideIndex: state.slideIndex, stepIndex: state.stepIndex },
      state.stepCounts,
    );
    if (!result) return;

    if (result.slideChanged) {
      set({
        previousSlideIndex: state.slideIndex,
        slideIndex: result.next.slideIndex,
        stepIndex: result.next.stepIndex,
        isTransitioning: true,
        transitionProgress: 0,
        cfcLoopPlaying: false,
        cameraUserRotated: false,
      });
    } else {
      set(buildStepUpdate(state.slideIndex, result.next.stepIndex));
    }
  },

  goToStep: (step) => {
    const state = get();
    if (state.isTransitioning) return;
    const maxStep = Math.max(0, (state.stepCounts[state.slideIndex] ?? 1) - 1);
    const clamped = Math.max(0, Math.min(maxStep, step));
    set(buildStepUpdate(state.slideIndex, clamped));
  },

  advanceTransition: (progress) => set({ transitionProgress: Math.min(1, Math.max(0, progress)) }),

  finishTransition: () =>
    set({
      previousSlideIndex: null,
      isTransitioning: false,
      transitionProgress: 1,
    }),

  toggleNotes: () => set((s) => ({ notesOpen: !s.notesOpen })),
  setNotesOpen: (open) => set({ notesOpen: open }),
  setSlidesModalOpen: (open) => set({ slidesModalOpen: open }),

  setAltitudeKm: (km) => set({ altitudeKm: Math.max(0, Math.min(50, km)) }),
  setAtmosphereViewMode: (mode) =>
    set((s) => ({
      atmosphereViewMode: mode,
      cameraUserRotated: false,
      cameraResetNonce: s.cameraResetNonce + 1,
    })),
  setStructureMode: (mode) => set({ structureMode: mode }),
  setResonanceAuto: (on) => set({ resonanceAuto: on }),
  setOzoneShieldOn: (on) => set({ ozoneShieldOn: on, stepIndex: on ? 0 : 1 }),
  toggleCfcLoop: () => set((s) => ({ cfcLoopPlaying: !s.cfcLoopPlaying })),
  setCfcLoopPlaying: (playing) => set({ cfcLoopPlaying: playing }),
  incrementCfcDestroyed: (amount) =>
    set((s) => ({
      cfcDestroyedCount: Math.min(CFC_DESTRUCTION_FACTOR, s.cfcDestroyedCount + amount),
    })),
  resetCfcDestroyed: () => set({ cfcDestroyedCount: 0 }),
  toggleOzonizerPlaying: () => set((s) => ({ ozonizerPlaying: !s.ozonizerPlaying })),
  setOzonizerSpeed: (speed) => set({ ozonizerSpeed: Math.max(0.2, Math.min(2.5, Number(speed.toFixed(1)))) }),
  setCameraUserRotated: (rotated) => set({ cameraUserRotated: rotated }),
  requestCameraReset: () =>
    set((s) => ({
      cameraUserRotated: false,
      cameraResetNonce: s.cameraResetNonce + 1,
    })),
}));
