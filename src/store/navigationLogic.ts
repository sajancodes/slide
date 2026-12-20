export interface NavigationCursor {
  readonly slideIndex: number;
  readonly stepIndex: number;
}

/**
 * Advances to the next internal step when remaining, otherwise transitions
 * to step 0 of the next slide. Returns null if already on the final step of
 * the last slide.
 */
export function computeNextCursor(
  cursor: NavigationCursor,
  stepCounts: readonly number[],
): { readonly next: NavigationCursor; readonly slideChanged: boolean } | null {
  const totalSlides = stepCounts.length;
  if (totalSlides === 0) return null;

  const currentSteps = Math.max(1, stepCounts[cursor.slideIndex] ?? 1);
  if (cursor.stepIndex < currentSteps - 1) {
    return {
      next: { slideIndex: cursor.slideIndex, stepIndex: cursor.stepIndex + 1 },
      slideChanged: false,
    };
  }
  if (cursor.slideIndex < totalSlides - 1) {
    return {
      next: { slideIndex: cursor.slideIndex + 1, stepIndex: 0 },
      slideChanged: true,
    };
  }
  return null;
}

/**
 * Moves back to the previous internal step when above 0, otherwise transitions
 * to the final step of the previous slide. Returns null if already at 0:0.
 */
export function computePrevCursor(
  cursor: NavigationCursor,
  stepCounts: readonly number[],
): { readonly next: NavigationCursor; readonly slideChanged: boolean } | null {
  const totalSlides = stepCounts.length;
  if (totalSlides === 0) return null;

  if (cursor.stepIndex > 0) {
    return {
      next: { slideIndex: cursor.slideIndex, stepIndex: cursor.stepIndex - 1 },
      slideChanged: false,
    };
  }
  if (cursor.slideIndex > 0) {
    const prevIndex = cursor.slideIndex - 1;
    const prevSteps = Math.max(1, stepCounts[prevIndex] ?? 1);
    return {
      next: { slideIndex: prevIndex, stepIndex: prevSteps - 1 },
      slideChanged: true,
    };
  }
  return null;
}

export function isAtDeckStart(cursor: NavigationCursor): boolean {
  return cursor.slideIndex === 0 && cursor.stepIndex === 0;
}

export function isAtDeckEnd(
  cursor: NavigationCursor,
  stepCounts: readonly number[],
): boolean {
  const lastSlide = Math.max(0, stepCounts.length - 1);
  const lastStep = Math.max(0, (stepCounts[lastSlide] ?? 1) - 1);
  return cursor.slideIndex === lastSlide && cursor.stepIndex === lastStep;
}

export function formatSlideCounter(slideIndex: number): string {
  return String(slideIndex + 1).padStart(2, '0');
}

export function computeDeckProgress(
  cursor: NavigationCursor,
  stepCounts: readonly number[],
): number {
  const totalSlides = stepCounts.length;
  if (totalSlides <= 1) return 1;
  const currentSteps = Math.max(1, stepCounts[cursor.slideIndex] ?? 1);
  const stepFraction = currentSteps > 1 ? cursor.stepIndex / currentSteps : 0;
  return Math.min(1, Math.max(0, (cursor.slideIndex + stepFraction) / (totalSlides - 1)));
}
