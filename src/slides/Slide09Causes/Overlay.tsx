import { Formula } from '../../components/Formula';
import { StepControl } from '../../components/StepControl';
import { DEPLETION_CAUSES, FREON_COMPOUNDS } from '../../content/facts';
import { useSlideStore } from '../../store/slideStore';
import { slide09Content } from './content';

export function Slide09Overlay() {
  const stepIndex = useSlideStore((s) => s.stepIndex);
  const goToStep = useSlideStore((s) => s.goToStep);

  return (
    <div className="slide-copy">
      <div className="slide-kicker slide-kicker--cl">09 · Causes of depletion</div>
      <h2 className="slide-title">What destroys ozone</h2>

      {stepIndex === 0 ? (
        <ul className="clean-list">
          {DEPLETION_CAUSES.map((cause, idx) => (
            <li
              key={cause.id}
              className={
                cause.isPrimary ? 'clean-list-item clean-list-item--danger' : 'clean-list-item'
              }
            >
              <span className="clean-list-index">{String(idx + 1).padStart(2, '0')}</span>
              <span>{cause.label}</span>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <p className="slide-body">
            Main culprit: CFCs used as coolants in refrigerators and air conditioners.
          </p>
          <div className="freon-grid">
            {FREON_COMPOUNDS.map((f) => (
              <div key={f.formula} className="freon-item">
                <div className="freon-formula">
                  <Formula>{f.formula}</Formula>
                </div>
                <div className="freon-name">{f.name}</div>
              </div>
            ))}
          </div>
        </>
      )}

      <StepControl
        totalSteps={slide09Content.stepCount}
        activeStep={stepIndex}
        onSelectStep={goToStep}
        stepLabels={slide09Content.stepLabels}
      />
    </div>
  );
}
