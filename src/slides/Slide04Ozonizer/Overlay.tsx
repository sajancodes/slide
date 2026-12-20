import { Pause, Play } from 'lucide-react';
import { Formula } from '../../components/Formula';
import { Stat } from '../../components/Stat';
import { StepControl } from '../../components/StepControl';
import { OZONIZER_FACTS } from '../../content/facts';
import { useSlideStore } from '../../store/slideStore';
import { slide04Content } from './content';

export function Slide04Overlay() {
  const stepIndex = useSlideStore((s) => s.stepIndex);
  const goToStep = useSlideStore((s) => s.goToStep);
  const ozonizerPlaying = useSlideStore((s) => s.ozonizerPlaying);
  const ozonizerSpeed = useSlideStore((s) => s.ozonizerSpeed);
  const toggleOzonizerPlaying = useSlideStore((s) => s.toggleOzonizerPlaying);
  const setOzonizerSpeed = useSlideStore((s) => s.setOzonizerSpeed);

  const bodyCopy =
    stepIndex === 0
      ? 'Pure dry oxygen enters concentric glass tubes coated with tin foil.'
      : stepIndex === 1
        ? 'An induction coil triggers silent electric discharge across the annular gap.'
        : 'Partial conversion yields ozonized oxygen; fractional separation isolates pure O₃.';

  return (
    <div className="slide-copy">
      <div className="slide-kicker">04 · Lab preparation</div>
      <h2 className="slide-title">Siemens ozonizer</h2>
      <p className="slide-body">{bodyCopy}</p>

      <div className="equation-stack">
        <div className={stepIndex >= 1 ? 'equation-row equation-row--active' : 'equation-row'}>
          <Formula>{OZONIZER_FACTS.equation}</Formula>
          <span className="equation-tag">{OZONIZER_FACTS.condition}</span>
        </div>
      </div>

      <div className="stat-row">
        <Stat value={OZONIZER_FACTS.enthalpy} label="Endothermic reaction" tone="uv" />
      </div>

      <StepControl
        totalSteps={slide04Content.stepCount}
        activeStep={stepIndex}
        onSelectStep={goToStep}
        stepLabels={slide04Content.stepLabels}
      >
        <div className="control-row">
          <button
            type="button"
            className={ozonizerPlaying ? 'action-chip action-chip--active' : 'action-chip'}
            aria-label={ozonizerPlaying ? 'Pause ozonizer flow' : 'Play ozonizer flow'}
            aria-pressed={ozonizerPlaying}
            onClick={toggleOzonizerPlaying}
          >
            {ozonizerPlaying ? (
              <Pause size={14} aria-hidden="true" />
            ) : (
              <Play size={14} aria-hidden="true" />
            )}
            <span>{ozonizerPlaying ? 'Live' : 'Paused'}</span>
          </button>

          <span className="speed-readout">{ozonizerSpeed.toFixed(1)}×</span>

          <div className="gas-legend" aria-label="Gas color key">
            <span className="gas-legend-item">
              <span className="gas-dot gas-dot--o2" aria-hidden="true" />
              <Formula>O₂</Formula>
            </span>
            <span className="gas-legend-item">
              <span className="gas-dot gas-dot--o3" aria-hidden="true" />
              <Formula>O₃</Formula>
            </span>
          </div>
        </div>

        <label className="stat-label" htmlFor="ozonizer-speed-slider">
          Flow speed (0.2× – 2.5×)
        </label>
        <input
          id="ozonizer-speed-slider"
          type="range"
          min={0.2}
          max={2.5}
          step={0.1}
          value={ozonizerSpeed}
          onChange={(e) => setOzonizerSpeed(Number(e.target.value))}
          className="altitude-slider"
        />
      </StepControl>
    </div>
  );
}
