export interface NavigationState {
  slideIndex: number;
  step: number;
}

function clampInt(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.max(min, Math.min(max, Math.trunc(value)));
}

function getMaxStep(stepCounts: readonly number[], slideIndex: number): number {
  if (slideIndex < 0 || slideIndex >= stepCounts.length) return 0;
  return Math.max(0, stepCounts[slideIndex] ?? 0);
}

/**
 * Advances to the next fragment build on the current slide, or to step 0 of the next slide.
 * Clamps at the final build step of the final slide.
 */
export function advance(
  state: NavigationState,
  stepCounts: readonly number[]
): NavigationState {
  if (stepCounts.length === 0) return { slideIndex: 0, step: 0 };

  const slideIndex = clampInt(state.slideIndex, 0, stepCounts.length - 1);
  const maxStep = getMaxStep(stepCounts, slideIndex);
  const step = clampInt(state.step, 0, maxStep);

  if (step < maxStep) {
    return { slideIndex, step: step + 1 };
  }
  if (slideIndex < stepCounts.length - 1) {
    return { slideIndex: slideIndex + 1, step: 0 };
  }
  return { slideIndex, step: maxStep };
}

/**
 * Retreats to the previous fragment build, or lands on the fully revealed previous slide.
 * Clamps at slide 0, step 0.
 */
export function retreat(
  state: NavigationState,
  stepCounts: readonly number[]
): NavigationState {
  if (stepCounts.length === 0) return { slideIndex: 0, step: 0 };

  const slideIndex = clampInt(state.slideIndex, 0, stepCounts.length - 1);
  const maxStep = getMaxStep(stepCounts, slideIndex);
  const step = clampInt(state.step, 0, maxStep);

  if (step > 0) {
    return { slideIndex, step: step - 1 };
  }
  if (slideIndex > 0) {
    const prevSlide = slideIndex - 1;
    return { slideIndex: prevSlide, step: getMaxStep(stepCounts, prevSlide) };
  }
  return { slideIndex: 0, step: 0 };
}

/**
 * Jumps directly to a target slide index (clamped), optionally revealing all fragments.
 */
export function jumpToSlide(
  targetIndex: number,
  stepCounts: readonly number[],
  revealAll: boolean = false
): NavigationState {
  if (stepCounts.length === 0) return { slideIndex: 0, step: 0 };
  const slideIndex = clampInt(targetIndex, 0, stepCounts.length - 1);
  const step = revealAll ? getMaxStep(stepCounts, slideIndex) : 0;
  return { slideIndex, step };
}

/**
 * Returns normalized overall deck progress in [0, 1] across all slide states.
 */
export function computeOverallProgress(
  state: NavigationState,
  stepCounts: readonly number[]
): number {
  if (stepCounts.length === 0) return 0;

  let totalTransitions = 0;
  for (let i = 0; i < stepCounts.length; i++) {
    totalTransitions += getMaxStep(stepCounts, i);
    if (i < stepCounts.length - 1) {
      totalTransitions += 1;
    }
  }
  if (totalTransitions === 0) return 1;

  const slideIndex = clampInt(state.slideIndex, 0, stepCounts.length - 1);
  const step = clampInt(state.step, 0, getMaxStep(stepCounts, slideIndex));

  let completed = 0;
  for (let i = 0; i < slideIndex; i++) {
    completed += getMaxStep(stepCounts, i) + 1;
  }
  completed += step;

  return Math.max(0, Math.min(1, completed / totalTransitions));
}

export function formatSlideHash(slideIndex: number): string {
  return `#slide-${Math.max(1, Math.trunc(slideIndex) + 1)}`;
}

export function parseSlideHash(hash: string, slideCount: number): number {
  if (slideCount <= 0) return 0;
  const match = /^#slide-(\d+)$/i.exec(hash.trim());
  if (!match) return 0;
  const parsed = Number.parseInt(match[1], 10);
  if (Number.isNaN(parsed) || parsed < 1 || parsed > slideCount) {
    return 0;
  }
  return parsed - 1;
}
