import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
        actionLog: [],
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
          `Bot: ${ACTION_LABEL[decision.chosenAction]}`,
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
    }, 420);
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
      const nextLog = [...hand.actionLog, `Du: ${ACTION_LABEL[action]}`];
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

  const revealBotCard = hand.finished;

  const totalHands = records.length;
  const totalProfit = records.reduce((acc, r) => acc + r.humanDelta, 0);
  const botProfit = -totalProfit;
  const avgEv = totalHands > 0 ? totalProfit / totalHands : 0;

  const lastBotDecision =
    hand.botDecisions.length > 0
      ? hand.botDecisions[hand.botDecisions.length - 1]
      : null;

  const botActionBanner = useMemo(() => {
    if (botThinking) {
      return {
        text: 'GTO-Bot überlegt…',
        style: 'bg-white/15 text-white border border-white/25',
      };
    }
    if (!lastBotDecision) return null;
    switch (lastBotDecision.chosenAction) {
      case 'bet':
        return {
          text: 'GTO-Bot setzt (+1 Chip)',
          style: 'bg-amber-300 text-neutral-950 font-bold shadow-sm',
        };
      case 'call':
        return {
          text: 'GTO-Bot callt (+1 Chip)',
          style: 'bg-white text-neutral-900 font-bold shadow-sm',
        };
      case 'check':
        return {
          text: 'GTO-Bot checkt',
          style: 'bg-white text-neutral-900 font-bold shadow-sm',
        };
      case 'fold':
        return {
          text: 'GTO-Bot foldet',
          style: 'bg-rose-200 text-rose-950 font-bold shadow-sm',
        };
    }
  }, [botThinking, lastBotDecision]);

  const outcomeLine = useMemo(() => {
    if (!hand.finished) return '';
    const h = hand.history as TerminalHistory;
    if (hand.humanDelta > 0) {
      return isShowdown(h)
        ? `Du gewinnst den Showdown (+${hand.humanDelta})`
        : `Bot foldet (+${hand.humanDelta})`;
    }
    return isShowdown(h)
      ? `Bot gewinnt den Showdown (${hand.humanDelta})`
      : `Du foldest (${hand.humanDelta})`;
  }, [hand]);

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Compact Stats Bar */}
      <div className="bg-white border border-neutral-200 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <div className="text-xs text-neutral-500">Deine Chips</div>
            <div
              className={`text-lg font-semibold font-mono ${
                totalProfit > 0
                  ? 'text-emerald-700'
                  : totalProfit < 0
                  ? 'text-rose-600'
                  : 'text-neutral-900'
              }`}
            >
              {formatSigned(totalProfit)}
            </div>
          </div>

          <div className="h-7 w-px bg-neutral-200 hidden sm:block" />

          <div>
            <div className="text-xs text-neutral-500">Bot-Chips</div>
            <div
              className={`text-lg font-semibold font-mono ${
                botProfit > 0
                  ? 'text-emerald-700'
                  : botProfit < 0
                  ? 'text-rose-600'
                  : 'text-neutral-900'
              }`}
            >
              {formatSigned(botProfit)}
            </div>
          </div>

          <div className="h-7 w-px bg-neutral-200 hidden sm:block" />

          <div>
            <div className="text-xs text-neutral-500">Ø EV / Hand</div>
            <div className="text-lg font-semibold font-mono text-neutral-900">
              {totalHands > 0 ? formatSigned(avgEv, 3) : '0,000'}
            </div>
          </div>

          <div className="h-7 w-px bg-neutral-200 hidden sm:block" />

          <div>
            <div className="text-xs text-neutral-500">Hände</div>
            <div className="text-lg font-semibold font-mono text-neutral-900">
              {totalHands}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMathMode((v) => !v)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
              mathMode
                ? 'bg-neutral-900 text-white border-neutral-900'
                : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50'
            }`}
          >
            Mathe-Blick: {mathMode ? 'An' : 'Aus'}
          </button>

          {totalHands > 0 && (
            <button
              type="button"
              onClick={handleResetSession}
              className="text-xs text-neutral-500 hover:text-neutral-900 transition-colors"
            >
              Zurücksetzen
            </button>
          )}
        </div>
      </div>

      {/* Minimalist Table — vertical on mobile, 3-column horizontal on iPad 4:3 landscape */}
      <div className="felt-surface rounded-2xl p-5 md:p-6 text-white">
        <div className="flex items-center justify-between text-xs text-emerald-100/70 pb-3 border-b border-white/10">
          <span>Hand #{hand.handNumber}</span>
          <span>{hand.humanRole === 'P1' ? 'Du beginnst' : 'Bot beginnt'}</span>
        </div>

        <div className="py-4 md:py-5 flex flex-col md:grid md:grid-cols-[1fr_minmax(190px,auto)_1fr] items-center gap-5 md:gap-4">
          {/* Human (left on iPad landscape, bottom on phone) */}
          <div className="order-3 md:order-1 flex flex-col items-center gap-2.5">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-emerald-100/85 font-medium">
                Du · {hand.humanRole === 'P1' ? 'Spieler 1' : 'Spieler 2'}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-mono font-semibold border ${
                  totalProfit > 0
                    ? 'bg-emerald-400/20 text-emerald-100 border-emerald-300/40'
                    : totalProfit < 0
                    ? 'bg-rose-400/20 text-rose-100 border-rose-300/40'
                    : 'bg-black/20 text-white/90 border-white/15'
                }`}
              >
                {formatSigned(totalProfit)} Chips
              </span>
            </div>
            <PlayingCard
              card={humanCard}
              highlight={
                hand.finished
                  ? hand.humanDelta > 0
                    ? 'win'
                    : 'loss'
                  : 'none'
              }
            />
            <div className="hidden md:block min-h-[34px]" />
          </div>

          {/* Center Pot Chips & Status */}
          <div className="order-2 flex flex-col items-center justify-center gap-2.5 px-2">
            <PotChips count={pot} />
            <div className="min-h-[24px] text-center text-sm max-w-[230px]">
              {hand.finished ? (
                <span
                  className={`font-semibold ${
                    hand.humanDelta > 0 ? 'text-emerald-200' : 'text-rose-200'
                  }`}
                >
                  {outcomeLine}
                </span>
              ) : (
                <span className="text-emerald-100/80 text-xs leading-snug block">
                  {hand.actionLog.length > 0
                    ? hand.actionLog.join(' → ')
                    : 'Ante: je 1 Chip · Du bist am Zug'}
                </span>
              )}
            </div>
          </div>

          {/* Bot (right on iPad landscape, top on phone) */}
          <div className="order-1 md:order-3 flex flex-col items-center gap-2.5">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-emerald-100/85 font-medium">
                GTO-Bot · {botRole === 'P1' ? 'Spieler 1' : 'Spieler 2'}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-mono font-semibold border ${
                  botProfit > 0
                    ? 'bg-emerald-400/20 text-emerald-100 border-emerald-300/40'
                    : botProfit < 0
                    ? 'bg-rose-400/20 text-rose-100 border-rose-300/40'
                    : 'bg-black/20 text-white/90 border-white/15'
                }`}
              >
                {formatSigned(botProfit)} Chips
              </span>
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
            />

            {/* Prominent Bot Action Indicator */}
            <div className="min-h-[34px] flex items-center justify-center">
              {botActionBanner && (
                <span
                  className={`rounded-full px-4 py-1 text-sm whitespace-nowrap transition-all animate-deal ${botActionBanner.style}`}
                >
                  {botActionBanner.text}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Touch-friendly Action Buttons (44px+ height for iPad) */}
        <div className="pt-2 flex items-center justify-center gap-3 w-full max-w-sm mx-auto">
          {!hand.finished && legalActions ? (
            <>
              <button
                type="button"
                disabled={!isHumanTurn}
                onClick={() => handleHumanAction(legalActions[0])}
                className={`flex-1 min-h-[46px] rounded-xl px-4 py-2.5 text-sm sm:text-base font-medium transition-colors ${
                  isHumanTurn
                    ? 'bg-white/15 hover:bg-white/25 text-white border border-white/25'
                    : 'bg-white/5 text-white/35 border border-white/10 cursor-not-allowed'
                }`}
              >
                {ACTION_LABEL[legalActions[0]]}
              </button>
              <button
                type="button"
                disabled={!isHumanTurn}
                onClick={() => handleHumanAction(legalActions[1])}
                className={`flex-1 min-h-[46px] rounded-xl px-4 py-2.5 text-sm sm:text-base font-semibold transition-colors ${
                  isHumanTurn
                    ? 'bg-white text-neutral-900 hover:bg-neutral-100'
                    : 'bg-white/20 text-white/40 cursor-not-allowed'
                }`}
              >
                {ACTION_LABEL[legalActions[1]]}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleNextHand}
              className="w-full min-h-[46px] rounded-xl bg-white text-neutral-900 hover:bg-neutral-100 font-semibold text-sm sm:text-base px-6 py-2.5 transition-colors"
            >
              Nächste Hand
            </button>
          )}
        </div>
      </div>

      {/* Simple "Mathe-Blick" Analysis */}
      {mathMode && hand.finished && (
        <div className="bg-white border border-neutral-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between text-sm font-semibold text-neutral-900">
            <span>Mathe-Blick · Hand #{hand.handNumber}</span>
            <span className="font-mono text-xs font-normal text-neutral-500">
              Du: {CARD_NAME_DE[humanCard]} ({humanCard}) · Bot: {CARD_NAME_DE[botCard]} ({botCard})
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 border-t border-neutral-100">
            <div className="space-y-2">
              <div className="text-xs font-medium text-neutral-500">
                Bot-Strategie (GTO, α = {(gtoAlpha * 100).toFixed(1).replace('.', ',')}%)
              </div>
              {hand.botDecisions.length === 0 ? (
                <p className="text-xs text-neutral-600">
                  Keine Bot-Entscheidung in dieser Hand.
                </p>
              ) : (
                hand.botDecisions.map((d, i) => (
                  <div key={i} className="space-y-1">
                    <div className="text-xs font-mono text-neutral-700">
                      {d.formulaLabel}
                    </div>
                    <p className="text-xs text-neutral-600 leading-relaxed">
                      {d.explanation}
                    </p>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-neutral-500">
                Deine Züge
              </div>
              {hand.humanEvaluations.map((ev, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-neutral-800">
                      {ACTION_LABEL[ev.chosenAction]} mit {CARD_NAME_DE[ev.card]}
                    </span>
                    <span
                      className={`font-mono ${
                        ev.verdict === 'optimal'
                          ? 'text-emerald-700'
                          : ev.verdict === 'indifferent'
                          ? 'text-neutral-600'
                          : 'text-rose-600'
                      }`}
                    >
                      {ev.verdict === 'optimal'
                        ? 'Optimal'
                        : ev.verdict === 'indifferent'
                        ? 'Indifferent'
                        : `−${ev.evLoss.toFixed(2).replace('.', ',')} EV`}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    {ev.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Minimal History Toggle */}
      {records.length > 0 && (
        <div className="flex flex-col gap-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowHistory((v) => !v)}
              className="text-xs text-neutral-500 hover:text-neutral-900 transition-colors"
            >
              {showHistory ? 'Verlauf ausblenden' : `Verlauf anzeigen (${records.length})`}
            </button>
          </div>

          {showHistory && (
            <div className="bg-white border border-neutral-200 rounded-xl p-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-neutral-500 border-b border-neutral-200">
                  <tr>
                    <th className="py-2 pr-3 font-medium">#</th>
                    <th className="py-2 pr-3 font-medium">Rolle</th>
                    <th className="py-2 pr-3 font-medium">Du</th>
                    <th className="py-2 pr-3 font-medium">Bot</th>
                    <th className="py-2 pr-3 font-medium">Folge</th>
                    <th className="py-2 text-right font-medium">Ergebnis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 font-mono">
                  {records.slice(0, 15).map((r) => (
                    <tr key={r.handNumber} className="text-neutral-700">
                      <td className="py-2 pr-3 text-neutral-400">#{r.handNumber}</td>
                      <td className="py-2 pr-3 font-sans">{r.humanRole}</td>
                      <td className="py-2 pr-3">{r.humanCard}</td>
                      <td className="py-2 pr-3">{r.botCard}</td>
                      <td className="py-2 pr-3 text-neutral-500">{r.history}</td>
                      <td
                        className={`py-2 text-right font-semibold ${
                          r.humanDelta > 0 ? 'text-emerald-700' : 'text-rose-600'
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

const PotChips: React.FC<{ count: number }> = ({ count }) => {
  const chips = Array.from({ length: count });

  return (
    <div
      className="inline-flex items-center gap-2.5 rounded-full bg-black/20 border border-white/10 px-3.5 py-1.5"
      aria-label={`Pot: ${count} Chips`}
    >
      <div className="flex items-center -space-x-2">
        {chips.map((_, idx) => (
          <svg
            key={idx}
            viewBox="0 0 36 36"
            className="w-7 h-7 drop-shadow-sm shrink-0"
            aria-hidden="true"
          >
            {/* Outer chip body */}
            <circle cx="18" cy="18" r="16" fill="#b91c1c" stroke="#f5f5f4" strokeWidth="2.5" />
            {/* Classic edge spots */}
            <circle
              cx="18"
              cy="18"
              r="14.75"
              fill="none"
              stroke="#b91c1c"
              strokeWidth="2.5"
              strokeDasharray="4.5 3.2"
            />
            {/* Inner ring */}
            <circle
              cx="18"
              cy="18"
              r="10.5"
              fill="#991b1b"
              stroke="#fecaca"
              strokeWidth="1"
              strokeOpacity="0.65"
            />
            {/* Center value */}
            <text
              x="18"
              y="21.5"
              textAnchor="middle"
              className="fill-white text-[10px] font-mono font-bold"
            >
              1
            </text>
          </svg>
        ))}
      </div>
      <span className="text-xs font-mono font-semibold text-white/95 pr-0.5">
        Pot: {count}
      </span>
    </div>
  );
};
