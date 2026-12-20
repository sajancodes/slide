import type { ReactNode } from 'react';

interface StepControlProps {
  readonly totalSteps: number;
  readonly activeStep: number;
  readonly onSelectStep: (step: number) => void;
  readonly stepLabels?: readonly string[];
  readonly children?: ReactNode;
}

export function StepControl({
  totalSteps,
  activeStep,
  onSelectStep,
  stepLabels,
  children,
}: StepControlProps) {
  return (
    <div className="step-control">
      {totalSteps > 1 && (
        <div className="step-dots" role="tablist" aria-label="Slide steps">
          {Array.from({ length: totalSteps }, (_, idx) => {
            const label = stepLabels?.[idx] ?? `Step ${idx + 1} of ${totalSteps}`;
            const isActive = idx === activeStep;
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={label}
                title={label}
                className={isActive ? 'step-dot step-dot--active' : 'step-dot'}
                onClick={() => onSelectStep(idx)}
              />
            );
          })}
        </div>
      )}
      {children}
    </div>
  );
}
