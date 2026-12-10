import { describe, expect, test } from 'bun:test';
import {
  ALL_DEALS,
  CARD_RANK,
  clamp01,
  computeP1Ev,
  createGtoStrategy,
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
  test('Slide 4: exact per-deal EVs at Nash alpha = 1/3 sum to -1/18', () => {
    const gto = createGtoStrategy(1 / 3);
    const dealEvs: Record<string, number> = {};

    for (const [c1, c2] of ALL_DEALS) {
      const dist = computeDealPayoffDistribution(c1, c2, gto, gto);
      const totalProb = dist.reduce((acc, d) => acc + d.prob, 0);
      expect(totalProb).toBeCloseTo(1, 10);

      const ev = dist.reduce((acc, d) => acc + d.prob * d.payoff, 0);
      dealEvs[`${c1}${c2}`] = ev;
    }

    // Exact rational values for alpha = 1/3:
    // J vs Q: (2/3)*(-1) + (1/3)*[(2/3)*1 + (1/3)*(-2)] = -2/3 + 0 = -2/3
    // J vs K: (2/3)*(-1) + (1/3)*[(0)*1 + 1*(-2)] = -2/3 - 2/3 = -4/3
    // Q vs J: (2/3)*1 + (1/3)*[(1/3)*(-1) + (2/3)*2] = 2/3 + 1/3 = +1
    // Q vs K: P1 checks (1), P2 bets (1), P1 calls alpha+1/3 = 2/3 -> (1/3)*(-1) + (2/3)*(-2) = -5/3
    // K vs J: P1 bets (1), P2 folds (1) -> +1
    // K vs Q: P1 bets (1), P2 calls 1/3 -> (2/3)*1 + (1/3)*2 = +4/3
    expect(dealEvs.JQ).toBeCloseTo(-2 / 3, 10);
    expect(dealEvs.JK).toBeCloseTo(-4 / 3, 10);
    expect(dealEvs.QJ).toBeCloseTo(1, 10);
    expect(dealEvs.QK).toBeCloseTo(-5 / 3, 10);
    expect(dealEvs.KJ).toBeCloseTo(1, 10);
    expect(dealEvs.KQ).toBeCloseTo(4 / 3, 10);

    const meanEv = Object.values(dealEvs).reduce((a, b) => a + b, 0) / 6;
    expect(meanEv).toBeCloseTo(-1 / 18, 10);
    expect(computeP1Ev(gto, gto)).toBeCloseTo(-1 / 18, 10);
  });

  test('Slide 5 & 6: Bayes posterior and Indifference at alpha = 1/3', () => {
    const alpha = 1 / 3;
    const pKingGivenBet = 1 / (1 + alpha);
    const pJackGivenBet = alpha / (1 + alpha);

    expect(pKingGivenBet).toBeCloseTo(0.75, 10);
    expect(pJackGivenBet).toBeCloseTo(0.25, 10);

    const evCallQ = 2 * pJackGivenBet + -2 * pKingGivenBet;
    expect(evCallQ).toBeCloseTo(-1, 10); // Indifferent to Fold (-1)
  });

  test('Slide 8: exact single-hand variance and standard deviation at Nash alpha = 1/3', () => {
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

    // Exact moments check:
    // Verify E[X] = -1/18 and exact variance = E[X^2] - (-1/18)^2
    expect(eX).toBeCloseTo(-1 / 18, 10);
    // Let's also check exact rational E[X^2]:
    // P(X = +-1) and P(X = +-2):
    // In Kuhn Nash alpha=1/3:
    // JQ: CC (2/3 * 1, -1), BF (1/3 * 2/3, +1), BC (1/3 * 1/3, -2) => X^2 mean = 8/9*1 + 1/9*4 = 12/9
    // JK: CBF (2/3, -1), BC (1/3, -2) => X^2 mean = 2/3*1 + 1/3*4 = 6/3 = 2
    // QJ: CC (2/3, +1), CBF (1/3 * 1/3, -1), CBC (1/3 * 2/3, +2) => X^2 mean = 7/9*1 + 2/9*4 = 15/9
    // QK: CBF (1/3, -1), CBC (2/3, -2) => X^2 mean = 1/3*1 + 2/3*4 = 9/3 = 3
    // KJ: BF (1, +1) => X^2 mean = 1
    // KQ: BF (2/3, +1), BC (1/3, +2) => X^2 mean = 2/3*1 + 1/3*4 = 6/3 = 2
    // Sum of X^2 means = 12/9 + 18/9 + 15/9 + 27/9 + 9/9 + 18/9 = 99/9 = 11 => E[X^2] = 11/6
    // Var(X) = 11/6 - 1/324 = (594 - 1)/324 = 593/324
    expect(eX2).toBeCloseTo(11 / 6, 10);
    expect(variance).toBeCloseTo(593 / 324, 10);
    expect(sigma).toBeCloseTo(Math.sqrt(593) / 18, 10);
  });

  test('Slide 9: Holdem River formulas match Kuhn Poker exactly for P=2, B=1', () => {
    const P = 2;
    const B = 1;
    const bluffShare = B / (P + 2 * B);
    const valueToBluff = (1 - bluffShare) / bluffShare;
    const mdf = P / (P + B);

    expect(bluffShare).toBeCloseTo(0.25, 10);
    expect(valueToBluff).toBeCloseTo(3, 10);
    expect(mdf).toBeCloseTo(2 / 3, 10);

    // Verify P2 average call frequency in Kuhn Nash against Bet is also 2/3:
    const gto = createGtoStrategy(1 / 3);
    const p2CardsAgainstJ = (['Q', 'K'] as const).filter(
      (c) => CARD_RANK[c] !== CARD_RANK.J
    );
    const avgP2Call =
      p2CardsAgainstJ.reduce((acc, c) => acc + gto.p2CallAfterBet[c], 0) /
      p2CardsAgainstJ.length;
    expect(avgP2Call).toBeCloseTo(mdf, 10);

    // Pot-bet P = B = 100
    expect(100 / (100 + 2 * 100)).toBeCloseTo(1 / 3, 10);
    expect(100 / (100 + 100)).toBeCloseTo(0.5, 10);
    // 2x Pot P = 100, B = 200
    expect(200 / (100 + 2 * 200)).toBeCloseTo(0.4, 10);
    expect(100 / (100 + 200)).toBeCloseTo(1 / 3, 10);
  });

  test('Slide 10: Kelly Criterion examples are exact', () => {
    const kelly = (p: number, b: number) => Math.max(0, (b * p - (1 - p)) / b);

    expect(kelly(0.6, 1)).toBeCloseTo(0.2, 10);
    expect(kelly(0.55, 1)).toBeCloseTo(0.1, 10);
    expect(kelly(0.5, 1)).toBeCloseTo(0, 10);
    expect(kelly(0.6, 2)).toBeCloseTo(0.4, 10);
  });
});
