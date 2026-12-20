import { Stat } from '../../components/Stat';
import { StepControl } from '../../components/StepControl';
import { STRUCTURE_FACTS } from '../../content/facts';
import { useSlideStore, type StructureMode } from '../../store/slideStore';
import { slide05Content } from './content';

export function Slide05Overlay() {
  const stepIndex = useSlideStore((s) => s.stepIndex);
  const goToStep = useSlideStore((s) => s.goToStep);
  const structureMode = useSlideStore((s) => s.structureMode);
  const setStructureMode = useSlideStore((s) => s.setStructureMode);
  const resonanceAuto = useSlideStore((s) => s.resonanceAuto);
  const setResonanceAuto = useSlideStore((s) => s.setResonanceAuto);

  const modes: { id: StructureMode; label: string }[] = [
    { id: 'resonanceA', label: 'Form I' },
    { id: 'resonanceB', label: 'Form II' },
    { id: 'hybrid', label: 'Hybrid' },
  ];

  const effectiveMode = stepIndex === 1 && structureMode === 'resonanceA' ? 'hybrid' : structureMode;

  return (
    <div className="slide-copy">
      <div className="slide-kicker">05 · Molecular geometry</div>
      <h2 className="slide-title">Structure of ozone</h2>
      <p className="slide-body">
        Angular (bent) geometry with bonds shorter than single and longer than double.
        Drag the molecule to inspect.
      </p>

      <div className="stat-row">
        <Stat value={`${STRUCTURE_FACTS.bondAngleDeg}°`} label="Bond angle" tone="uv" />
        <Stat value={`${STRUCTURE_FACTS.bondLengthAngstrom} Å`} label="Bond length" tone="ozone" />
      </div>

      <StepControl
        totalSteps={slide05Content.stepCount}
        activeStep={stepIndex}
        onSelectStep={(s) => {
          goToStep(s);
          if (s === 1) {
            setStructureMode('hybrid');
            setResonanceAuto(false);
          } else {
            setStructureMode('resonanceA');
          }
        }}
        stepLabels={slide05Content.stepLabels}
      >
        <div className="control-row">
          <div className="seg-group" role="group" aria-label="Resonance display mode">
            {modes.map((m) => (
              <button
                key={m.id}
                type="button"
                className={effectiveMode === m.id ? 'seg-btn seg-btn--active' : 'seg-btn'}
                onClick={() => {
                  setResonanceAuto(false);
                  setStructureMode(m.id);
                }}
              >
                {m.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className={resonanceAuto ? 'action-chip action-chip--active' : 'action-chip'}
            onClick={() => {
              if (structureMode === 'hybrid') setStructureMode('resonanceA');
              setResonanceAuto(!resonanceAuto);
            }}
          >
            {resonanceAuto ? 'Stop swap' : 'Resonance swap'}
          </button>
        </div>
      </StepControl>
    </div>
  );
}
