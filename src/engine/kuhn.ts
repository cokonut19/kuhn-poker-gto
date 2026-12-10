import type {
  Action,
  BotDecisionDetail,
  Card,
  CustomOpponentParams,
  History,
  HumanMoveEvaluation,
  MinimaxMatrixResult,
  MinimaxRow,
  NonTerminalHistory,
  PlayerRole,
  SimulationPoint,
  SimulationSummary,
  StrategyProfile,
  TerminalHistory,
} from './types';

export const CARDS: readonly Card[] = ['J', 'Q', 'K'] as const;

export const CARD_RANK: Record<Card, number> = {
  J: 0,
  Q: 1,
  K: 2,
};

export const CARD_NAME_DE: Record<Card, string> = {
  J: 'Bube',
  Q: 'Dame',
  K: 'König',
};

export const ALL_DEALS: ReadonlyArray<readonly [Card, Card]> = [
  ['J', 'Q'],
  ['J', 'K'],
  ['Q', 'J'],
  ['Q', 'K'],
  ['K', 'J'],
  ['K', 'Q'],
];

export const DEFAULT_GTO_ALPHA = 1 / 6;

export function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function clampAlpha(alpha: number): number {
  if (Number.isNaN(alpha)) return DEFAULT_GTO_ALPHA;
  return Math.max(0, Math.min(1 / 3, alpha));
}

export function isTerminalHistory(history: History): history is TerminalHistory {
  return (
    history === 'CC' ||
    history === 'CBF' ||
    history === 'CBC' ||
    history === 'BF' ||
    history === 'BC'
  );
}

export function getActingPlayer(history: NonTerminalHistory): PlayerRole {
  return history === '' || history === 'CB' ? 'P1' : 'P2';
}

export function getLegalActions(history: NonTerminalHistory): [Action, Action] {
  if (history === '' || history === 'C') {
    return ['check', 'bet'];
  }
  return ['fold', 'call'];
}

export function applyAction(history: NonTerminalHistory, action: Action): History {
  if (history === '') {
    return action === 'bet' ? 'B' : 'C';
  }
  if (history === 'C') {
    return action === 'bet' ? 'CB' : 'CC';
  }
  if (history === 'B') {
    return action === 'call' ? 'BC' : 'BF';
  }
  // history === 'CB'
  return action === 'call' ? 'CBC' : 'CBF';
}

export function getPotSize(history: History): number {
  if (history === '' || history === 'C' || history === 'CC') return 2;
  if (history === 'B' || history === 'CB' || history === 'BF' || history === 'CBF') return 3;
  return 4; // BC or CBC
}

/**
 * Returns Player 1's net payoff (in chips) for a terminal history.
 * Player 2's net payoff is always -getP1TerminalPayoff(...).
 */
export function getP1TerminalPayoff(
  p1Card: Card,
  p2Card: Card,
  history: TerminalHistory
): number {
  const p1WinsShowdown = CARD_RANK[p1Card] > CARD_RANK[p2Card] ? 1 : -1;
  switch (history) {
    case 'CC':
      return p1WinsShowdown;
    case 'CBF':
      return -1;
    case 'CBC':
      return 2 * p1WinsShowdown;
    case 'BF':
      return 1;
    case 'BC':
      return 2 * p1WinsShowdown;
  }
}

export function isShowdown(history: TerminalHistory): boolean {
  return history === 'CC' || history === 'CBC' || history === 'BC';
}

/**
 * Creates an exact Kuhn Poker Nash Equilibrium (GTO) strategy parameterized by alpha in [0, 1/3].
 *
 * Player 1:
 *  - J: Bet with alpha, Check with 1 - alpha; facing CB: Fold (0)
 *  - Q: Always Check (0); facing CB: Call with alpha + 1/3
 *  - K: Bet with 3*alpha, Check (Slowplay) with 1 - 3*alpha; facing CB: Call (1)
 *
 * Player 2 (unique equilibrium):
 *  - Facing Check: J bets 1/3, Q checks (0), K bets 1
 *  - Facing Bet:   J folds (0), Q calls 1/3, K calls 1
 */
export function createGtoStrategy(alpha: number = DEFAULT_GTO_ALPHA): StrategyProfile {
  const a = clampAlpha(alpha);
  const alphaPct = Math.round(a * 1000) / 10;
  return {
    id: 'gto',
    name: `GTO-Bot (Nash, α = ${alphaPct.toFixed(1)}%)`,
    shortName: 'GTO (Nash)',
    description:
      'Mathematisch optimales Nash-Gleichgewicht. Unausbeutbar (Worst-Case EV = 0,000) durch exakt ausbalancierte Bluff-, Value- und Call-Frequenzen.',
    badgeColor: 'emerald',
    p1Bet: {
      J: a,
      Q: 0,
      K: 3 * a,
    },
    p1CallCB: {
      J: 0,
      Q: a + 1 / 3,
      K: 1,
    },
    p2BetAfterCheck: {
      J: 1 / 3,
      Q: 0,
      K: 1,
    },
    p2CallAfterBet: {
      J: 0,
      Q: 1 / 3,
      K: 1,
    },
  };
}

export const PRESET_OPPONENTS: Record<string, StrategyProfile> = {
  gto: createGtoStrategy(DEFAULT_GTO_ALPHA),
  maniac: {
    id: 'maniac',
    name: 'Hyper-Aggressiver Bluffer',
    shortName: 'Hyper-Aggressiv',
    description:
      'Setzt und blufft fast jede Karte – auch Dame und Bube – und bezahlt viel zu häufig Bets.',
    badgeColor: 'rose',
    p1Bet: { J: 0.85, Q: 0.7, K: 0.95 },
    p1CallCB: { J: 0.5, Q: 0.9, K: 1.0 },
    p2BetAfterCheck: { J: 0.9, Q: 0.75, K: 1.0 },
    p2CallAfterBet: { J: 0.5, Q: 0.9, K: 1.0 },
  },
  passive: {
    id: 'passive',
    name: 'Extrem Passiv (Nit)',
    shortName: 'Extrem Passiv',
    description:
      'Blufft niemals, setzt selbst mit König zu vorsichtig und foldet Dame fast immer gegen Druck.',
    badgeColor: 'sky',
    p1Bet: { J: 0, Q: 0, K: 0.35 },
    p1CallCB: { J: 0, Q: 0.05, K: 0.95 },
    p2BetAfterCheck: { J: 0, Q: 0, K: 0.75 },
    p2CallAfterBet: { J: 0, Q: 0.05, K: 0.95 },
  },
  calling_station: {
    id: 'calling_station',
    name: 'Calling Station',
    shortName: 'Calling Station',
    description:
      'Spielt passiv ohne Bluffs, glaubt aber niemandem und callt fast jede Bet – sogar mit Bube.',
    badgeColor: 'amber',
    p1Bet: { J: 0, Q: 0, K: 0.5 },
    p1CallCB: { J: 0.8, Q: 0.95, K: 1.0 },
    p2BetAfterCheck: { J: 0, Q: 0, K: 0.7 },
    p2CallAfterBet: { J: 0.8, Q: 0.95, K: 1.0 },
  },
  random: {
    id: 'random',
    name: 'Zufallsspieler (50/50)',
    shortName: 'Zufall (50/50)',
    description:
      'Wirft bei jeder Entscheidung unabhängig von der eigenen Karte einfach eine faire Münze.',
    badgeColor: 'violet',
    p1Bet: { J: 0.5, Q: 0.5, K: 0.5 },
    p1CallCB: { J: 0.5, Q: 0.5, K: 0.5 },
    p2BetAfterCheck: { J: 0.5, Q: 0.5, K: 0.5 },
    p2CallAfterBet: { J: 0.5, Q: 0.5, K: 0.5 },
  },
};

export const DEFAULT_CUSTOM_PARAMS: CustomOpponentParams = {
  bluffRate: 0.65,
  valueBetRate: 0.9,
  queenBetRate: 0.25,
  queenCallRate: 0.7,
  jackCallRate: 0.2,
};

export function createCustomStrategy(params: CustomOpponentParams): StrategyProfile {
  const bluff = clamp01(params.bluffRate);
  const valueBet = clamp01(params.valueBetRate);
  const queenBet = clamp01(params.queenBetRate);
  const queenCall = clamp01(params.queenCallRate);
  const jackCall = clamp01(params.jackCallRate);

  return {
    id: 'custom',
    name: 'Eigener Gegner (Regler)',
    shortName: 'Custom',
    description: `Bluff (J): ${Math.round(bluff * 100)}% · Value-Bet (K): ${Math.round(
      valueBet * 100
    )}% · Call (Q): ${Math.round(queenCall * 100)}% · Call (J): ${Math.round(jackCall * 100)}%`,
    badgeColor: 'indigo',
    p1Bet: { J: bluff, Q: queenBet, K: valueBet },
    p1CallCB: { J: jackCall, Q: queenCall, K: 1 },
    p2BetAfterCheck: { J: bluff, Q: queenBet, K: valueBet },
    p2CallAfterBet: { J: jackCall, Q: queenCall, K: 1 },
  };
}

/**
 * Exact analytical Expected Value for Player 1 (chips/hand) across all 6 equally likely deals.
 */
export function computeP1Ev(p1: StrategyProfile, p2: StrategyProfile): number {
  let total = 0;

  for (const [c1, c2] of ALL_DEALS) {
    const w = CARD_RANK[c1] > CARD_RANK[c2] ? 1 : -1;
    const b1 = clamp01(p1.p1Bet[c1]);
    const q1 = clamp01(p1.p1CallCB[c1]);
    const b2 = clamp01(p2.p2BetAfterCheck[c2]);
    const q2 = clamp01(p2.p2CallAfterBet[c2]);

    const evBet = (1 - q2) * 1 + q2 * (2 * w);
    const evCheckBet = (1 - q1) * -1 + q1 * (2 * w);
    const evCheck = (1 - b2) * w + b2 * evCheckBet;

    total += b1 * evBet + (1 - b1) * evCheck;
  }

  return total / ALL_DEALS.length;
}

/**
 * Exact analytical EV breakdown for Hero vs Villain over alternating seats.
 */
export function computeSeatBreakdown(
  hero: StrategyProfile,
  villain: StrategyProfile
): { asP1: number; asP2: number; average: number } {
  const asP1 = computeP1Ev(hero, villain);
  const asP2 = -computeP1Ev(villain, hero);
  return {
    asP1,
    asP2,
    average: (asP1 + asP2) / 2,
  };
}

/**
 * Exact analytical symmetric EV (alternating Player 1 and Player 2 seats).
 */
export function computeSymmetricEv(
  hero: StrategyProfile,
  villain: StrategyProfile
): number {
  return computeSeatBreakdown(hero, villain).average;
}

/**
 * Computes the exact mathematical Best Response (maximally exploitative strategy)
 * against a fixed opponent strategy profile.
 */
export function computeBestResponse(
  opponent: StrategyProfile,
  tieBreakerAlpha: number = DEFAULT_GTO_ALPHA
): StrategyProfile {
  const gto = createGtoStrategy(tieBreakerAlpha);
  const EPS = 1e-12;

  const p1Bet: Record<Card, number> = { J: 0, Q: 0, K: 0 };
  const p1CallCB: Record<Card, number> = { J: 0, Q: 0, K: 0 };
  const p2BetAfterCheck: Record<Card, number> = { J: 0, Q: 0, K: 0 };
  const p2CallAfterBet: Record<Card, number> = { J: 0, Q: 0, K: 0 };

  // 1. Optimal Player 1 response against opponent as Player 2
  for (const c1 of CARDS) {
    const oppCards = CARDS.filter((c) => c !== c1);

    // Subgame CB: P1 checked, P2 bet
    let evFold = 0;
    let evCall = 0;
    for (const c2 of oppCards) {
      const reach = clamp01(opponent.p2BetAfterCheck[c2]);
      const w = CARD_RANK[c1] > CARD_RANK[c2] ? 1 : -1;
      evFold += reach * -1;
      evCall += reach * (2 * w);
    }
    if (evCall > evFold + EPS) {
      p1CallCB[c1] = 1;
    } else if (evFold > evCall + EPS) {
      p1CallCB[c1] = 0;
    } else {
      p1CallCB[c1] = gto.p1CallCB[c1];
    }

    // Root '': Bet vs Check
    let evBet = 0;
    let evCheck = 0;
    for (const c2 of oppCards) {
      const w = CARD_RANK[c1] > CARD_RANK[c2] ? 1 : -1;
      const q2 = clamp01(opponent.p2CallAfterBet[c2]);
      const b2 = clamp01(opponent.p2BetAfterCheck[c2]);

      evBet += (1 - q2) * 1 + q2 * (2 * w);
      const evCB = (1 - p1CallCB[c1]) * -1 + p1CallCB[c1] * (2 * w);
      evCheck += (1 - b2) * w + b2 * evCB;
    }
    if (evBet > evCheck + EPS) {
      p1Bet[c1] = 1;
    } else if (evCheck > evBet + EPS) {
      p1Bet[c1] = 0;
    } else {
      p1Bet[c1] = gto.p1Bet[c1];
    }
  }

  // 2. Optimal Player 2 response against opponent as Player 1
  for (const c2 of CARDS) {
    const oppCards = CARDS.filter((c) => c !== c2);

    // Node 'C': P1 checked -> P2 Bet vs Check
    let evCheck = 0;
    let evBet = 0;
    for (const c1 of oppCards) {
      const reach = 1 - clamp01(opponent.p1Bet[c1]);
      const w2 = CARD_RANK[c2] > CARD_RANK[c1] ? 1 : -1;
      const q1 = clamp01(opponent.p1CallCB[c1]);
      evCheck += reach * w2;
      evBet += reach * ((1 - q1) * 1 + q1 * (2 * w2));
    }
    if (evBet > evCheck + EPS) {
      p2BetAfterCheck[c2] = 1;
    } else if (evCheck > evBet + EPS) {
      p2BetAfterCheck[c2] = 0;
    } else {
      p2BetAfterCheck[c2] = gto.p2BetAfterCheck[c2];
    }

    // Node 'B': P1 bet -> P2 Call vs Fold
    let evFold = 0;
    let evCall = 0;
    for (const c1 of oppCards) {
      const reach = clamp01(opponent.p1Bet[c1]);
      const w2 = CARD_RANK[c2] > CARD_RANK[c1] ? 1 : -1;
      evFold += reach * -1;
      evCall += reach * (2 * w2);
    }
    if (evCall > evFold + EPS) {
      p2CallAfterBet[c2] = 1;
    } else if (evFold > evCall + EPS) {
      p2CallAfterBet[c2] = 0;
    } else {
      p2CallAfterBet[c2] = gto.p2CallAfterBet[c2];
    }
  }

  return {
    id: `br-${opponent.id}`,
    name: `Best Response vs. ${opponent.shortName}`,
    shortName: 'Best Response',
    description:
      'Maximal ausbeutende Gegenstrategie (Exploitative): Nutzt jede Abweichung des Gegners vom Nash-Gleichgewicht perfekt aus.',
    badgeColor: 'amber',
    p1Bet,
    p1CallCB,
    p2BetAfterCheck,
    p2CallAfterBet,
  };
}

/**
 * Exact exploitability of a strategy under alternating seats (in chips/hand).
 * Equals 0 if and only if the strategy is a Nash Equilibrium.
 */
export function computeExploitability(strategy: StrategyProfile): number {
  const br = computeBestResponse(strategy);
  return Math.max(0, computeSymmetricEv(br, strategy));
}

/**
 * Returns the probability of taking the aggressive action ('bet' or 'call') at a given node.
 */
export function getAggressiveProb(
  strategy: StrategyProfile,
  history: NonTerminalHistory,
  card: Card
): number {
  switch (history) {
    case '':
      return clamp01(strategy.p1Bet[card]);
    case 'CB':
      return clamp01(strategy.p1CallCB[card]);
    case 'C':
      return clamp01(strategy.p2BetAfterCheck[card]);
    case 'B':
      return clamp01(strategy.p2CallAfterBet[card]);
  }
}

export function getGtoFormulaLabel(
  history: NonTerminalHistory,
  card: Card,
  alpha: number = DEFAULT_GTO_ALPHA
): string {
  const pct = (p: number) => `${(p * 100).toFixed(1).replace('.', ',')}%`;
  if (history === '') {
    if (card === 'J') return `Bet = α (${pct(alpha)}) · Bluff`;
    if (card === 'Q') return `Check = 100% · Pot-Kontrolle`;
    return alpha >= 1 / 3 - 1e-6
      ? `Bet = 3α (100,0%) · Reiner Value`
      : `Bet = 3α (${pct(3 * alpha)}) · Value / Slowplay`;
  }
  if (history === 'CB') {
    if (card === 'J') return `Fold = 100% · Kein Bluff-Catcher`;
    if (card === 'Q') return `Call = α + 1/3 (${pct(alpha + 1 / 3)}) · Bluff-Catcher`;
    return `Call = 100% · Beste Karte`;
  }
  if (history === 'C') {
    if (card === 'J') return `Bet = 1/3 (33,3%) · Optimaler Bluff`;
    if (card === 'Q') return `Check = 100% · Showdown-Wert`;
    return `Bet = 100% · Reiner Value`;
  }
  // history === 'B'
  if (card === 'J') return `Fold = 100% · Schlägt nichts`;
  if (card === 'Q') return `Call = 1/3 (33,3%) · Indifferenz-Call`;
  return `Call = 100% · Beste Karte`;
}

/**
 * Samples an action for the bot and returns full mathematical metadata for the "Mathe-Blick".
 */
export function sampleBotAction(
  strategy: StrategyProfile,
  history: NonTerminalHistory,
  card: Card,
  alpha: number = DEFAULT_GTO_ALPHA,
  rng: () => number = Math.random
): BotDecisionDetail {
  const role = getActingPlayer(history);
  const [passiveAction, aggressiveAction] = getLegalActions(history);
  const aggressiveProb = getAggressiveProb(strategy, history, card);
  const passiveProb = 1 - aggressiveProb;
  const roll = rng();
  const chosenAction = roll < aggressiveProb ? aggressiveAction : passiveAction;
  const formulaLabel = getGtoFormulaLabel(history, card, alpha);

  const actionNameDe = (a: Action) =>
    a === 'bet' ? 'Bet' : a === 'check' ? 'Check' : a === 'call' ? 'Call' : 'Fold';

  const cardDe = `${CARD_NAME_DE[card]} (${card})`;
  let explanation = '';
  if (aggressiveProb > 0.999) {
    explanation = `Mit ${cardDe} wählt der GTO-Bot hier deterministisch immer ${actionNameDe(aggressiveAction)} (100%).`;
  } else if (aggressiveProb < 0.001) {
    explanation = `Mit ${cardDe} wählt der GTO-Bot hier deterministisch immer ${actionNameDe(passiveAction)} (100%).`;
  } else {
    explanation = `Gemischte Strategie mit ${cardDe}: ${actionNameDe(aggressiveAction)} zu ${(
      aggressiveProb * 100
    )
      .toFixed(1)
      .replace('.', ',')}% / ${actionNameDe(passiveAction)} zu ${(passiveProb * 100)
      .toFixed(1)
      .replace('.', ',')}%. Zufallszahl u = ${roll
      .toFixed(2)
      .replace('.', ',')} → ${actionNameDe(chosenAction)}.`;
  }

  return {
    role,
    history,
    card,
    chosenAction,
    aggressiveAction,
    passiveAction,
    aggressiveProb,
    passiveProb,
    roll,
    formulaLabel,
    explanation,
  };
}

/**
 * Evaluates a human player's move against the GTO bot's exact conditional EV at that decision node.
 */
export function evaluateHumanMove(
  botStrategy: StrategyProfile,
  history: NonTerminalHistory,
  humanCard: Card,
  chosenAction: Action,
  alpha: number = DEFAULT_GTO_ALPHA
): HumanMoveEvaluation {
  const role = getActingPlayer(history);
  const gto = createGtoStrategy(alpha);
  const [passiveAction, aggressiveAction] = getLegalActions(history);
  const alternativeAction =
    chosenAction === aggressiveAction ? passiveAction : aggressiveAction;

  const oppCards = CARDS.filter((c) => c !== humanCard);
  let passiveEv = 0;
  let aggressiveEv = 0;

  if (history === '') {
    // Human is P1 at root vs Bot P2
    // Optimal follow-up EV at CB uses max(EV_fold, EV_call) against Bot
    let cbFoldSum = 0;
    let cbCallSum = 0;
    for (const c2 of oppCards) {
      const reach = botStrategy.p2BetAfterCheck[c2];
      const w = CARD_RANK[humanCard] > CARD_RANK[c2] ? 1 : -1;
      cbFoldSum += reach * -1;
      cbCallSum += reach * (2 * w);
    }
    const bestCbCall = cbCallSum >= cbFoldSum ? 1 : 0;

    for (const c2 of oppCards) {
      const w = CARD_RANK[humanCard] > CARD_RANK[c2] ? 1 : -1;
      const q2 = botStrategy.p2CallAfterBet[c2];
      const b2 = botStrategy.p2BetAfterCheck[c2];
      aggressiveEv += (1 - q2) * 1 + q2 * (2 * w);
      const cbEv = (1 - bestCbCall) * -1 + bestCbCall * (2 * w);
      passiveEv += (1 - b2) * w + b2 * cbEv;
    }
    passiveEv /= oppCards.length;
    aggressiveEv /= oppCards.length;
  } else if (history === 'CB') {
    // Human is P1 facing P2's bet after P1 checked
    let totalReach = 0;
    for (const c2 of oppCards) {
      const reach = botStrategy.p2BetAfterCheck[c2];
      totalReach += reach;
      const w = CARD_RANK[humanCard] > CARD_RANK[c2] ? 1 : -1;
      passiveEv += reach * -1; // fold
      aggressiveEv += reach * (2 * w); // call
    }
    if (totalReach > 0) {
      passiveEv /= totalReach;
      aggressiveEv /= totalReach;
    }
  } else if (history === 'C') {
    // Human is P2 facing P1's check
    let totalReach = 0;
    for (const c1 of oppCards) {
      const reach = 1 - botStrategy.p1Bet[c1];
      totalReach += reach;
      const w2 = CARD_RANK[humanCard] > CARD_RANK[c1] ? 1 : -1;
      const q1 = botStrategy.p1CallCB[c1];
      passiveEv += reach * w2; // check back
      aggressiveEv += reach * ((1 - q1) * 1 + q1 * (2 * w2)); // bet
    }
    if (totalReach > 0) {
      passiveEv /= totalReach;
      aggressiveEv /= totalReach;
    }
  } else {
    // history === 'B': Human is P2 facing P1's bet
    let totalReach = 0;
    for (const c1 of oppCards) {
      const reach = botStrategy.p1Bet[c1];
      totalReach += reach;
      const w2 = CARD_RANK[humanCard] > CARD_RANK[c1] ? 1 : -1;
      passiveEv += reach * -1; // fold
      aggressiveEv += reach * (2 * w2); // call
    }
    if (totalReach > 0) {
      passiveEv /= totalReach;
      aggressiveEv /= totalReach;
    }
  }

  const chosenEv = chosenAction === aggressiveAction ? aggressiveEv : passiveEv;
  const altEv = chosenAction === aggressiveAction ? passiveEv : aggressiveEv;
  const optimalEv = Math.max(passiveEv, aggressiveEv);
  const evLoss = Math.max(0, optimalEv - chosenEv);

  const gtoAggProb = getAggressiveProb(gto, history, humanCard);
  const gtoProbForChosen =
    chosenAction === aggressiveAction ? gtoAggProb : 1 - gtoAggProb;

  const diff = Math.abs(aggressiveEv - passiveEv);
  let verdict: HumanMoveEvaluation['verdict'];
  let explanation: string;

  const fmt = (v: number) => {
    const clean = Math.abs(v) < 1e-9 ? 0 : v;
    return `${clean > 0 ? '+' : clean < 0 ? '−' : ''}${Math.abs(clean)
      .toFixed(2)
      .replace('.', ',')}`;
  };
  const actLabel = (a: Action) =>
    a === 'bet' ? 'Bet' : a === 'check' ? 'Check' : a === 'call' ? 'Call' : 'Fold';

  if (diff < 1e-6) {
    verdict = 'indifferent';
    const equilibriumHint =
      gtoProbForChosen >= 0.999
        ? `Im gewählten Gleichgewicht spielt man hier zu 100 % ${actLabel(
            chosenAction
          )}, um nicht ausnutzbar zu sein.`
        : gtoProbForChosen <= 0.001
        ? `Im gewählten Gleichgewicht spielt man hier stattdessen zu 100 % ${actLabel(
            alternativeAction
          )}, um nicht ausnutzbar zu sein.`
        : `Im Nash-Gleichgewicht mischt man hier (${Math.round(
            gtoProbForChosen * 100
          )} % für ${actLabel(chosenAction)}).`;
    explanation = `Indifferenzpunkt! Gegen den GTO-Bot haben ${actLabel(
      chosenAction
    )} (${fmt(chosenEv)}) und ${actLabel(alternativeAction)} (${fmt(
      altEv
    )}) exakt denselben Erwartungswert. ${equilibriumHint}`;
  } else if (evLoss < 1e-6) {
    verdict = 'optimal';
    explanation = `Optimal gespielt! ${actLabel(chosenAction)} erzielt ${fmt(
      chosenEv
    )} Chips EV vs. ${fmt(altEv)} für ${actLabel(alternativeAction)}.`;
  } else {
    verdict = 'suboptimal';
    explanation = `Suboptimaler Zug (EV-Verlust: −${evLoss
      .toFixed(2)
      .replace('.', ',')} Chips). ${actLabel(alternativeAction)} hätte ${fmt(
      altEv
    )} statt ${fmt(chosenEv)} gebracht.`;
  }

  return {
    role,
    history,
    card: humanCard,
    chosenAction,
    alternativeAction,
    chosenEv,
    alternativeEv: altEv,
    optimalEv,
    evLoss,
    gtoProbForChosen,
    verdict,
    explanation,
  };
}

/**
 * Deterministic PRNG (Mulberry32) so simulations can be reproducible or fresh.
 */
export function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function dealCards(rng: () => number = Math.random): [Card, Card] {
  const idx = Math.floor(rng() * ALL_DEALS.length);
  const [c1, c2] = ALL_DEALS[Math.min(idx, ALL_DEALS.length - 1)];
  return [c1, c2];
}

/**
 * Simulates a single complete hand between P1 and P2 and returns P1's net payoff.
 */
export function simulateSingleHand(
  p1: StrategyProfile,
  p2: StrategyProfile,
  rng: () => number
): number {
  const [c1, c2] = dealCards(rng);
  const p1Bets = rng() < clamp01(p1.p1Bet[c1]);

  if (p1Bets) {
    const p2Calls = rng() < clamp01(p2.p2CallAfterBet[c2]);
    return getP1TerminalPayoff(c1, c2, p2Calls ? 'BC' : 'BF');
  } else {
    const p2Bets = rng() < clamp01(p2.p2BetAfterCheck[c2]);
    if (!p2Bets) {
      return getP1TerminalPayoff(c1, c2, 'CC');
    }
    const p1Calls = rng() < clamp01(p1.p1CallCB[c1]);
    return getP1TerminalPayoff(c1, c2, p1Calls ? 'CBC' : 'CBF');
  }
}

/**
 * Runs a full Monte-Carlo simulation of alternating-seat hands between
 * GTO Hero and Opponent (plus optional Best-Response parallel run for direct comparison).
 */
export function runSimulation(
  gtoHero: StrategyProfile,
  opponent: StrategyProfile,
  numHands: number,
  includeBestResponse: boolean = true,
  seed: number = Date.now()
): SimulationSummary {
  const clampedHands = Math.max(10, Math.min(50000, Math.floor(numHands)));
  const gtoBreakdown = computeSeatBreakdown(gtoHero, opponent);
  const bestResponse = computeBestResponse(opponent);
  const brTheoreticalEv = computeSymmetricEv(bestResponse, opponent);
  const opponentExploitability = Math.max(0, brTheoreticalEv);

  const rngGto = createRng(seed);
  const rngBr = createRng(seed ^ 0x9e3779b9);

  // Sample at most ~160 points along the trajectory for crisp SVG rendering
  const maxPoints = 160;
  const stride = Math.max(1, Math.floor(clampedHands / maxPoints));

  const points: SimulationPoint[] = [
    {
      hand: 0,
      gtoCumProfit: 0,
      gtoAvgEv: 0,
      ...(includeBestResponse ? { brCumProfit: 0, brAvgEv: 0 } : {}),
    },
  ];

  let gtoCum = 0;
  let gtoWins = 0;
  let brCum = 0;

  for (let i = 1; i <= clampedHands; i++) {
    const heroIsP1 = i % 2 === 1;

    const gtoDelta = heroIsP1
      ? simulateSingleHand(gtoHero, opponent, rngGto)
      : -simulateSingleHand(opponent, gtoHero, rngGto);
    gtoCum += gtoDelta;
    if (gtoDelta > 0) gtoWins++;

    if (includeBestResponse) {
      const brDelta = heroIsP1
        ? simulateSingleHand(bestResponse, opponent, rngBr)
        : -simulateSingleHand(opponent, bestResponse, rngBr);
      brCum += brDelta;
    }

    if (i % stride === 0 || i === clampedHands) {
      points.push({
        hand: i,
        gtoCumProfit: gtoCum,
        gtoAvgEv: gtoCum / i,
        ...(includeBestResponse
          ? { brCumProfit: brCum, brAvgEv: brCum / i }
          : {}),
      });
    }
  }

  return {
    numHands: clampedHands,
    points,
    gtoTheoreticalEv: gtoBreakdown.average,
    gtoTheoreticalP1: gtoBreakdown.asP1,
    gtoTheoreticalP2: gtoBreakdown.asP2,
    gtoEmpiricalEv: gtoCum / clampedHands,
    gtoTotalProfit: gtoCum,
    gtoWins,
    brTheoreticalEv,
    brEmpiricalEv: includeBestResponse ? brCum / clampedHands : 0,
    brTotalProfit: includeBestResponse ? brCum : 0,
    exploitabilityGap: Math.max(0, brTheoreticalEv - gtoBreakdown.average),
    opponentExploitability,
  };
}

/**
 * Computes the exact Minimax Payoff Matrix across a set of strategies.
 * Each cell (i, j) is the exact symmetric EV (chips/hand) of row strategy i vs column strategy j.
 */
export function computeMinimaxMatrix(
  strategies: StrategyProfile[]
): MinimaxMatrixResult {
  const rows: MinimaxRow[] = strategies.map((rowStrat) => {
    const evAgainst = strategies.map((colStrat) =>
      computeSymmetricEv(rowStrat, colStrat)
    );
    const tableWorstCase = Math.min(...evAgainst);
    const globalWorstCase = -computeExploitability(rowStrat);
    return {
      strategy: rowStrat,
      evAgainst,
      tableWorstCase,
      globalWorstCase,
    };
  });

  const bestTableWorstCase = Math.max(...rows.map((r) => r.tableWorstCase));
  const bestGlobalWorstCase = Math.max(...rows.map((r) => r.globalWorstCase));

  return {
    strategies,
    rows,
    bestTableWorstCase,
    bestGlobalWorstCase,
  };
}

export type Slide4OpponentId =
  | 'gto'
  | 'calling_station'
  | 'over_folder'
  | 'best_response';

export interface P1SimPoint {
  hand: number;
  cumProfit: number;
  avgEv: number;
}

export interface P1SimulationResult {
  numHands: number;
  alpha: number;
  opponentId: Slide4OpponentId;
  p1Strategy: StrategyProfile;
  opponentStrategy: StrategyProfile;
  points: P1SimPoint[];
  theoreticalEv: number;
  nashReferenceEv: number;
  empiricalEv: number;
  totalProfit: number;
}

export const NASH_P1_VALUE = -1 / 18;

/**
 * Builds Player 1's strategy for Slide 4 where K always bets (100%), Q checks (100%)
 * and calls 2/3 after Check-Bet, and J bluffs with arbitrary probability alpha in [0, 1].
 * At alpha = 1/3, this is identically the zero-slowplay Nash Equilibrium.
 */
export function createP1BluffStrategy(alpha: number): StrategyProfile {
  const a = clamp01(alpha);
  const pct = (a * 100).toFixed(1).replace('.', ',');
  return {
    id: 'p1-custom-alpha',
    name: `Spieler 1 (Bluff α = ${pct}%)`,
    shortName: `P1 (α=${pct}%)`,
    description: `Spieler 1 setzt König immer (100 %), checkt Dame (Call 2/3 nach Check-Bet) und blufft Bube mit α = ${pct} %.`,
    badgeColor: 'emerald',
    p1Bet: { J: a, Q: 0, K: 1 },
    p1CallCB: { J: 0, Q: 2 / 3, K: 1 },
    p2BetAfterCheck: { J: 1 / 3, Q: 0, K: 1 },
    p2CallAfterBet: { J: 0, Q: 1 / 3, K: 1 },
  };
}

export const SLIDE4_OPPONENT_META: Record<
  Slide4OpponentId,
  { label: string; shortLabel: string; description: string }
> = {
  gto: {
    label: 'GTO-Gegner (optimal)',
    shortLabel: 'GTO (optimal)',
    description:
      'Spielt das eindeutige Nash-Gleichgewicht als Spieler 2 (Dame callt 1/3, Bube blufft nach Check 1/3). Hält Spieler 1 bei exakt −1/18.',
  },
  calling_station: {
    label: 'Calling Station (callt zu oft)',
    shortLabel: 'Calling Station',
    description:
      'Callt Bets fast immer mit Dame (90 %) und oft sogar mit Bube (35 %). Weniger Bluffen (α → 0 %) wird belohnt, zu viel Bluffen bestraft.',
  },
  over_folder: {
    label: 'Over-Folder (foldet zu oft)',
    shortLabel: 'Over-Folder',
    description:
      'Foldet Dame fast immer gegen Bets (callt nur 5 %). Häufigeres Bluffen (α → 100 %) beutet diese Ängstlichkeit profitabel aus.',
  },
  best_response: {
    label: 'Adaptiver Gegner (Best Response)',
    shortLabel: 'Adaptiv (Best Response)',
    description:
      'Passt sich mathematisch optimal an dein gewähltes α an: Bei α > 1/3 callt er Dame immer, bei α < 1/3 foldet er Dame immer → EV bricht bei jeder Abweichung ein!',
  },
};

export function getSlide4OpponentStrategy(
  opponentId: Slide4OpponentId,
  p1Strategy: StrategyProfile
): StrategyProfile {
  switch (opponentId) {
    case 'gto':
      return createGtoStrategy(1 / 3);
    case 'calling_station':
      return {
        id: 'slide4-calling-station',
        name: 'Calling Station',
        shortName: 'Calling Station',
        description: SLIDE4_OPPONENT_META.calling_station.description,
        badgeColor: 'amber',
        p1Bet: { J: 0, Q: 0, K: 0.7 },
        p1CallCB: { J: 0.35, Q: 0.9, K: 1 },
        p2BetAfterCheck: { J: 0, Q: 0, K: 0.85 },
        p2CallAfterBet: { J: 0.35, Q: 0.9, K: 1 },
      };
    case 'over_folder':
      return {
        id: 'slide4-over-folder',
        name: 'Over-Folder',
        shortName: 'Over-Folder',
        description: SLIDE4_OPPONENT_META.over_folder.description,
        badgeColor: 'sky',
        p1Bet: { J: 0, Q: 0, K: 0.75 },
        p1CallCB: { J: 0, Q: 0.05, K: 1 },
        p2BetAfterCheck: { J: 0, Q: 0, K: 0.8 },
        p2CallAfterBet: { J: 0, Q: 0.05, K: 1 },
      };
    case 'best_response':
      return computeBestResponse(p1Strategy, 1 / 3);
  }
}

/**
 * Runs a Monte-Carlo simulation strictly from Player 1's seat (so the Nash reference
 * is mu = -1/18 ≈ -0.0556 chips/hand) with dense early sampling to showcase early variance
 * and convergence via the Law of Large Numbers.
 */
export function runP1MonteCarlo(
  alpha: number,
  opponentId: Slide4OpponentId,
  numHands: number = 10000,
  seed: number = Date.now()
): P1SimulationResult {
  const clampedHands = Math.max(100, Math.min(50000, Math.floor(numHands)));
  const p1Strategy = createP1BluffStrategy(alpha);
  const opponentStrategy = getSlide4OpponentStrategy(opponentId, p1Strategy);
  const theoreticalEv = computeP1Ev(p1Strategy, opponentStrategy);
  const rng = createRng(seed);

  const sampleIndices = new Set<number>([
    1, 2, 3, 5, 8, 12, 18, 25, 35, 50, 75, 100, 150, 200, 300, 400, 500, 750,
    1000,
  ]);
  const stride = Math.max(1, Math.floor(clampedHands / 180));
  for (let i = stride; i <= clampedHands; i += stride) {
    sampleIndices.add(i);
  }
  sampleIndices.add(clampedHands);

  const points: P1SimPoint[] = [];
  let cum = 0;

  for (let i = 1; i <= clampedHands; i++) {
    cum += simulateSingleHand(p1Strategy, opponentStrategy, rng);
    if (sampleIndices.has(i)) {
      points.push({
        hand: i,
        cumProfit: cum,
        avgEv: cum / i,
      });
    }
  }

  return {
    numHands: clampedHands,
    alpha: clamp01(alpha),
    opponentId,
    p1Strategy,
    opponentStrategy,
    points,
    theoreticalEv,
    nashReferenceEv: NASH_P1_VALUE,
    empiricalEv: cum / clampedHands,
    totalProfit: cum,
  };
}
