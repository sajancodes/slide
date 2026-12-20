import type { ComponentType } from 'react';
import type { CameraPose } from '../content/theme';

export interface SlideSceneProps {
  readonly stepIndex: number;
  readonly reducedMotion: boolean;
  readonly isActive: boolean;
}

export interface SlideContentMeta {
  readonly id: string;
  readonly number: string;
  readonly title: string;
  readonly stepCount: number;
  readonly stepLabels?: readonly string[];
  readonly notes: readonly string[];
  readonly exportBullets: readonly string[];
  readonly exportEquation?: string;
}

export interface SlideDefinition {
  readonly meta: SlideContentMeta;
  readonly camera: CameraPose;
  readonly Scene: ComponentType<SlideSceneProps>;
  readonly Overlay: ComponentType;
}
