/**
 * Single source of truth for every constant, chemical fact, equation, and
 * syllabus datum from Unit 9.3 Ozone (Unit_9_Chemistry_of_Non_Metal_39ed238f.pdf).
 */

export const PRESENTER_NAME = 'Sajan Rai';
export const COURSE_TITLE = 'Inorganic Chemistry · Unit 9.3';

/**
 * Surface concentration in ppm.
 * PDF page 8 states 0.3 ppm near the Earth surface; page 7 notes 0.04 ppm.
 * Change this single constant if your instructor prefers 0.04.
 */
export const SURFACE_PPM = 0.3;
export const SURFACE_PPM_ALT_NOTE = 0.04;

export const ATMOSPHERE_FACTS = {
  ozoneLayerMinKm: 10,
  ozoneLayerMaxKm: 50,
  peakBandMinKm: 12,
  peakBandMaxKm: 25,
  peakOzonePpm: 10,
  surfacePpm: SURFACE_PPM,
} as const;

export const FORMATION_EQUATIONS = {
  step1: 'O2(g) —(UV)→ O + O',
  step2: 'O + O2(g) → O3(g)',
} as const;

export const OZONIZER_FACTS = {
  equation: '3O2 ⇌ 2O3',
  condition: 'Silent electric discharge',
  enthalpy: 'ΔH = +96 Cal',
  inputGas: 'Pure dry oxygen',
  outputGas: 'Ozonized oxygen',
  purificationMethod: 'Fractional separation',
} as const;

export const STRUCTURE_FACTS = {
  geometry: 'Angular (bent)',
  bondAngleDeg: 116.8,
  bondLengthAngstrom: 1.278,
  bondComparison: 'Shorter than a single bond, longer than a double bond',
  experimentalMethods: 'Absorption spectra, electron diffraction, microwave',
  resonanceCount: 2,
} as const;

export const TEST_FACTS = {
  kiPh: 9.2,
  kiEquation: 'KI + H2O + O3 → 2KOH + O2 + I2',
  kiBalancedNote: 'Balanced stoichiometry: 2KI + H2O + O3 → 2KOH + O2 + I2',
  starchEquation: 'Starch solution + I2 → Deep blue colour',
  mercuryEquation: '2Hg + O3 → Hg2O + O2',
  mercuryProduct: 'Black layer of mercurous oxide (tailing of mercury)',
} as const;

export interface OzoneUseItem {
  readonly id: string;
  readonly label: string;
  readonly detail: string;
  readonly icon: 'droplets' | 'sparkles' | 'snowflake' | 'shield' | 'atom';
}

export const OZONE_USES: readonly OzoneUseItem[] = [
  {
    id: 'purification',
    label: 'Water & air purification',
    detail: 'Germicide and disinfectant for sterilising water and purifying air in tunnels, theatres, and crowded places.',
    icon: 'droplets',
  },
  {
    id: 'bleaching',
    label: 'Bleaching',
    detail: 'Used for bleaching silk, wax, and similar delicate materials.',
    icon: 'sparkles',
  },
  {
    id: 'food',
    label: 'Food preservation',
    detail: 'Used to preserve meat, milk, and other foodstuffs.',
    icon: 'snowflake',
  },
  {
    id: 'uv-shield',
    label: 'UV shield',
    detail: 'Prevents harmful ultraviolet radiation from reaching life at the surface.',
    icon: 'shield',
  },
  {
    id: 'organic',
    label: 'Locating double bonds',
    detail: 'Identifies positions of multiple bonds in unsaturated organic compounds.',
    icon: 'atom',
  },
] as const;

export const IMPORTANCE_POINTS: readonly string[] = [
  'Protection of Earth surface',
  'Protection of ecosystem',
  'Protection of human life',
  'Balance of ozone–oxygen cycle',
] as const;

export interface DepletionCause {
  readonly id: string;
  readonly label: string;
  readonly detail: string;
  readonly isPrimary?: boolean;
}

export const DEPLETION_CAUSES: readonly DepletionCause[] = [
  {
    id: 'cfcs',
    label: 'CFC gases',
    detail: 'Coolants in refrigerators and air conditioners — main culprit.',
    isPrimary: true,
  },
  {
    id: 'combustion',
    label: 'Fossil fuels & organic matter',
    detail: 'Combustion releasing air pollutants into the atmosphere.',
  },
  {
    id: 'fertilisers',
    label: 'Nitrogenous fertilisers',
    detail: 'Excess agricultural use leading to nitrogen oxides.',
  },
  {
    id: 'nuclear',
    label: 'Nuclear tests',
    detail: 'High-energy blasts disturbing stratospheric chemistry.',
  },
  {
    id: 'rockets',
    label: 'Rockets & supersonic transport',
    detail: 'Launches, space shuttles, and high-altitude exhaust.',
  },
  {
    id: 'industry',
    label: 'Industry & factories',
    detail: 'Over-use of industrial production emitting reactive pollutants.',
  },
] as const;

export interface FreonCompound {
  readonly formula: string;
  readonly name: string;
}

export const FREON_COMPOUNDS: readonly FreonCompound[] = [
  { formula: 'CFCl3', name: 'Freon-11' },
  { formula: 'CCl2F2', name: 'Freon-12' },
  { formula: 'CH2ClF', name: 'Freon-21' },
  { formula: 'CClF3', name: 'Freon-13' },
] as const;

export const CFC_MECHANISM_STEPS = [
  {
    step: 1,
    title: 'UV releases chlorine radical',
    equation: 'CCl2F2(g) —(UV)→ •CClF2(g) + Cl•(g)',
    caption: 'A Freon-12 molecule absorbs UV radiation and breaks a C–Cl bond.',
  },
  {
    step: 2,
    title: 'Chlorine attacks ozone',
    equation: 'Cl•(g) + O3(g) → ClO•(g) + O2(g)',
    caption: 'The chlorine free radical strips an oxygen atom from ozone.',
  },
  {
    step: 3,
    title: 'UV regenerates chlorine',
    equation: 'ClO•(g) —(UV)→ Cl•(g) + O•(g)',
    caption: 'Sunlight splits chlorine monoxide, freeing Cl• and atomic oxygen.',
  },
  {
    step: 4,
    title: 'Second ozone destroyed',
    equation: 'O•(g) + O3(g) → 2O2(g)',
    caption: 'Free Cl• re-enters step 2 and repeats the chain reaction.',
  },
] as const;

export const CFC_DESTRUCTION_FACTOR = 100_000;
export const HOLE_DISCOVERY_DECADE = '1980s';

export const ADVERSE_EFFECTS: readonly { readonly title: string; readonly detail: string }[] = [
  {
    title: 'Human health impact',
    detail: 'UV rays directly reach Earth, causing skin cancer, blood cancer, and eye blindness.',
  },
  {
    title: 'Wildlife fertility & sterility',
    detail: 'Decreases fertility rate and causes sterility in birds, fishes, and animals.',
  },
  {
    title: 'Crop reduction',
    detail: 'Excess UV exposure causes a reduction in crop production.',
  },
  {
    title: 'Global warming & climate',
    detail: 'Brings about radical change in global warming and climate.',
  },
] as const;

export const CONTROL_MEASURES: readonly string[] = [
  'Use alternative energy sources instead of gasoline and fossil fuels.',
  'Discourage production and use of CFCs.',
  'Recapture CFCs released from refrigerators and air conditioners.',
  'Launch public awareness programs.',
  'Enforce strict government rules and laws.',
] as const;

export const KEY_TAKEAWAYS: readonly { readonly topic: string; readonly summary: string }[] = [
  { topic: 'Formation', summary: 'UV splits O₂ into atoms; O + O₂ forms stratospheric O₃.' },
  { topic: 'Structure', summary: 'Angular 116.8° molecule with 1.278 Å resonance bonds.' },
  { topic: 'Tests', summary: 'Turns KI-starch deep blue and causes tailing of mercury.' },
  { topic: 'Depletion', summary: 'One CFC radical destroys ~100,000 O₃ molecules in a chain.' },
  { topic: 'Protection', summary: 'Cut CFCs, recapture coolants, adopt clean energy, enforce laws.' },
] as const;

/**
 * Pure helper mapping altitude (0–50 km) to approximate syllabus ozone ppm.
 */
export function getOzonePpmAtAltitude(altitudeKm: number): number {
  const clamped = Math.max(0, Math.min(ATMOSPHERE_FACTS.ozoneLayerMaxKm, altitudeKm));
  if (clamped < 4) {
    return ATMOSPHERE_FACTS.surfacePpm;
  }
  if (clamped < ATMOSPHERE_FACTS.peakBandMinKm) {
    const t = (clamped - 4) / (ATMOSPHERE_FACTS.peakBandMinKm - 4);
    return Number((ATMOSPHERE_FACTS.surfacePpm + t * (ATMOSPHERE_FACTS.peakOzonePpm - ATMOSPHERE_FACTS.surfacePpm)).toFixed(2));
  }
  if (clamped <= ATMOSPHERE_FACTS.peakBandMaxKm) {
    return ATMOSPHERE_FACTS.peakOzonePpm;
  }
  const t = (clamped - ATMOSPHERE_FACTS.peakBandMaxKm) / (ATMOSPHERE_FACTS.ozoneLayerMaxKm - ATMOSPHERE_FACTS.peakBandMaxKm);
  return Number((ATMOSPHERE_FACTS.peakOzonePpm * (1 - 0.85 * t)).toFixed(2));
}

export function getAtmosphereBandLabel(altitudeKm: number): string {
  if (altitudeKm < ATMOSPHERE_FACTS.ozoneLayerMinKm) return 'Troposphere (near surface)';
  if (altitudeKm >= ATMOSPHERE_FACTS.peakBandMinKm && altitudeKm <= ATMOSPHERE_FACTS.peakBandMaxKm) {
    return 'Peak Ozone Layer (Stratosphere)';
  }
  return 'Stratosphere';
}
