import { describe, expect, test } from 'bun:test';
import {
  advance,
  computeOverallProgress,
  formatSlideHash,
  jumpToSlide,
  parseSlideHash,
  retreat,
  type NavigationState,
} from './navigation';

const STEP_COUNTS = [0, 3, 3, 2]; // 4 slides

describe('Presentation navigation state machine', () => {
  test('advance steps through builds before moving to next slide', () => {
    let state: NavigationState = { slideIndex: 0, step: 0 };

    // Slide 0 has 0 steps -> advancing jumps to Slide 1 step 0
    state = advance(state, STEP_COUNTS);
    expect(state).toEqual({ slideIndex: 1, step: 0 });

    // Slide 1 has 3 steps -> advances 1, 2, 3
    state = advance(state, STEP_COUNTS);
    expect(state).toEqual({ slideIndex: 1, step: 1 });
    state = advance(state, STEP_COUNTS);
    expect(state).toEqual({ slideIndex: 1, step: 2 });
    state = advance(state, STEP_COUNTS);
    expect(state).toEqual({ slideIndex: 1, step: 3 });

    // Advancing after step 3 moves to Slide 2 step 0
    state = advance(state, STEP_COUNTS);
    expect(state).toEqual({ slideIndex: 2, step: 0 });
  });

  test('advance clamps at the final step of the final slide', () => {
    const endState: NavigationState = { slideIndex: 3, step: 2 };
    expect(advance(endState, STEP_COUNTS)).toEqual(endState);
  });

  test('retreat steps back through builds and lands on fully revealed previous slide', () => {
    let state: NavigationState = { slideIndex: 2, step: 1 };

    state = retreat(state, STEP_COUNTS);
    expect(state).toEqual({ slideIndex: 2, step: 0 });

    // From step 0 on Slide 2 -> Slide 1 at its max step (3)
    state = retreat(state, STEP_COUNTS);
    expect(state).toEqual({ slideIndex: 1, step: 3 });

    // Step back from Slide 1 step 0 -> Slide 0 step 0
    state = retreat({ slideIndex: 1, step: 0 }, STEP_COUNTS);
    expect(state).toEqual({ slideIndex: 0, step: 0 });
  });

  test('retreat clamps at slide 0 step 0', () => {
    const startState: NavigationState = { slideIndex: 0, step: 0 };
    expect(retreat(startState, STEP_COUNTS)).toEqual(startState);
  });

  test('jumpToSlide clamps out-of-range indices and respects revealAll', () => {
    expect(jumpToSlide(-5, STEP_COUNTS, false)).toEqual({ slideIndex: 0, step: 0 });
    expect(jumpToSlide(99, STEP_COUNTS, false)).toEqual({ slideIndex: 3, step: 0 });
    expect(jumpToSlide(1, STEP_COUNTS, true)).toEqual({ slideIndex: 1, step: 3 });
    expect(jumpToSlide(2, STEP_COUNTS, false)).toEqual({ slideIndex: 2, step: 0 });
  });

  test('computeOverallProgress returns 0 at start, 1 at end, and increases monotonically', () => {
    let state: NavigationState = { slideIndex: 0, step: 0 };
    let prev = computeOverallProgress(state, STEP_COUNTS);
    expect(prev).toBe(0);

    for (let i = 0; i < 15; i++) {
      const next = advance(state, STEP_COUNTS);
      if (next.slideIndex === state.slideIndex && next.step === state.step) {
        break;
      }
      const prog = computeOverallProgress(next, STEP_COUNTS);
      expect(prog).toBeGreaterThan(prev);
      prev = prog;
      state = next;
    }

    expect(prev).toBe(1);
  });

  test('parseSlideHash and formatSlideHash handle valid and invalid hashes', () => {
    expect(formatSlideHash(0)).toBe('#slide-1');
    expect(formatSlideHash(10)).toBe('#slide-11');

    expect(parseSlideHash('#slide-1', 11)).toBe(0);
    expect(parseSlideHash('#slide-7', 11)).toBe(6);
    expect(parseSlideHash('#slide-11', 11)).toBe(10);

    // Invalid or out-of-range hashes fall back to 0
    expect(parseSlideHash('', 11)).toBe(0);
    expect(parseSlideHash('#slide-0', 11)).toBe(0);
    expect(parseSlideHash('#slide-99', 11)).toBe(0);
    expect(parseSlideHash('#foo', 11)).toBe(0);
  });
});
