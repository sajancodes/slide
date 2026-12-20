import { ATMOSPHERE_FACTS, SURFACE_PPM_ALT_NOTE } from '../../content/facts';
import type { SlideContentMeta } from '../types';

export const slide02Content: SlideContentMeta = {
  id: 'atmosphere',
  number: '02',
  title: 'Where is ozone?',
  stepCount: 3,
  stepLabels: ['Atmosphere layers', 'Ozone band (12–25 km)', 'Concentration comparison'],
  notes: [
    'Use Globe view to zoom into the concentric atmospheric shells, then switch to Cylinder view for the vertical cross-section.',
    'The ozone layer lies in the stratosphere from 10 to 50 km, peaking around 10 ppm between 12 and 25 km.',
    `Near the surface ozone drops sharply (about ${ATMOSPHERE_FACTS.surfacePpm} ppm; one source note also lists ${SURFACE_PPM_ALT_NOTE} ppm).`,
  ],
  exportBullets: [
    `Stratosphere spans ${ATMOSPHERE_FACTS.ozoneLayerMinKm}–${ATMOSPHERE_FACTS.ozoneLayerMaxKm} km above Earth.`,
    `Peak concentration: ~${ATMOSPHERE_FACTS.peakOzonePpm} ppm between ${ATMOSPHERE_FACTS.peakBandMinKm}–${ATMOSPHERE_FACTS.peakBandMaxKm} km.`,
    `Surface concentration: ~${ATMOSPHERE_FACTS.surfacePpm} ppm (alt. note: ${SURFACE_PPM_ALT_NOTE} ppm).`,
  ],
};
