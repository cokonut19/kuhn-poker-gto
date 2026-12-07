import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Brain,
  ChevronDown,
  ChevronUp,
  Coins,
  Eye,
  EyeOff,
  History as HistoryIcon,
  RotateCcw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import type {
  Action,
  BotDecisionDetail,
  Card,
  History,
  HumanMoveEvaluation,
  NonTerminalHistory,
  PlayedHandRecord,
  PlayerRole,
  TerminalHistory,
} from '../engine/types';
import {
  CARD_NAME_DE,
  applyAction,
  createGtoStrategy,
  dealCards,
  evaluateHumanMove,
  getActingPlayer,
  getLegalActions,
  getP1TerminalPayoff,
  getPotSize,
  isShowdown,
  isTerminalHistory,
  sampleBotAction,
} from '../engine/kuhn';
import { PlayingCard } from './PlayingCard';

interface ActiveHandState {
  handNumber: number;
  humanRole: PlayerRole;
  p1Card: Card;
  p2Card: Card;
  history: History;
  botDecisions: BotDecisionDetail[];
  humanEvaluations: HumanMoveEvaluation[];
  actionLog: string[];
  finished: boolean;
  humanDelta: number;
}

interface PlayTabProps {
  gtoAlpha: number;
}

const ACTION_LABEL: Record<Action, string> = {
  check: 'Check',
  bet: 'Bet (+1)',
  call: 'Call (+1)',
  fold: 'Fold',
};

function formatSigned(n: number, decimals = 0): string {
  const fixed = decimals > 0 ? n.toFixed(decimals) : String(Math.round(n));
  return `${n > 0 ? '+' : ''}${fixed.replace('.', ',')}`;
}

export const PlayTab: React.FC<PlayTabProps> = ({ gtoAlpha }) => {
  const gtoBot = useMemo(() => createGtoStrategy(gtoAlpha), [gtoAlpha]);

  const [mathMode, setMathMode] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [botThinking, setBotThinking] = useState(false);
  const [records, setRecords] = useState<PlayedHandRecord[]>([]);

  const startNewHand = useCallback(
    (nextHandNumber: number): ActiveHandState => {
      const humanRole: PlayerRole = nextHandNumber % 2 === 1 ? 'P1' : 'P2';
      const [p1Card, p2Card] = dealCards();
      return {
        handNumber: nextHandNumber,
        humanRole,
        p1Card,
        p2Card,
        history: '',
        botDecisions: [],
        humanEvaluations: [],
        actionLog: ['Beide zahlen 1 Chip Ante (Pot: 2)'],
        finished: false,
        humanDelta: 0,
      };
    },
    []
  );

  const [hand, setHand] = useState<ActiveHandState>(() => startNewHand(1));
  const botTimerRef = useRef<number | null>(null);

  const clearBotTimer = () => {
    if (botTimerRef.current !== null) {
      window.clearTimeout(botTimerRef.current);
      botTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearBotTimer();
  }, []);

  // Automatically trigger bot move whenever it is the bot's turn
  useEffect(() => {
    if (hand.finished || isTerminalHistory(hand.history)) return;
    const acting = getActingPlayer(hand.history);
    if (acting === hand.humanRole) return;

    setBotThinking(true);
    clearBotTimer();

    botTimerRef.current = window.setTimeout(() => {
      setBotThinking(false);
      setHand((prev) => {
        if (prev.finished || isTerminalHistory(prev.history)) return prev;
        const currentActing = getActingPlayer(prev.history);
        if (currentActing === prev.humanRole) return prev;

        const botCard = prev.humanRole === 'P1' ? prev.p2Card : prev.p1Card;
        const decision = sampleBotAction(gtoBot, prev.history, botCard, gtoAlpha);
        const nextHistory = applyAction(prev.history, decision.chosenAction);
        const nextLog = [
          ...prev.actionLog,
          `GTO-Bot wählt ${ACTION_LABEL[decision.chosenAction]}`,
        ];
        const nextBotDecisions = [...prev.botDecisions, decision];

        if (isTerminalHistory(nextHistory)) {
          const p1Payoff = getP1TerminalPayoff(prev.p1Card, prev.p2Card, nextHistory);
          const humanDelta = prev.humanRole === 'P1' ? p1Payoff : -p1Payoff;
          const record: PlayedHandRecord = {
            handNumber: prev.handNumber,
            humanRole: prev.humanRole,
            humanCard: prev.humanRole === 'P1' ? prev.p1Card : prev.p2Card,
            botCard,
            history: nextHistory,
            pot: getPotSize(nextHistory),
            humanDelta,
            showdown: isShowdown(nextHistory),
            botDecisions: nextBotDecisions,
            humanEvaluations: prev.humanEvaluations,
          };
          setRecords((old) => [record, ...old]);
          return {
            ...prev,
            history: nextHistory,
            botDecisions: nextBotDecisions,
            actionLog: nextLog,
            finished: true,
            humanDelta,
          };
        }

        return {
          ...prev,
          history: nextHistory,
          botDecisions: nextBotDecisions,
          actionLog: nextLog,
        };
      });
    }, 440);
  }, [hand.finished, hand.history, hand.humanRole, gtoBot, gtoAlpha]);

  const handleHumanAction = useCallback(
    (action: Action) => {
      if (hand.finished || botThinking || isTerminalHistory(hand.history)) return;
      const acting = getActingPlayer(hand.history);
      if (acting !== hand.humanRole) return;

      const humanCard = hand.humanRole === 'P1' ? hand.p1Card : hand.p2Card;
      const botCard = hand.humanRole === 'P1' ? hand.p2Card : hand.p1Card;

      const evaluation = evaluateHumanMove(
        gtoBot,
        hand.history as NonTerminalHistory,
        humanCard,
        action,
        gtoAlpha
      );
      const nextHistory = applyAction(hand.history, action);
      const nextLog = [...hand.actionLog, `Du wählst ${ACTION_LABEL[action]}`];
      const nextEvals = [...hand.humanEvaluations, evaluation];

      if (isTerminalHistory(nextHistory)) {
        const p1Payoff = getP1TerminalPayoff(hand.p1Card, hand.p2Card, nextHistory);
        const humanDelta = hand.humanRole === 'P1' ? p1Payoff : -p1Payoff;
        const record: PlayedHandRecord = {
          handNumber: hand.handNumber,
          humanRole: hand.humanRole,
          humanCard,
          botCard,
          history: nextHistory,
          pot: getPotSize(nextHistory),
          humanDelta,
          showdown: isShowdown(nextHistory),
          botDecisions: hand.botDecisions,
          humanEvaluations: nextEvals,
        };
        setRecords((old) => [record, ...old]);
        setHand({
          ...hand,
          history: nextHistory,
          humanEvaluations: nextEvals,
          actionLog: nextLog,
          finished: true,
          humanDelta,
        });
      } else {
        setHand({
          ...hand,
          history: nextHistory,
          humanEvaluations: nextEvals,
          actionLog: nextLog,
        });
      }
    },
    [hand, botThinking, gtoBot, gtoAlpha]
  );

  const handleNextHand = useCallback(() => {
    clearBotTimer();
    setBotThinking(false);
    setHand((prev) => startNewHand(prev.handNumber + 1));
  }, [startNewHand]);

  const handleResetSession = () => {
    clearBotTimer();
    setBotThinking(false);
    setRecords([]);
    setHand(startNewHand(1));
  };

  // Keyboard shortcuts for smooth live demo
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (hand.finished && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        handleNextHand();
        return;
      }
      if (!hand.finished && !botThinking && !isTerminalHistory(hand.history)) {
        const acting = getActingPlayer(hand.history);
        if (acting !== hand.humanRole) return;
        const [passive, aggressive] = getLegalActions(hand.history);
        if (e.key === '1') handleHumanAction(passive);
        if (e.key === '2') handleHumanAction(aggressive);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hand, botThinking, handleHumanAction, handleNextHand]);

  const humanCard = hand.humanRole === 'P1' ? hand.p1Card : hand.p2Card;
  const botCard = hand.humanRole === 'P1' ? hand.p2Card : hand.p1Card;
  const botRole: PlayerRole = hand.humanRole === 'P1' ? 'P2' : 'P1';
  const pot = getPotSize(hand.history);

  const isHumanTurn =
    !hand.finished &&
    !botThinking &&
    !isTerminalHistory(hand.history) &&
    getActingPlayer(hand.history) === hand.humanRole;

  const legalActions = !isTerminalHistory(hand.history)
    ? getLegalActions(hand.history)
    : null;

  const revealBotCard =
    hand.finished &&
    (isShowdown(hand.history as TerminalHistory) || mathMode);

  // Session statistics
  const totalHands = records.length;
  const totalProfit = records.reduce((acc, r) => acc + r.humanDelta, 0);
  const avgEv = totalHands > 0 ? totalProfit / totalHands : 0;
  const wins = records.filter((r) => r.humanDelta > 0).length;
  const totalEvLoss = records.reduce(
    (acc, r) => acc + r.humanEvaluations.reduce((s, ev) => s + ev.evLoss, 0),
    0
  );

  // Sparkline points (chronological)
  const sparkPoints = useMemo(() => {
    const chrono = [...records].reverse();
    let cum = 0;
    const pts = [0];
    for (const r of chrono) {
      cum += r.humanDelta;
      pts.push(cum);
    }
    return pts;
  }, [records]);

  const outcomeHeadline = useMemo(() => {
    if (!hand.finished) return '';
    const h = hand.history as TerminalHistory;
    if (hand.humanDelta > 0) {
      return isShowdown(h)
        ? `Showdown gewonnen! (+${hand.humanDelta} ${hand.humanDelta === 1 ? 'Chip' : 'Chips'})`
        : `Bot foldet — Du gewinnst den Pot! (+${hand.humanDelta} Chip)`;
    }
    return isShowdown(h)
      ? `Bot gewinnt den Showdown (${hand.humanDelta} ${hand.humanDelta === -1 ? 'Chip' : 'Chips'})`
      : `Du foldest — Bot nimmt den Pot (${hand.humanDelta} Chip)`;
  }, [hand]);

  const wasBotBluff =
    hand.finished &&
    botCard === 'J' &&
    hand.botDecisions.some((d) => d.chosenAction === 'bet');

  return (
    <div className="space-y-5">
      {/* Compact KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-slate-900/80 border border-slate-800/90 px-4 py-3.5">
          <div className="text-xs font-medium text-slate-400">Deine Bilanz</div>
          <div
            className={`mt-1 text-2xl font-bold font-mono ${
              totalProfit > 0
                ? 'text-emerald-400'
                : totalProfit < 0
                ? 'text-rose-400'
                : 'text-slate-100'
            }`}
          >
            {formatSigned(totalProfit)} <span className="text-sm font-sans font-normal text-slate-400">Chips</span>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900/80 border border-slate-800/90 px-4 py-3.5">
          <div className="text-xs font-medium text-slate-400">Dein Ø EV / Hand</div>
          <div
            className={`mt-1 text-2xl font-bold font-mono ${
              avgEv > 0.001
                ? 'text-emerald-400'
                : avgEv < -0.001
                ? 'text-rose-400'
                : 'text-slate-100'
            }`}
          >
            {totalHands > 0 ? formatSigned(avgEv, 3) : '0,000'}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            GTO-Limit gegen Mensch: ≤ 0,000
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900/80 border border-slate-800/90 px-4 py-3.5">
          <div className="text-xs font-medium text-slate-400">Gespielte Hände</div>
          <div className="mt-1 text-2xl font-bold font-mono text-slate-100">
            {totalHands}
            {totalHands > 0 && (
              <span className="ml-2 text-xs font-sans font-medium text-slate-400">
                ({Math.round((wins / totalHands) * 100)}% gewonnen)
              </span>
            )}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Position wechselt jede Hand
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900/80 border border-slate-800/90 px-4 py-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Mathe-Blick</span>
            <button
              type="button"
              onClick={() => setMathMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                mathMode
                  ? 'bg-amber-400/20 text-amber-300 border border-amber-400/50 shadow-[0_0_16px_rgba(251,191,36,0.2)]'
                  : 'bg-slate-800 text-slate-300 border border-slate-700 hover:border-slate-600'
              }`}
            >
              {mathMode ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              {mathMode ? 'AN' : 'AUS'}
            </button>
          </div>
          <div className="text-[11px] text-slate-400 mt-1.5">
            {mathMode
              ? `EV-Fehler gesamt: −${totalEvLoss.toFixed(2).replace('.', ',')} Chips`
              : 'Zeigt Bot-Wahrscheinlichkeiten & Zug-Bewertung'}
          </div>
        </div>
      </div>

      {/* Main Felt Table */}
      <div className="felt-surface relative rounded-3xl border border-amber-400/25 p-5 sm:p-8 overflow-hidden">
        {/* Decorative inner felt ring */}
        <div className="pointer-events-none absolute inset-3 sm:inset-5 rounded-[20px] border border-emerald-200/10" />

        {/* Table Header */}
        <div className="relative flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/70 border border-emerald-400/30 px-3 py-1 text-xs font-semibold text-emerald-300">
              <Brain className="w-3.5 h-3.5" />
              Hand #{hand.handNumber}
            </span>
            <span className="text-xs text-emerald-100/70 hidden sm:inline">
              GTO-Bot (α = {(gtoAlpha * 100).toFixed(1).replace('.', ',')}%)
            </span>
          </div>

          <button
            type="button"
            onClick={handleResetSession}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950/60 hover:bg-slate-950/85 border border-white/10 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Session zurücksetzen
          </button>
        </div>

        {/* Table Body: Bot -> Center Pot -> Human */}
        <div className="relative py-6 sm:py-8 flex flex-col items-center gap-6">
          {/* Bot Area */}
          <div className="flex flex-col items-center gap-2.5">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-white">GTO-Bot</span>
              <span className="rounded-full bg-slate-950/70 border border-white/15 px-2.5 py-0.5 text-[11px] font-medium text-amber-200">
                {botRole === 'P1' ? 'Spieler 1 · Anspieler' : 'Spieler 2 · Nachspieler'}
              </span>
              {botThinking && (
                <span className="inline-flex items-center gap-1 text-xs text-emerald-300 animate-pulse">
                  <Sparkles className="w-3.5 h-3.5" />
                  rechnet…
                </span>
              )}
            </div>

            <PlayingCard
              card={botCard}
              hidden={!revealBotCard}
              highlight={
                hand.finished
                  ? hand.humanDelta < 0
                    ? 'win'
                    : 'loss'
                  : 'none'
              }
              size="md"
            />

            {hand.finished && wasBotBluff && revealBotCard && (
              <span className="rounded-full bg-amber-400/20 border border-amber-400/50 px-3 py-0.5 text-xs font-semibold text-amber-200">
                Bluff mit Bube aufgedeckt!
              </span>
            )}
          </div>

          {/* Center Pot & Action Feed */}
          <div className="w-full max-w-md flex flex-col items-center gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-950/85 border border-amber-400/40 px-5 py-2 shadow-lg">
              <Coins className="w-4 h-4 text-amber-400" />
              <span className="text-sm font-semibold text-slate-200">Pot:</span>
              <span className="font-mono text-lg font-bold text-amber-300">
                {pot} Chips
              </span>
            </div>

            {/* Action trace */}
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {hand.actionLog.map((entry, i) => (
                <span
                  key={i}
                  className="rounded-md bg-slate-950/55 border border-white/10 px-2.5 py-1 text-xs text-emerald-50/90"
                >
                  {entry}
                </span>
              ))}
            </div>

            {/* Result Banner */}
            {hand.finished && (
              <div
                className={`mt-1 w-full rounded-xl border px-4 py-2.5 text-center text-sm font-semibold ${
                  hand.humanDelta > 0
                    ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                    : 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                }`}
              >
                {outcomeHeadline}
              </div>
            )}
          </div>

          {/* Human Area */}
          <div className="flex flex-col items-center gap-3 w-full">
            <PlayingCard
              card={humanCard}
              highlight={
                hand.finished
                  ? hand.humanDelta > 0
                    ? 'win'
                    : 'loss'
                  : 'none'
              }
              size="md"
            />

            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-white">Du</span>
              <span className="rounded-full bg-slate-950/70 border border-white/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-200">
                {hand.humanRole === 'P1'
                  ? 'Spieler 1 · Anspieler'
                  : 'Spieler 2 · Nachspieler'}
              </span>
            </div>

            {/* Action Buttons */}
            <div className="mt-1 flex flex-wrap items-center justify-center gap-3 w-full max-w-md">
              {!hand.finished && legalActions ? (
                <>
                  <button
                    type="button"
                    disabled={!isHumanTurn}
                    onClick={() => handleHumanAction(legalActions[0])}
                    className={`flex-1 min-w-[140px] rounded-xl px-5 py-3.5 text-base font-bold transition-all border ${
                      isHumanTurn
                        ? legalActions[0] === 'fold'
                          ? 'bg-rose-600/90 hover:bg-rose-500 border-rose-400/50 text-white shadow-lg active:scale-[0.98]'
                          : 'bg-slate-900/90 hover:bg-slate-800 border-slate-600 text-white shadow-lg active:scale-[0.98]'
                        : 'bg-slate-900/40 border-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {ACTION_LABEL[legalActions[0]]}
                    <span className="ml-2 text-xs font-mono opacity-60 hidden sm:inline">
                      [1]
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={!isHumanTurn}
                    onClick={() => handleHumanAction(legalActions[1])}
                    className={`flex-1 min-w-[140px] rounded-xl px-5 py-3.5 text-base font-bold transition-all border ${
                      isHumanTurn
                        ? 'bg-gradient-to-b from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 border-amber-300 text-slate-950 shadow-[0_6px_22px_rgba(245,158,11,0.35)] active:scale-[0.98]'
                        : 'bg-slate-900/40 border-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {ACTION_LABEL[legalActions[1]]}
                    <span className="ml-2 text-xs font-mono opacity-60 hidden sm:inline">
                      [2]
                    </span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleNextHand}
                  className="w-full sm:w-auto min-w-[220px] rounded-xl bg-gradient-to-b from-emerald-400 to-emerald-500 hover:from-emerald-300 hover:to-emerald-400 text-slate-950 font-bold text-base px-8 py-3.5 shadow-[0_8px_24px_rgba(16,185,129,0.35)] transition active:scale-[0.98]"
                >
                  Nächste Hand austeilen
                  <span className="ml-2 text-xs font-mono opacity-70 hidden sm:inline">
                    [Leertaste]
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Toggleable "Mathe-Blick" Analysis Panel */}
      {mathMode && hand.finished && (
        <div className="rounded-2xl bg-slate-900/90 border border-amber-400/35 p-5 space-y-4 animate-deal">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-amber-300 flex items-center gap-2">
              <Eye className="w-4 h-4" />
              Mathe-Blick · Hand #{hand.handNumber}
            </h3>
            <span className="text-xs font-mono text-slate-400">
              Du: {CARD_NAME_DE[humanCard]} ({humanCard}) · Bot: {CARD_NAME_DE[botCard]} ({botCard})
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Bot Decision Breakdown */}
            <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                Entscheidung des GTO-Bots
              </div>
              {hand.botDecisions.length === 0 ? (
                <p className="text-sm text-slate-400">
                  Der Bot musste in dieser Hand keine Entscheidung treffen.
                </p>
              ) : (
                hand.botDecisions.map((d, idx) => (
                  <div key={idx} className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-amber-200">{d.formulaLabel}</span>
                      <span className="text-slate-400 font-mono">
                        u = {d.roll.toFixed(2)}
                      </span>
                    </div>
                    {/* Probability split bar */}
                    <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden flex">
                      <div
                        className="bg-slate-500 transition-all"
                        style={{ width: `${d.passiveProb * 100}%` }}
                        title={`${ACTION_LABEL[d.passiveAction]}: ${(d.passiveProb * 100).toFixed(1)}%`}
                      />
                      <div
                        className="bg-emerald-400 transition-all"
                        style={{ width: `${d.aggressiveProb * 100}%` }}
                        title={`${ACTION_LABEL[d.aggressiveAction]}: ${(d.aggressiveProb * 100).toFixed(1)}%`}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                      <span>
                        {ACTION_LABEL[d.passiveAction]}: {(d.passiveProb * 100).toFixed(1)}%
                      </span>
                      <span>
                        {ACTION_LABEL[d.aggressiveAction]}: {(d.aggressiveProb * 100).toFixed(1)}%
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {d.explanation}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Human Move Evaluation */}
            <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                Bewertung deiner Züge (gegen GTO)
              </div>
              {hand.humanEvaluations.map((ev, idx) => (
                <div
                  key={idx}
                  className="rounded-lg bg-slate-900/90 border border-slate-800 p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-200">
                      Zug {idx + 1}: {ACTION_LABEL[ev.chosenAction]} mit{' '}
                      {CARD_NAME_DE[ev.card]} ({ev.card})
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        ev.verdict === 'optimal'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : ev.verdict === 'indifferent'
                          ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      }`}
                    >
                      {ev.verdict === 'optimal'
                        ? 'Optimal'
                        : ev.verdict === 'indifferent'
                        ? 'Indifferent'
                        : `−${ev.evLoss.toFixed(2).replace('.', ',')} EV`}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {ev.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Session Mini-Chart + Collapsible Hand Log */}
      {records.length > 0 && (
        <div className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              Dein Session-Verlauf ({records.length}{' '}
              {records.length === 1 ? 'Hand' : 'Hände'})
            </div>

            <button
              type="button"
              onClick={() => setShowHistory((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition"
            >
              <HistoryIcon className="w-3.5 h-3.5" />
              Handverlauf {showHistory ? 'ausblenden' : 'anzeigen'}
              {showHistory ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {/* Crisp Sparkline */}
          <SessionSparkline values={sparkPoints} />

          {showHistory && (
            <div className="overflow-x-auto pt-2 border-t border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-2 pr-3">#</th>
                    <th className="py-2 pr-3">Position</th>
                    <th className="py-2 pr-3">Deine Karte</th>
                    <th className="py-2 pr-3">Bot-Karte</th>
                    <th className="py-2 pr-3">Verlauf</th>
                    <th className="py-2 text-right">Ergebnis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 font-mono">
                  {records.slice(0, 15).map((r) => (
                    <tr key={r.handNumber} className="text-slate-300">
                      <td className="py-2 pr-3 text-slate-500">#{r.handNumber}</td>
                      <td className="py-2 pr-3 font-sans">{r.humanRole}</td>
                      <td className="py-2 pr-3">
                        {r.humanCard} ({CARD_NAME_DE[r.humanCard]})
                      </td>
                      <td className="py-2 pr-3">
                        {r.showdown || mathMode
                          ? `${r.botCard} (${CARD_NAME_DE[r.botCard]})`
                          : 'Verdeckt'}
                      </td>
                      <td className="py-2 pr-3 text-slate-400">{r.history}</td>
                      <td
                        className={`py-2 text-right font-semibold ${
                          r.humanDelta > 0 ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {formatSigned(r.humanDelta)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const SessionSparkline: React.FC<{ values: number[] }> = ({ values }) => {
  const width = 640;
  const height = 84;
  const padX = 10;
  const padY = 10;
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const span = Math.max(2, max - min);

  const x = (i: number) =>
    padX + (values.length > 1 ? (i / (values.length - 1)) * (width - padX * 2) : 0);
  const y = (v: number) => padY + ((max - v) / span) * (height - padY * 2);

  const path = values
    .map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`)
    .join(' ');
  const zeroY = y(0);
  const latest = values[values.length - 1];

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-20">
      <line
        x1={padX}
        x2={width - padX}
        y1={zeroY}
        y2={zeroY}
        stroke="rgba(148,163,184,0.28)"
        strokeDasharray="4 4"
      />
      <path
        d={path}
        fill="none"
        stroke={latest >= 0 ? '#34d399' : '#fb7185'}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx={x(values.length - 1)}
        cy={y(latest)}
        r="4"
        fill={latest >= 0 ? '#34d399' : '#fb7185'}
      />
    </svg>
  );
};
