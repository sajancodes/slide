import { CAMERA_POSES } from '../content/theme';
import type { SlideDefinition } from './types';

import { slide01Content } from './Slide01Title/content';
import { Slide01Overlay } from './Slide01Title/Overlay';
import { Slide01Scene } from './Slide01Title/Scene';

import { slide02Content } from './Slide02Atmosphere/content';
import { Slide02Overlay } from './Slide02Atmosphere/Overlay';
import { Slide02Scene } from './Slide02Atmosphere/Scene';

import { slide03Content } from './Slide03Formation/content';
import { Slide03Overlay } from './Slide03Formation/Overlay';
import { Slide03Scene } from './Slide03Formation/Scene';

import { slide04Content } from './Slide04Ozonizer/content';
import { Slide04Overlay } from './Slide04Ozonizer/Overlay';
import { Slide04Scene } from './Slide04Ozonizer/Scene';

import { slide05Content } from './Slide05Structure/content';
import { Slide05Overlay } from './Slide05Structure/Overlay';
import { Slide05Scene } from './Slide05Structure/Scene';

import { slide06Content } from './Slide06Tests/content';
import { Slide06Overlay } from './Slide06Tests/Overlay';
import { Slide06Scene } from './Slide06Tests/Scene';

import { slide07Content } from './Slide07Uses/content';
import { Slide07Overlay } from './Slide07Uses/Overlay';
import { Slide07Scene } from './Slide07Uses/Scene';

import { slide08Content } from './Slide08Shield/content';
import { Slide08Overlay } from './Slide08Shield/Overlay';
import { Slide08Scene } from './Slide08Shield/Scene';

import { slide09Content } from './Slide09Causes/content';
import { Slide09Overlay } from './Slide09Causes/Overlay';
import { Slide09Scene } from './Slide09Causes/Scene';

import { slide10Content } from './Slide10Mechanism/content';
import { Slide10Overlay } from './Slide10Mechanism/Overlay';
import { Slide10Scene } from './Slide10Mechanism/Scene';

import { slide11Content } from './Slide11HoleEffects/content';
import { Slide11Overlay } from './Slide11HoleEffects/Overlay';
import { Slide11Scene } from './Slide11HoleEffects/Scene';

import { slide12Content } from './Slide12Protection/content';
import { Slide12Overlay } from './Slide12Protection/Overlay';
import { Slide12Scene } from './Slide12Protection/Scene';

export const SLIDES: readonly SlideDefinition[] = [
  { meta: slide01Content, camera: CAMERA_POSES[0], Scene: Slide01Scene, Overlay: Slide01Overlay },
  { meta: slide02Content, camera: CAMERA_POSES[1], Scene: Slide02Scene, Overlay: Slide02Overlay },
  { meta: slide03Content, camera: CAMERA_POSES[2], Scene: Slide03Scene, Overlay: Slide03Overlay },
  { meta: slide04Content, camera: CAMERA_POSES[3], Scene: Slide04Scene, Overlay: Slide04Overlay },
  { meta: slide05Content, camera: CAMERA_POSES[4], Scene: Slide05Scene, Overlay: Slide05Overlay },
  { meta: slide06Content, camera: CAMERA_POSES[5], Scene: Slide06Scene, Overlay: Slide06Overlay },
  { meta: slide07Content, camera: CAMERA_POSES[6], Scene: Slide07Scene, Overlay: Slide07Overlay },
  { meta: slide08Content, camera: CAMERA_POSES[7], Scene: Slide08Scene, Overlay: Slide08Overlay },
  { meta: slide09Content, camera: CAMERA_POSES[8], Scene: Slide09Scene, Overlay: Slide09Overlay },
  { meta: slide10Content, camera: CAMERA_POSES[9], Scene: Slide10Scene, Overlay: Slide10Overlay },
  { meta: slide11Content, camera: CAMERA_POSES[10], Scene: Slide11Scene, Overlay: Slide11Overlay },
  { meta: slide12Content, camera: CAMERA_POSES[11], Scene: Slide12Scene, Overlay: Slide12Overlay },
] as const;

export const SLIDE_STEP_COUNTS: readonly number[] = SLIDES.map((s) => s.meta.stepCount);
