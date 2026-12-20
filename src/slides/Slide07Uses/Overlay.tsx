import { StepControl } from '../../components/StepControl';
import { OZONE_USES } from '../../content/facts';
import { useSlideStore } from '../../store/slideStore';
import { slide07Content } from './content';

export function Slide07Overlay() {
  const stepIndex = useSlideStore((s) => s.stepIndex);
  const goToStep = useSlideStore((s) => s.goToStep);
  const activeUse = OZONE_USES[stepIndex] ?? OZONE_USES[0];

  return (
    <div className="slide-copy">
      <div className="slide-kicker">07 · Practical applications</div>
      <h2 className="slide-title">Uses of ozone</h2>
      <p className="slide-body">
        <span className="slide-body-strong">{activeUse.label} — </span>
        {activeUse.detail}
      </p>

      <ul className="clean-list">
        {OZONE_USES.map((item, idx) => (
          <li
            key={item.id}
            className={idx === stepIndex ? 'clean-list-item clean-list-item--active' : 'clean-list-item'}
          >
            <span className="clean-list-index">{String(idx + 1).padStart(2, '0')}</span>
            <button
              type="button"
              onClick={() => goToStep(idx)}
              style={{ textAlign: 'left', color: 'inherit' }}
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>

      <StepControl
        totalSteps={slide07Content.stepCount}
        activeStep={stepIndex}
        onSelectStep={goToStep}
        stepLabels={slide07Content.stepLabels}
      />
    </div>
  );
}
