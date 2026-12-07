export type Card = 'J' | 'Q' | 'K';

export type PlayerRole = 'P1' | 'P2';

export type Action = 'check' | 'bet' | 'call' | 'fold';

/**
 * Compact history encoding:
 * ''    -> root (P1 to act: check / bet)
 * 'C'   -> P1 checked (P2 to act: check / bet)
 * 'B'   -> P1 bet (P2 to act: fold / call)
 * 'CB'  -> P1 checked, P2 bet (P1 to act: fold / call)
 * Terminal histories: 'CC', 'CBF', 'CBC', 'BF', 'BC'
 */
export type History = '' | 'C' | 'B' | 'CB' | 'CC' | 'CBF' | 'CBC' | 'BF' | 'BC';
export type NonTerminalHistory = '' | 'C' | 'B' | 'CB';
export type TerminalHistory = 'CC' | 'CBF' | 'CBC' | 'BF' | 'BC';

export interface StrategyProfile {
  id: string;
  name: string;
  shortName: string;
  description: string;
  badgeColor: string;
  /** P1 at root '': probability of betting (vs checking) */
  p1Bet: Record<Card, number>;
  /** P1 at 'CB': probability of calling P2's bet (vs folding) */
  p1CallCB: Record<Card, number>;
  /** P2 at 'C': probability of betting after P1 checks (vs checking back) */
  p2BetAfterCheck: Record<Card, number>;
  /** P2 at 'B': probability of calling P1's bet (vs folding) */
  p2CallAfterBet: Record<Card, number>;
}

export interface CustomOpponentParams {
  /** Bluff frequency with J (0..1) */
  bluffRate: number;
  /** Value bet frequency with K (0..1) */
  valueBetRate: number;
  /** Bet/bluff frequency with Q (0..1) */
  queenBetRate: number;
  /** Call frequency with Q facing a bet (0..1) */
  queenCallRate: number;
  /** Hero-call frequency with J facing a bet (0..1) */
  jackCallRate: number;
}

export interface BotDecisionDetail {
  role: PlayerRole;
  history: NonTerminalHistory;
  card: Card;
  chosenAction: Action;
  aggressiveAction: Action;
  passiveAction: Action;
  aggressiveProb: number;
  passiveProb: number;
  roll: number;
  formulaLabel: string;
  explanation: string;
}

export interface HumanMoveEvaluation {
  role: PlayerRole;
  history: NonTerminalHistory;
  card: Card;
  chosenAction: Action;
  alternativeAction: Action;
  chosenEv: number;
  alternativeEv: number;
  optimalEv: number;
  evLoss: number;
  gtoProbForChosen: number;
  verdict: 'optimal' | 'indifferent' | 'suboptimal';
  explanation: string;
}

export interface PlayedHandRecord {
  handNumber: number;
  humanRole: PlayerRole;
  humanCard: Card;
  botCard: Card;
  history: TerminalHistory;
  pot: number;
  humanDelta: number;
  showdown: boolean;
  botDecisions: BotDecisionDetail[];
  humanEvaluations: HumanMoveEvaluation[];
}

export interface SimulationPoint {
  hand: number;
  gtoCumProfit: number;
  gtoAvgEv: number;
  brCumProfit?: number;
  brAvgEv?: number;
}

export interface SimulationSummary {
  numHands: number;
  points: SimulationPoint[];
  gtoTheoreticalEv: number;
  gtoTheoreticalP1: number;
  gtoTheoreticalP2: number;
  gtoEmpiricalEv: number;
  gtoTotalProfit: number;
  gtoWins: number;
  brTheoreticalEv: number;
  brEmpiricalEv: number;
  brTotalProfit: number;
  exploitabilityGap: number;
  opponentExploitability: number;
}

export interface MinimaxRow {
  strategy: StrategyProfile;
  /** Exact symmetric EV against each column strategy */
  evAgainst: number[];
  /** Minimum EV across the table's opponent pool */
  tableWorstCase: number;
  /** Exact worst-case EV against the mathematical Best Response (-exploitability) */
  globalWorstCase: number;
}

export interface MinimaxMatrixResult {
  strategies: StrategyProfile[];
  rows: MinimaxRow[];
  bestTableWorstCase: number;
  bestGlobalWorstCase: number;
}
