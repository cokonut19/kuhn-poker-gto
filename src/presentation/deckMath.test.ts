import { describe, expect, test } from 'bun:test';
import {
  ALL_DEALS,
  clamp01,
  computeBestResponse,
  computeP1Ev,
  computeSymmetricEv,
  createGtoStrategy,
  createP1BluffStrategy,
  getP1TerminalPayoff,
} from '../engine/kuhn';
import type { Card, StrategyProfile, TerminalHistory } from '../engine/types';

function computeDealPayoffDistribution(
  c1: Card,
  c2: Card,
  p1: StrategyProfile,
  p2: StrategyProfile
): Array<{ history: TerminalHistory; prob: number; payoff: number }> {
  const b1 = clamp01(p1.p1Bet[c1]);
  const q1 = clamp01(p1.p1CallCB[c1]);
  const b2 = clamp01(p2.p2BetAfterCheck[c2]);
  const q2 = clamp01(p2.p2CallAfterBet[c2]);

  const outcomes: Array<{ history: TerminalHistory; prob: number }> = [
    { history: 'CC', prob: (1 - b1) * (1 - b2) },
    { history: 'CBF', prob: (1 - b1) * b2 * (1 - q1) },
    { history: 'CBC', prob: (1 - b1) * b2 * q1 },
    { history: 'BF', prob: b1 * (1 - q2) },
    { history: 'BC', prob: b1 * q2 },
  ];

  return outcomes.map((o) => ({
    history: o.history,
    prob: o.prob,
    payoff: getP1TerminalPayoff(c1, c2, o.history),
  }));
}

describe('Presentation mathematical facts verified against Kuhn engine', () => {
  test('Slide 5: 50/50 Queen Expected Value example (Call = 0 vs Fold = -1)', () => {
    const p2EvCall =
      0.5 * -getP1TerminalPayoff('J', 'Q', 'BC') +
      0.5 * -getP1TerminalPayoff('K', 'Q', 'BC');
    const p2EvFold = -getP1TerminalPayoff('K', 'Q', 'BF');

    expect(p2EvCall).toBeCloseTo(0, 10);
    expect(p2EvFold).toBeCloseTo(-1, 10);
  });

  test('Slide 6 & 7: Bayes posterior and Indifference at alpha = 1/3', () => {
    const alpha = 1 / 3;
    const pKingGivenBet = 1 / (1 + alpha);
    const pJackGivenBet = alpha / (1 + alpha);

    expect(pKingGivenBet).toBeCloseTo(0.75, 10);
    expect(pJackGivenBet).toBeCloseTo(0.25, 10);

    const evCallQ = 2 * pJackGivenBet + -2 * pKingGivenBet;
    expect(evCallQ).toBeCloseTo(-1, 10);
  });

  test('Slide 8 & 9: Nash equilibrium value and Minimax Worst-Case comparison table', () => {
    const gto = createGtoStrategy(1 / 3);
    expect(computeP1Ev(gto, gto)).toBeCloseTo(-1 / 18, 10);
    expect(computeSymmetricEv(gto, gto)).toBeCloseTo(0, 10);

    // Never bluff (alpha = 0) vs Best Response
    const neverBluff = createP1BluffStrategy(0);
    const brNever = computeBestResponse(neverBluff);
    expect(computeP1Ev(neverBluff, brNever)).toBeCloseTo(-2 / 18, 10);

    // Always bluff (alpha = 1) vs Best Response
    const alwaysBluff = createP1BluffStrategy(1);
    const brAlways = computeBestResponse(alwaysBluff);
    expect(computeP1Ev(alwaysBluff, brAlways)).toBeCloseTo(-5 / 18, 10);

    // Optimal Minimax (alpha = 1/3) vs Best Response
    const optimal = createP1BluffStrategy(1 / 3);
    const brOptimal = computeBestResponse(optimal);
    expect(computeP1Ev(optimal, brOptimal)).toBeCloseTo(-1 / 18, 10);
  });

  test('Slide 10: exact single-hand variance and standard deviation at Nash alpha = 1/3', () => {
    const gto = createGtoStrategy(1 / 3);
    let eX = 0;
    let eX2 = 0;

    for (const [c1, c2] of ALL_DEALS) {
      const dist = computeDealPayoffDistribution(c1, c2, gto, gto);
      for (const item of dist) {
        const p = item.prob / ALL_DEALS.length;
        eX += p * item.payoff;
        eX2 += p * item.payoff * item.payoff;
      }
    }

    const variance = eX2 - eX * eX;
    const sigma = Math.sqrt(variance);
    const minSample95 = Math.ceil(Math.pow((1.96 * sigma) / Math.abs(eX), 2));

    expect(eX).toBeCloseTo(-1 / 18, 10);
    expect(eX2).toBeCloseTo(11 / 6, 10);
    expect(variance).toBeCloseTo(593 / 324, 10);
    expect(sigma).toBeCloseTo(Math.sqrt(593) / 18, 10);
    expect(minSample95).toBe(2279);
  });

  test('Slide 11: Kelly Criterion and bankroll examples (x = 10 EUR) are exact', () => {
    const kelly = (p: number, b: number) => Math.max(0, (b * p - (1 - p)) / b);

    expect(kelly(0.6, 1)).toBeCloseTo(0.2, 10);
    expect(10 / kelly(0.6, 1)).toBeCloseTo(50, 10);

    expect(kelly(0.55, 1)).toBeCloseTo(0.1, 10);
    expect(10 / kelly(0.55, 1)).toBeCloseTo(100, 10);

    expect(kelly(0.52, 1)).toBeCloseTo(0.04, 10);
    expect(10 / kelly(0.52, 1)).toBeCloseTo(250, 10);

    expect(kelly(0.5, 1)).toBeCloseTo(0, 10);
  });
});
