import { describe, expect, test } from 'bun:test';
import {
  NASH_P1_VALUE,
  PRESET_OPPONENTS,
  computeBestResponse,
  computeExploitability,
  computeMinimaxMatrix,
  computeP1Ev,
  computeSymmetricEv,
  createGtoStrategy,
  createP1BluffStrategy,
  evaluateHumanMove,
  getSlide4OpponentStrategy,
  runP1MonteCarlo,
  runSimulation,
} from './kuhn';

describe('Kuhn Poker Exact Game Theory Engine', () => {
  test('Nash Equilibrium game value is exactly -1/18 for P1 across all alpha in [0, 1/3]', () => {
    const alphas = [0, 1 / 12, 1 / 6, 1 / 4, 1 / 3];
    const p2Gto = createGtoStrategy(1 / 6);

    for (const alpha of alphas) {
      const p1Gto = createGtoStrategy(alpha);
      const ev = computeP1Ev(p1Gto, p2Gto);
      expect(ev).toBeCloseTo(-1 / 18, 10);
    }
  });

  test('GTO strategies have zero exploitability (unexploitable Minimax optimum)', () => {
    const alphas = [0, 0.1, 1 / 6, 0.25, 1 / 3];
    for (const alpha of alphas) {
      const gto = createGtoStrategy(alpha);
      const exploitability = computeExploitability(gto);
      expect(exploitability).toBeCloseTo(0, 10);
    }
  });

  test('GTO achieves symmetric EV >= 0 against every preset opponent', () => {
    const gto = createGtoStrategy(1 / 6);
    for (const opponent of Object.values(PRESET_OPPONENTS)) {
      const ev = computeSymmetricEv(gto, opponent);
      expect(ev).toBeGreaterThanOrEqual(-1e-10);
    }
  });

  test('GTO strictly profits against hyper-aggressive maniac, calling station, and random player', () => {
    const gto = createGtoStrategy(1 / 6);
    expect(computeSymmetricEv(gto, PRESET_OPPONENTS.maniac)).toBeGreaterThan(0.05);
    expect(computeSymmetricEv(gto, PRESET_OPPONENTS.calling_station)).toBeGreaterThan(0.05);
    expect(computeSymmetricEv(gto, PRESET_OPPONENTS.random)).toBeGreaterThan(0.1);
  });

  test('Best Response beats every non-GTO preset strictly more than (or equal to) GTO', () => {
    const gto = createGtoStrategy(1 / 6);
    for (const opponent of Object.values(PRESET_OPPONENTS)) {
      const br = computeBestResponse(opponent);
      const brEv = computeSymmetricEv(br, opponent);
      const gtoEv = computeSymmetricEv(gto, opponent);
      expect(brEv).toBeGreaterThanOrEqual(gtoEv - 1e-10);
      if (opponent.id !== 'gto') {
        expect(brEv).toBeGreaterThan(0.01);
      }
    }
  });

  test('Minimax matrix proves GTO has the strictly best global worst-case (0.000)', () => {
    const pool = [
      createGtoStrategy(1 / 6),
      PRESET_OPPONENTS.maniac,
      PRESET_OPPONENTS.passive,
      PRESET_OPPONENTS.calling_station,
      PRESET_OPPONENTS.random,
    ];
    const matrix = computeMinimaxMatrix(pool);
    const gtoRow = matrix.rows[0];
    expect(gtoRow.globalWorstCase).toBeCloseTo(0, 10);
    expect(matrix.bestGlobalWorstCase).toBeCloseTo(0, 10);

    for (let i = 1; i < matrix.rows.length; i++) {
      expect(matrix.rows[i].globalWorstCase).toBeLessThan(-0.01);
    }
  });

  test('Human move evaluator detects Indifference for Q facing bet and Suboptimal for J calling', () => {
    const gto = createGtoStrategy(1 / 6);

    // P2 facing Bet with Q: both Call and Fold have EV = -1.00 against GTO P1 (alpha=1/6)
    const evalQCall = evaluateHumanMove(gto, 'B', 'Q', 'call', 1 / 6);
    expect(evalQCall.verdict).toBe('indifferent');
    expect(evalQCall.evLoss).toBeCloseTo(0, 10);

    // P2 facing Bet with J: calling loses 1 full chip vs folding
    const evalJCall = evaluateHumanMove(gto, 'B', 'J', 'call', 1 / 6);
    expect(evalJCall.verdict).toBe('suboptimal');
    expect(evalJCall.evLoss).toBeCloseTo(1, 10);

    // P2 facing Bet with K: calling is strictly optimal
    const evalKCall = evaluateHumanMove(gto, 'B', 'K', 'call', 1 / 6);
    expect(evalKCall.verdict).toBe('optimal');
    expect(evalKCall.evLoss).toBeCloseTo(0, 10);

    // At alpha = 1/3, checking K at root has equal EV against GTO P2, and must not claim "mischt man hier (0 %)"
    const gtoThird = createGtoStrategy(1 / 3);
    const evalKCheckThird = evaluateHumanMove(gtoThird, '', 'K', 'check', 1 / 3);
    expect(evalKCheckThird.verdict).toBe('indifferent');
    expect(evalKCheckThird.explanation).not.toContain('mischt man hier');
    expect(evalKCheckThird.explanation).toContain('100 % Bet');
  });

  test('Monte Carlo simulation converges close to theoretical EV over 20,000 hands', () => {
    const gto = createGtoStrategy(1 / 6);
    const sim = runSimulation(gto, PRESET_OPPONENTS.maniac, 20000, true, 42);
    expect(Math.abs(sim.gtoEmpiricalEv - sim.gtoTheoreticalEv)).toBeLessThan(0.03);
    expect(Math.abs(sim.brEmpiricalEv - sim.brTheoreticalEv)).toBeLessThan(0.03);
    expect(sim.brTheoreticalEv).toBeGreaterThan(sim.gtoTheoreticalEv);
  });

  test('Slide 4 P1 simulation: alpha = 1/3 is unique optimum against adaptive Best Response', () => {
    const p1Nash = createP1BluffStrategy(1 / 3);
    const brAtNash = getSlide4OpponentStrategy('best_response', p1Nash);
    expect(computeP1Ev(p1Nash, brAtNash)).toBeCloseTo(NASH_P1_VALUE, 10);

    const p1NoBluff = createP1BluffStrategy(0);
    const brNoBluff = getSlide4OpponentStrategy('best_response', p1NoBluff);
    expect(computeP1Ev(p1NoBluff, brNoBluff)).toBeCloseTo(-2 / 18, 10);

    const p1AlwaysBluff = createP1BluffStrategy(1);
    const brAlwaysBluff = getSlide4OpponentStrategy('best_response', p1AlwaysBluff);
    expect(computeP1Ev(p1AlwaysBluff, brAlwaysBluff)).toBeCloseTo(-5 / 18, 10);
  });

  test('Slide 4 P1 Monte Carlo converges near -1/18 against GTO over 10,000 hands', () => {
    const res = runP1MonteCarlo(1 / 3, 'gto', 10000, 2026);
    expect(res.theoreticalEv).toBeCloseTo(-1 / 18, 10);
    expect(Math.abs(res.empiricalEv - res.theoreticalEv)).toBeLessThan(0.04);
    expect(res.points[res.points.length - 1].hand).toBe(10000);
  });
});
