import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, X } from '../Icons';
import { ExplainDropdown } from '../ExplainDropdown';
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
} from '../../engine/types';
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
import { PlayingCard } from '../PlayingCard';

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

interface Slide1PlayProps {
  gtoAlpha?: number;
  isActive: boolean;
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

export const Slide1Play: React.FC<Slide1PlayProps> = ({
  gtoAlpha = 1 / 3,
  isActive,
}) => {
  const gtoBot = useMemo(() => createGtoStrategy(gtoAlpha), [gtoAlpha]);

  const [rulesOpen, setRulesOpen] = useState(true);
  const [mathMode, setMathMode] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [botThinking, setBotThinking] = useState(false);
  const [records, setRecords] = useState<PlayedHandRecord[]>([]);

  const startNewHand = useCallback((nextHandNumber: number): ActiveHandState => {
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
  }, []);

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
          const p1Payoff = getP1TerminalPayoff(
            prev.p1Card,
            prev.p2Card,
            nextHistory
          );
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
    if (!isActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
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
  }, [isActive, hand, botThinking, handleHumanAction, handleNextHand]);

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

  const botStatusText = useMemo(() => {
    if (botThinking) return 'GTO-Bot überlegt…';
    if (!lastBotDecision) return null;
    switch (lastBotDecision.chosenAction) {
      case 'bet':
        return 'Bot setzt (+1 Chip)';
      case 'call':
        return 'Bot callt (+1 Chip)';
      case 'check':
        return 'Bot checkt';
      case 'fold':
        return 'Bot foldet';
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

  const showSideColumn = rulesOpen || (mathMode && hand.finished);

  return (
    <div className="h-full flex flex-col gap-4 min-h-0">
      {/* Clean Live Stats & Controls Bar */}
      <div className="panel rounded-xl px-5 py-3 flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <div className="text-xs text-zinc-400">Hände</div>
            <div className="text-lg font-semibold font-mono text-zinc-100 tabular-nums">
              {totalHands}
            </div>
          </div>

          <div className="h-7 w-px bg-zinc-800 hidden sm:block" />

          <div>
            <div className="text-xs text-zinc-400">Mensch (Du)</div>
            <div
              className={`text-lg font-semibold font-mono tabular-nums ${
                totalProfit > 0
                  ? 'text-emerald-400'
                  : totalProfit < 0
                  ? 'text-rose-400'
                  : 'text-zinc-100'
              }`}
            >
              {formatSigned(totalProfit)} Chips
            </div>
          </div>

          <div className="h-7 w-px bg-zinc-800 hidden sm:block" />

          <div>
            <div className="text-xs text-zinc-400">GTO-Bot</div>
            <div
              className={`text-lg font-semibold font-mono tabular-nums ${
                botProfit > 0
                  ? 'text-emerald-400'
                  : botProfit < 0
                  ? 'text-rose-400'
                  : 'text-zinc-100'
              }`}
            >
              {formatSigned(botProfit)} Chips
            </div>
          </div>

          <div className="h-7 w-px bg-zinc-800 hidden md:block" />

          <div className="hidden md:block">
            <div className="text-xs text-zinc-400">Ø EV / Hand</div>
            <div className="text-lg font-semibold font-mono text-zinc-100 tabular-nums">
              {totalHands > 0 ? formatSigned(avgEv, 3) : '0,000'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRulesOpen((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
              rulesOpen
                ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
                : 'bg-transparent text-zinc-300 border-zinc-700 hover:text-white'
            }`}
          >
            <span>Regeln</span>
            {rulesOpen ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMathMode((v) => !v)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
              mathMode
                ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
                : 'bg-transparent text-zinc-300 border-zinc-700 hover:text-white'
            }`}
          >
            Mathe-Blick: {mathMode ? 'An' : 'Aus'}
          </button>

          {records.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => setShowHistory(true)}
                className="rounded-lg px-3 py-1.5 text-xs font-medium border border-zinc-700 text-zinc-300 hover:text-white transition-colors"
              >
                Verlauf ({records.length})
              </button>
              <button
                type="button"
                onClick={handleResetSession}
                className="px-2 py-1.5 text-xs text-zinc-400 hover:text-zinc-100 transition-colors"
              >
                Zurücksetzen
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Content: Playable Table + Optional Simple Side Column */}
      <div
        className={`flex-1 min-h-0 grid gap-4 ${
          showSideColumn ? 'grid-cols-1 lg:grid-cols-[1fr_320px]' : 'grid-cols-1'
        }`}
      >
        {/* Playable Kuhn-Poker Table */}
        <div className="felt-surface rounded-xl p-6 text-white flex flex-col justify-between min-h-0 border border-white/10">
          <div className="flex items-center justify-between text-xs text-emerald-100/70 pb-3 border-b border-white/10">
            <span>
              Hand #{hand.handNumber} ·{' '}
              {hand.humanRole === 'P1' ? 'Du beginnst' : 'Bot beginnt'}
            </span>
            <span className="hidden sm:inline font-mono">
              [1] / [2] Aktion · [Enter] Nächste Hand
            </span>
          </div>

          <div className="flex-1 flex flex-col md:grid md:grid-cols-[1fr_minmax(190px,auto)_1fr] items-center justify-center gap-6 py-4">
            {/* Human */}
            <div className="order-3 md:order-1 flex flex-col items-center gap-3">
              <div className="text-sm text-emerald-50/90 font-medium">
                Du · {hand.humanRole === 'P1' ? 'Spieler 1' : 'Spieler 2'}
              </div>
              <PlayingCard
                card={humanCard}
                size="lg"
                highlight={
                  hand.finished
                    ? hand.humanDelta > 0
                      ? 'win'
                      : 'loss'
                    : 'none'
                }
              />
              <div className="min-h-[28px] flex items-center text-xs text-emerald-100/80">
                {isHumanTurn ? 'Du bist am Zug' : ''}
              </div>
            </div>

            {/* Pot & Status */}
            <div className="order-2 flex flex-col items-center justify-center gap-3 px-2">
              <PotChips count={pot} />
              <div className="min-h-[28px] text-center text-sm max-w-[230px]">
                {hand.finished ? (
                  <span
                    className={`font-semibold ${
                      hand.humanDelta > 0 ? 'text-emerald-200' : 'text-rose-200'
                    }`}
                  >
                    {outcomeLine}
                  </span>
                ) : (
                  <span className="text-emerald-100/80 text-xs">
                    {hand.actionLog.length > 0
                      ? hand.actionLog.join(' → ')
                      : 'Ante: je 1 Chip · Startpot = 2'}
                  </span>
                )}
              </div>
            </div>

            {/* Bot */}
            <div className="order-1 md:order-3 flex flex-col items-center gap-3">
              <div className="text-sm text-emerald-50/90 font-medium">
                GTO-Bot · {botRole === 'P1' ? 'Spieler 1' : 'Spieler 2'}
              </div>
              <PlayingCard
                card={botCard}
                size="lg"
                hidden={!revealBotCard}
                highlight={
                  hand.finished
                    ? hand.humanDelta < 0
                      ? 'win'
                      : 'loss'
                    : 'none'
                }
              />
              <div className="min-h-[28px] flex items-center justify-center">
                {botStatusText && (
                  <span className="rounded-full bg-white text-zinc-950 px-3.5 py-1 text-xs font-semibold animate-deal">
                    {botStatusText}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-center gap-3 w-full max-w-sm mx-auto">
            {!hand.finished && legalActions ? (
              <>
                <button
                  type="button"
                  disabled={!isHumanTurn}
                  onClick={() => handleHumanAction(legalActions[0])}
                  className={`flex-1 min-h-[46px] rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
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
                  className={`flex-1 min-h-[46px] rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
                    isHumanTurn
                      ? 'bg-white text-zinc-950 hover:bg-zinc-100'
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
                className="w-full min-h-[46px] rounded-lg bg-white text-zinc-950 hover:bg-zinc-100 font-semibold text-sm px-6 py-2.5 transition-colors"
              >
                Nächste Hand
              </button>
            )}
          </div>
        </div>

        {/* Simple Side Column: Collapsible Rules + Optional Mathe-Blick */}
        {showSideColumn && (
          <div className="flex flex-col gap-4 min-h-0 overflow-y-auto">
            {rulesOpen && (
              <div className="panel rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-semibold text-zinc-100">
                    Kuhn-Poker Regeln in 30 Sekunden
                  </h2>
                  <button
                    type="button"
                    onClick={() => setRulesOpen(false)}
                    className="text-zinc-500 hover:text-zinc-200 p-1"
                    aria-label="Regelbox einklappen"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <dl className="divide-y divide-zinc-800 text-sm lg:text-base">
                  <div className="py-2.5">
                    <dt className="text-xs text-zinc-400">Deck</dt>
                    <dd className="text-zinc-100 font-medium mt-0.5">
                      3 Karten: <span className="font-mono">J &lt; Q &lt; K</span>
                    </dd>
                  </div>
                  <div className="py-2.5">
                    <dt className="text-xs text-zinc-400">Einsätze</dt>
                    <dd className="text-zinc-100 font-medium mt-0.5">
                      Ante: je <span className="font-mono">1 Chip</span> (Pot = 2) · Bet: <span className="font-mono">1 Chip</span>
                    </dd>
                  </div>
                  <div className="py-2.5">
                    <dt className="text-xs text-zinc-400">Aktionen</dt>
                    <dd className="text-zinc-100 font-medium mt-0.5">
                      <span className="font-mono">Check / Bet</span> bzw. <span className="font-mono">Call / Fold</span>
                    </dd>
                  </div>
                </dl>

                <ExplainDropdown title="Spielablauf & Positionswechsel">
                  <p>
                    Jeder Spieler erhält eine verdeckte Karte, die dritte Karte bleibt ungesehen im Deck.
                    Die höhere Karte gewinnt beim Showdown den Pot (±1 Chip ohne Bet, ±2 Chips nach Bet &amp; Call).
                  </p>
                  <p>
                    Da <strong>Spieler 1</strong> zuerst handeln muss, hat er einen kleinen mathematischen
                    Nachteil (<span className="font-mono">−1/18 Chip/Hand</span>). Deshalb wechseln die
                    Positionen nach jeder Hand, sodass das Gesamtspiel exakt fair (0,000) ist.
                  </p>
                </ExplainDropdown>
              </div>
            )}

            {mathMode && hand.finished && (
              <div className="panel rounded-xl p-5 space-y-3 animate-deal">
                <div className="flex items-center justify-between text-sm font-semibold text-zinc-100">
                  <span>Mathe-Blick · Hand #{hand.handNumber}</span>
                  <span className="font-mono text-xs font-normal text-zinc-400">
                    Du: {humanCard} · Bot: {botCard}
                  </span>
                </div>

                {hand.botDecisions.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-zinc-800">
                    <div className="text-xs text-zinc-400">Bot-Entscheidung</div>
                    {hand.botDecisions.map((d, i) => (
                      <div key={i} className="space-y-0.5">
                        <div className="text-xs font-mono text-emerald-400">
                          {d.formulaLabel}
                        </div>
                        <p className="text-xs text-zinc-300 leading-relaxed">
                          {d.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {hand.humanEvaluations.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-zinc-800">
                    <div className="text-xs text-zinc-400">Deine Züge</div>
                    {hand.humanEvaluations.map((ev, i) => (
                      <div key={i} className="space-y-0.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-zinc-200">
                            {ACTION_LABEL[ev.chosenAction]} ({CARD_NAME_DE[ev.card]})
                          </span>
                          <span
                            className={`font-mono ${
                              ev.verdict === 'optimal'
                                ? 'text-emerald-400'
                                : ev.verdict === 'indifferent'
                                ? 'text-zinc-300'
                                : 'text-rose-400'
                            }`}
                          >
                            {ev.verdict === 'optimal'
                              ? 'Optimal'
                              : ev.verdict === 'indifferent'
                              ? 'Indifferent'
                              : `−${ev.evLoss.toFixed(2).replace('.', ',')} EV`}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-400 leading-relaxed">
                          {ev.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Simple History Modal */}
      {showHistory && records.length > 0 && (
        <div
          className="fixed inset-0 z-40 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setShowHistory(false)}
        >
          <div
            className="panel rounded-xl w-full max-w-2xl max-h-[75vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-800">
              <h3 className="text-base font-semibold text-zinc-100">
                Hand-Verlauf ({records.length})
              </h3>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                className="text-zinc-400 hover:text-zinc-100 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto p-4">
              <table className="w-full text-left text-sm">
                <thead className="text-zinc-400 border-b border-zinc-800 text-xs">
                  <tr>
                    <th className="py-2 pr-3 font-medium">#</th>
                    <th className="py-2 pr-3 font-medium">Rolle</th>
                    <th className="py-2 pr-3 font-medium">Du</th>
                    <th className="py-2 pr-3 font-medium">Bot</th>
                    <th className="py-2 pr-3 font-medium">Folge</th>
                    <th className="py-2 text-right font-medium">Ergebnis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/80 font-mono">
                  {records.slice(0, 25).map((r) => (
                    <tr key={r.handNumber} className="text-zinc-200">
                      <td className="py-2 pr-3 text-zinc-500">#{r.handNumber}</td>
                      <td className="py-2 pr-3 font-sans text-zinc-300">
                        {r.humanRole}
                      </td>
                      <td className="py-2 pr-3">{r.humanCard}</td>
                      <td className="py-2 pr-3">{r.botCard}</td>
                      <td className="py-2 pr-3 text-zinc-400">{r.history}</td>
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
          </div>
        </div>
      )}
    </div>
  );
};

const PotChips: React.FC<{ count: number }> = ({ count }) => {
  const chips = Array.from({ length: count });

  return (
    <div
      className="inline-flex items-center gap-2.5 rounded-full bg-black/25 border border-white/10 px-3.5 py-1.5"
      aria-label={`Pot: ${count} Chips`}
    >
      <div className="flex items-center -space-x-2">
        {chips.map((_, idx) => (
          <svg
            key={idx}
            viewBox="0 0 36 36"
            className="w-7 h-7 shrink-0"
            aria-hidden="true"
          >
            <circle
              cx="18"
              cy="18"
              r="16"
              fill="#b91c1c"
              stroke="#f4f4f5"
              strokeWidth="2.5"
            />
            <circle
              cx="18"
              cy="18"
              r="14.75"
              fill="none"
              stroke="#b91c1c"
              strokeWidth="2.5"
              strokeDasharray="4.5 3.2"
            />
            <circle
              cx="18"
              cy="18"
              r="10.5"
              fill="#991b1b"
              stroke="#fecaca"
              strokeWidth="1"
              strokeOpacity="0.6"
            />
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
      <span className="text-xs font-mono font-semibold text-white">
        Pot: {count}
      </span>
    </div>
  );
};
