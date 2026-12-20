import { Play, Pause, RotateCcw } from 'lucide-react';
import { Formula } from '../../components/Formula';
import { Stat } from '../../components/Stat';
import { StepControl } from '../../components/StepControl';
import { CFC_DESTRUCTION_FACTOR, CFC_MECHANISM_STEPS } from '../../content/facts';
import { useSlideStore } from '../../store/slideStore';
import { slide10Content } from './content';

export function Slide10Overlay() {
  const stepIndex = useSlideStore((s) => s.stepIndex);
  const goToStep = useSlideStore((s) => s.goToStep);
  const cfcLoopPlaying = useSlideStore((s) => s.cfcLoopPlaying);
  const toggleCfcLoop = useSlideStore((s) => s.toggleCfcLoop);
  const cfcDestroyedCount = useSlideStore((s) => s.cfcDestroyedCount);
  const incrementCfcDestroyed = useSlideStore((s) => s.incrementCfcDestroyed);
  const resetCfcDestroyed = useSlideStore((s) => s.resetCfcDestroyed);

  const active = CFC_MECHANISM_STEPS[stepIndex] ?? CFC_MECHANISM_STEPS[0];

  return (
    <div className="slide-copy">
      <div className="slide-kicker slide-kicker--cl">10 · Chain reaction</div>
      <h2 className="slide-title">One chlorine atom, thousands destroyed</h2>
      <p className="slide-body">{active.caption}</p>

      <div className="equation-stack">
        {CFC_MECHANISM_STEPS.map((item, idx) => {
          const isCurrent = idx === stepIndex;
          const rowClass = !isCurrent
            ? 'equation-row'
            : idx === 0 || idx === 2
              ? 'equation-row equation-row--uv'
              : 'equation-row equation-row--cl';
          return (
            <div key={item.step} className={rowClass}>
              <Formula>{item.equation}</Formula>
            </div>
          );
        })}
      </div>

      <div className="stat-row">
        <Stat
          value={cfcDestroyedCount.toLocaleString()}
          label={`Ozone destroyed (up to ${CFC_DESTRUCTION_FACTOR.toLocaleString()})`}
          tone="cl"
        />
      </div>

      <StepControl
        totalSteps={slide10Content.stepCount}
        activeStep={stepIndex}
        onSelectStep={(s) => {
          goToStep(s);
          if (s === 1 || s === 3) incrementCfcDestroyed(1);
        }}
        stepLabels={slide10Content.stepLabels}
      >
        <div className="control-row">
          <button
            type="button"
            className={cfcLoopPlaying ? 'action-chip action-chip--active' : 'action-chip'}
            onClick={toggleCfcLoop}
          >
            {cfcLoopPlaying ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
            <span>{cfcLoopPlaying ? 'Pause loop' : 'Loop'}</span>
          </button>
          <button
            type="button"
            className="action-chip"
            onClick={() => {
              resetCfcDestroyed();
              goToStep(0);
            }}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </StepControl>
    </div>
  );
}
