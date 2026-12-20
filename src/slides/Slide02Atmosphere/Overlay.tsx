import { Cylinder, Globe } from 'lucide-react';
import { Stat } from '../../components/Stat';
import { StepControl } from '../../components/StepControl';
import {
  ATMOSPHERE_FACTS,
  SURFACE_PPM_ALT_NOTE,
  getAtmosphereBandLabel,
  getOzonePpmAtAltitude,
} from '../../content/facts';
import { useSlideStore } from '../../store/slideStore';
import { slide02Content } from './content';

const ALTITUDE_PRESETS = [
  { label: 'Surface (0 km)', km: 0 },
  { label: 'Peak (18 km)', km: 18 },
  { label: 'Upper (40 km)', km: 40 },
] as const;

export function Slide02Overlay() {
  const stepIndex = useSlideStore((s) => s.stepIndex);
  const goToStep = useSlideStore((s) => s.goToStep);
  const altitudeKm = useSlideStore((s) => s.altitudeKm);
  const setAltitudeKm = useSlideStore((s) => s.setAltitudeKm);
  const atmosphereViewMode = useSlideStore((s) => s.atmosphereViewMode);
  const setAtmosphereViewMode = useSlideStore((s) => s.setAtmosphereViewMode);

  const ppm = getOzonePpmAtAltitude(altitudeKm);
  const bandLabel = getAtmosphereBandLabel(altitudeKm);

  const bodyCopy =
    stepIndex === 0
      ? 'Most ozone lives in the stratosphere (10–50 km), not near the ground where we breathe.'
      : stepIndex === 1
        ? 'The thickest ozone band sits between 12 and 25 km, forming Earth’s UV shield.'
        : `About 10 ppm at peak altitude versus ${ATMOSPHERE_FACTS.surfacePpm} ppm at the surface (alt. note: ${SURFACE_PPM_ALT_NOTE} ppm).`;

  return (
    <div className="slide-copy">
      <div className="slide-kicker">02 · Occurrence</div>
      <h2 className="slide-title">Where is ozone?</h2>
      <p className="slide-body">{bodyCopy}</p>

      <div className="stat-row">
        <Stat value={`${altitudeKm} km`} label={bandLabel} />
        <Stat value={`${ppm} ppm`} label="Ozone concentration" tone="ozone" />
      </div>

      <StepControl
        totalSteps={slide02Content.stepCount}
        activeStep={stepIndex}
        onSelectStep={goToStep}
        stepLabels={slide02Content.stepLabels}
      >
        <div className="seg-group" role="group" aria-label="Atmosphere visualization mode">
          <button
            type="button"
            className={atmosphereViewMode === 'globe' ? 'seg-btn seg-btn--active' : 'seg-btn'}
            aria-pressed={atmosphereViewMode === 'globe'}
            onClick={() => setAtmosphereViewMode('globe')}
          >
            <Globe size={14} aria-hidden="true" />
            <span>Globe view</span>
          </button>
          <button
            type="button"
            className={atmosphereViewMode === 'cylinder' ? 'seg-btn seg-btn--active' : 'seg-btn'}
            aria-pressed={atmosphereViewMode === 'cylinder'}
            onClick={() => setAtmosphereViewMode('cylinder')}
          >
            <Cylinder size={14} aria-hidden="true" />
            <span>Cylinder view</span>
          </button>
        </div>

        <div className="seg-group" role="group" aria-label="Jump probe to altitude layer">
          {ALTITUDE_PRESETS.map((preset) => (
            <button
              key={preset.km}
              type="button"
              className={altitudeKm === preset.km ? 'seg-btn seg-btn--active' : 'seg-btn'}
              aria-pressed={altitudeKm === preset.km}
              onClick={() => setAltitudeKm(preset.km)}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <label className="stat-label" htmlFor="altitude-probe-slider">
          Move altitude probe (0–50 km)
          {atmosphereViewMode === 'globe' ? ' · shell heights exaggerated' : ''}
        </label>
        <input
          id="altitude-probe-slider"
          type="range"
          min={0}
          max={50}
          step={1}
          value={altitudeKm}
          onChange={(e) => setAltitudeKm(Number(e.target.value))}
          className="altitude-slider"
        />
      </StepControl>
    </div>
  );
}
