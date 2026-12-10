import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
} from '../../engine/kuhn';
import type {
  Action,
  BotDecisionDetail,
  Card,
  History,
  HumanMoveEvaluation,
  NonTerminalHistory,
  PlayedHandRecord,
  PlayerRole,
} from '../../engine/types';
import { PlayingCard } from '../../components/PlayingCard';
import { SlideFrame } from '../SlidePrimitives';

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

const GTO_ALPHA = 1 / 3;

const ACTION_LABEL: Record<Action, string> = {
  check: 'Check',
  bet: 'Bet (+1)',
  call: 'Call (+1)',
  fold: 'Fold',
};

function formatSigned(n: number): string {
  const rounded = Math.round(n);
  return rounded > 0 ? `+${rounded}` : `${rounded}`;
}

function createInitialHand(handNumber: number): ActiveHandState {
  const humanRole: PlayerRole = handNumber % 2 === 1 ? 'P1' : 'P2';
  const [p1Card, p2Card] = dealCards();
  return {
    handNumber,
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
}

export const Slide14LiveBot: React.FC<{ step: number }> = () => {
  const gtoBot = useMemo(() => createGtoStrategy(GTO_ALPHA), []);

  const [hand, setHand] = useState<ActiveHandState>(() => createInitialHand(1));
  const [records, setRecords] = useState<PlayedHandRecord[]>([]);
  const [botThinking, setBotThinking] = useState<boolean>(false);
  const [mathOpen, setMathOpen] = useState<boolean>(true);
  const botTimerRef = useRef<number | null>(null);
  const recordedHandNumRef = useRef<number>(0);

  const clearBotTimer = useCallback(() => {
    if (botTimerRef.current !== null) {
      window.clearTimeout(botTimerRef.current);
      botTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearBotTimer, [clearBotTimer]);

  // Record finished hands safely outside state updater (StrictMode-safe)
  useEffect(() => {
    if (!hand.finished || !isTerminalHistory(hand.history)) return;
    if (recordedHandNumRef.current === hand.handNumber) return;
    recordedHandNumRef.current = hand.handNumber;

    const humanCard = hand.humanRole === 'P1' ? hand.p1Card : hand.p2Card;
    const botCard = hand.humanRole === 'P1' ? hand.p2Card : hand.p1Card;
    const record: PlayedHandRecord = {
      handNumber: hand.handNumber,
      humanRole: hand.humanRole,
      humanCard,
      botCard,
      history: hand.history,
      pot: getPotSize(hand.history),
      humanDelta: hand.humanDelta,
      showdown: isShowdown(hand.history),
      botDecisions: hand.botDecisions,
      humanEvaluations: hand.humanEvaluations,
    };
    setRecords((prev) => [record, ...prev]);
  }, [hand]);

  // Trigger Bot move automatically when it's Bot's turn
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
        if (getActingPlayer(prev.history) === prev.humanRole) return prev;

        const botCard = prev.humanRole === 'P1' ? prev.p2Card : prev.p1Card;
        const decision = sampleBotAction(gtoBot, prev.history, botCard, GTO_ALPHA);
        const nextHistory = applyAction(prev.history, decision.chosenAction);
        const nextLog = [...prev.actionLog, `Bot: ${ACTION_LABEL[decision.chosenAction]}`];
        const nextDecisions = [...prev.botDecisions, decision];

        if (isTerminalHistory(nextHistory)) {
          const p1Payoff = getP1TerminalPayoff(prev.p1Card, prev.p2Card, nextHistory);
          const humanDelta = prev.humanRole === 'P1' ? p1Payoff : -p1Payoff;
          return {
            ...prev,
            history: nextHistory,
            botDecisions: nextDecisions,
            actionLog: nextLog,
            finished: true,
            humanDelta,
          };
        }

        return {
          ...prev,
          history: nextHistory,
          botDecisions: nextDecisions,
          actionLog: nextLog,
        };
      });
    }, 360);

    return clearBotTimer;
  }, [hand.finished, hand.history, hand.humanRole, gtoBot, clearBotTimer]);

  const handleHumanAction = useCallback(
    (action: Action) => {
      if (hand.finished || botThinking || isTerminalHistory(hand.history)) return;
      if (getActingPlayer(hand.history) !== hand.humanRole) return;

      const humanCard = hand.humanRole === 'P1' ? hand.p1Card : hand.p2Card;
      const evaluation = evaluateHumanMove(
        gtoBot,
        hand.history as NonTerminalHistory,
        humanCard,
        action,
        GTO_ALPHA
      );
      const nextHistory = applyAction(hand.history, action);
      const nextLog = [...hand.actionLog, `Du: ${ACTION_LABEL[action]}`];
      const nextEvals = [...hand.humanEvaluations, evaluation];

      if (isTerminalHistory(nextHistory)) {
        const p1Payoff = getP1TerminalPayoff(hand.p1Card, hand.p2Card, nextHistory);
        const humanDelta = hand.humanRole === 'P1' ? p1Payoff : -p1Payoff;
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
    [hand, botThinking, gtoBot]
  );

  const handleNextHand = useCallback(() => {
    clearBotTimer();
    setBotThinking(false);
    setHand((prev) => createInitialHand(prev.handNumber + 1));
  }, [clearBotTimer]);

  const handleReset = () => {
    clearBotTimer();
    setBotThinking(false);
    recordedHandNumRef.current = 0;
    setRecords([]);
    setHand(createInitialHand(1));
  };

  // Slide-local keyboard shortcuts (1/2 for actions, Space/Enter for next hand)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (document.querySelector('[role="dialog"]')) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (hand.finished && (e.key === ' ' || e.key === 'Enter')) {
        if (e.target instanceof HTMLButtonElement) return;
        e.preventDefault();
        handleNextHand();
        return;
      }
      if (!hand.finished && !botThinking && !isTerminalHistory(hand.history)) {
        if (getActingPlayer(hand.history) !== hand.humanRole) return;
        const [passive, aggressive] = getLegalActions(hand.history);
        if (e.key === '1') {
          e.preventDefault();
          handleHumanAction(passive);
        } else if (e.key === '2') {
          e.preventDefault();
          handleHumanAction(aggressive);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hand, botThinking, handleHumanAction, handleNextHand]);

  const humanCard = hand.humanRole === 'P1' ? hand.p1Card : hand.p2Card;
  const botCard = hand.humanRole === 'P1' ? hand.p2Card : hand.p1Card;
  const botRole: PlayerRole = hand.humanRole === 'P1' ? 'P2' : 'P1';
  const potSize = getPotSize(hand.history);
  const isHumanTurn =
    !hand.finished &&
    !botThinking &&
    !isTerminalHistory(hand.history) &&
    getActingPlayer(hand.history) === hand.humanRole;
  const legalActions = !isTerminalHistory(hand.history)
    ? getLegalActions(hand.history)
    : null;

  const humanTotal = records.reduce((sum, r) => sum + r.humanDelta, 0);
  const botTotal = -humanTotal;
  const lastBotDecision = hand.botDecisions[hand.botDecisions.length - 1];

  const botHighlight = hand.finished
    ? hand.humanDelta < 0
      ? 'win'
      : 'loss'
    : 'none';
  const humanHighlight = hand.finished
    ? hand.humanDelta > 0
      ? 'win'
      : 'loss'
    : 'none';

  return (
    <SlideFrame subtitle="Spiele live gegen das Nash-Gleichgewicht (α* = 1/3)">
      <div className="grid grid-cols-[1.3fr_0.9fr] gap-6 items-stretch flex-1 min-h-0">
        {/* Left: Matte Emerald Felt Poker Table */}
        <div className="bg-[#144536] border border-[#0c2d23] rounded-xl p-5 text-white flex flex-col justify-between shadow-sm">
          {/* Top: GTO Bot */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <PlayingCard
                card={botCard}
                hidden={!hand.finished}
                highlight={botHighlight}
                size="md"
              />
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-200/80">
                    GTO-Bot
                  </span>
                  <span className="rounded bg-black/25 px-2 py-0.5 text-[11px] font-mono text-emerald-100">
                    {botRole === 'P1' ? 'Spieler 1' : 'Spieler 2'}
                  </span>
                </div>
                <div className="text-[15px] font-medium text-white">
                  {botThinking ? (
                    <span className="text-amber-200">Bot überlegt…</span>
                  ) : lastBotDecision ? (
                    <span className="inline-flex items-center gap-2 rounded-md bg-white/10 px-2.5 py-1 text-[14px]">
                      Letzter Zug:{' '}
                      <strong className="font-mono">
                        {ACTION_LABEL[lastBotDecision.chosenAction]}
                      </strong>
                    </span>
                  ) : (
                    <span className="text-emerald-100/75 text-[14px]">
                      Wartet auf deinen Zug
                    </span>
                  )}
                </div>
                {hand.finished && (
                  <div className="text-[12px] text-emerald-100/80">
                    Karte des Bots: <strong>{CARD_NAME_DE[botCard]}</strong>
                  </div>
                )}
              </div>
            </div>

            <div className="text-right">
              <div className="text-[11px] uppercase tracking-[0.14em] text-emerald-200/75">
                Hand #{hand.handNumber}
              </div>
              <div className="text-[12px] text-emerald-100/80 mt-0.5">
                Position wechselt automatisch
              </div>
            </div>
          </div>

          {/* Center: Pot & Action Log */}
          <div className="my-2 rounded-lg bg-black/20 border border-white/10 px-4 py-2.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-block w-3 h-3 rounded-full bg-[#eab308] border border-amber-200" />
              <span className="text-[15px] font-semibold font-mono tabular-nums">
                Pot: {potSize} Chips
              </span>
            </div>
            <div className="text-[13px] text-emerald-100/90 font-mono truncate">
              {hand.actionLog.length > 0
                ? hand.actionLog.join(' → ')
                : 'Ante bezahlt (je 1 Chip)'}
            </div>
          </div>

          {/* Bottom: Human Player & Controls */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <PlayingCard
                card={humanCard}
                highlight={humanHighlight}
                size="md"
              />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-200/80">
                    Du
                  </span>
                  <span className="rounded bg-black/25 px-2 py-0.5 text-[11px] font-mono text-emerald-100">
                    {hand.humanRole === 'P1' ? 'Spieler 1' : 'Spieler 2'}
                  </span>
                </div>
                <div className="text-[18px] font-serif font-semibold">
                  {CARD_NAME_DE[humanCard]} ({humanCard})
                </div>
                {hand.finished && (
                  <div
                    className={`text-[15px] font-semibold ${
                      hand.humanDelta > 0 ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {formatSigned(hand.humanDelta)}{' '}
                    {Math.abs(Math.round(hand.humanDelta)) === 1 ? 'Chip' : 'Chips'}{' '}
                    <span className="text-[12px] font-normal text-emerald-100/80">
                      ({isTerminalHistory(hand.history) && isShowdown(hand.history) ? 'Showdown' : 'Fold'})
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col items-end gap-2">
              {isHumanTurn && legalActions && (
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleHumanAction(legalActions[0])}
                    className="rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 px-4 py-2.5 text-[15px] font-semibold text-white transition-colors"
                  >
                    <span className="font-mono text-[12px] opacity-70 mr-1.5">[1]</span>
                    {ACTION_LABEL[legalActions[0]]}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleHumanAction(legalActions[1])}
                    className="rounded-lg bg-[#faf9f6] hover:bg-white px-4 py-2.5 text-[15px] font-semibold text-[#144536] transition-colors shadow-sm"
                  >
                    <span className="font-mono text-[12px] opacity-60 mr-1.5">[2]</span>
                    {ACTION_LABEL[legalActions[1]]}
                  </button>
                </div>
              )}

              {hand.finished && (
                <button
                  type="button"
                  onClick={handleNextHand}
                  className="rounded-lg bg-[#faf9f6] hover:bg-white px-5 py-2.5 text-[15px] font-semibold text-[#144536] transition-colors shadow-sm"
                >
                  Nächste Hand →
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Warm Beamer Scoreboard & Mathe-Blick */}
        <div className="bg-[#f3f1ec] border border-[#e4e2dc] rounded-xl p-4 flex flex-col justify-between">
          <div className="space-y-3">
            {/* Scoreboard */}
            <div className="flex items-center justify-between border-b border-[#e4e2dc] pb-2.5">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#52525b]">
                  Spielstand · {records.length} {records.length === 1 ? 'Hand' : 'Hände'}
                </div>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="text-[12px] font-medium text-[#52525b] hover:text-[#18181b] underline underline-offset-2"
              >
                Zurücksetzen
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white border border-[#e4e2dc] rounded-lg px-3.5 py-2.5">
                <div className="text-[11px] uppercase tracking-[0.12em] text-[#52525b]">
                  Du
                </div>
                <div
                  className={`font-mono text-[22px] font-semibold tabular-nums ${
                    humanTotal > 0
                      ? 'text-[#0f766e]'
                      : humanTotal < 0
                      ? 'text-[#b45309]'
                      : 'text-[#18181b]'
                  }`}
                >
                  {formatSigned(humanTotal)}
                </div>
              </div>
              <div className="bg-white border border-[#e4e2dc] rounded-lg px-3.5 py-2.5">
                <div className="text-[11px] uppercase tracking-[0.12em] text-[#52525b]">
                  GTO-Bot
                </div>
                <div
                  className={`font-mono text-[22px] font-semibold tabular-nums ${
                    botTotal > 0
                      ? 'text-[#0f766e]'
                      : botTotal < 0
                      ? 'text-[#b45309]'
                      : 'text-[#18181b]'
                  }`}
                >
                  {formatSigned(botTotal)}
                </div>
              </div>
            </div>

            {/* Toggleable Mathe-Blick */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-[12px] font-semibold uppercase tracking-[0.13em] text-[#0f766e]">
                Mathe-Blick (Analyse nach Zug)
              </span>
              <button
                type="button"
                onClick={() => setMathOpen((v) => !v)}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold border transition-colors ${
                  mathOpen
                    ? 'bg-[#edf7f5] border-[#0f766e] text-[#0f766e]'
                    : 'bg-white border-[#d6d3cb] text-[#52525b]'
                }`}
              >
                {mathOpen ? 'An' : 'Aus'}
              </button>
            </div>

            {mathOpen && (
              <div className="space-y-2.5 text-[13px]">
                {!hand.finished ? (
                  <div className="bg-white border border-[#e4e2dc] rounded-lg p-3 text-[#52525b] leading-snug">
                    Nach Ende der Hand siehst du hier die exakten Gleichgewichts-Wahrscheinlichkeiten
                    des Bots und die Bewertung deines Zugs.
                  </div>
                ) : (
                  <>
                    {hand.botDecisions.map((decision, idx) => (
                      <div
                        key={`bot-${decision.history}-${idx}`}
                        className="bg-white border border-[#e4e2dc] rounded-lg p-3 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#18181b]">
                            Bot-Strategie ({CARD_NAME_DE[decision.card]}
                            {hand.botDecisions.length > 1 ? ` · Zug ${idx + 1}` : ''})
                          </span>
                          <span className="font-mono text-[11.5px] text-[#0f766e] text-right">
                            {decision.formulaLabel}
                          </span>
                        </div>
                        <p className="text-[#52525b] leading-snug">
                          {decision.explanation}
                        </p>
                      </div>
                    ))}

                    {hand.humanEvaluations.map((evItem, idx) => (
                      <div
                        key={`human-${evItem.history}-${idx}`}
                        className="bg-white border border-[#e4e2dc] rounded-lg p-3 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#18181b]">
                            {hand.humanEvaluations.length > 1
                              ? `Dein Zug ${idx + 1} (${ACTION_LABEL[evItem.chosenAction]})`
                              : 'Dein Zug'}
                          </span>
                          <span
                            className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                              evItem.verdict === 'optimal'
                                ? 'bg-[#edf7f5] text-[#0f766e]'
                                : evItem.verdict === 'indifferent'
                                ? 'bg-[#fdf6ea] text-[#b45309]'
                                : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {evItem.verdict === 'optimal'
                              ? 'Optimal'
                              : evItem.verdict === 'indifferent'
                              ? 'Indifferent'
                              : `EV-Verlust (${evItem.evLoss.toFixed(2).replace('.', ',')})`}
                          </span>
                        </div>
                        <p className="text-[#52525b] leading-snug">
                          {evItem.explanation}
                        </p>
                      </div>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>

          <div className="border-t border-[#e4e2dc] pt-2 text-[11.5px] text-[#71717a] flex items-center justify-between">
            <span>Tasten: 1 / 2 = Aktion</span>
            <span>Leertaste = Nächste Hand</span>
          </div>
        </div>
      </div>
    </SlideFrame>
  );
};
