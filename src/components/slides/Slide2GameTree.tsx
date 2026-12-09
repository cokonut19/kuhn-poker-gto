import React, { useMemo, useState } from 'react';
import type { History, TerminalHistory } from '../../engine/types';
import {
  ALL_DEALS,
  CARD_NAME_DE,
  createGtoStrategy,
  getP1TerminalPayoff,
} from '../../engine/kuhn';
import { Frac, MVar } from '../MathFormula';
import { ExplainDropdown } from '../ExplainDropdown';

interface Rational {
  n: number;
  d: number;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function rat(n: number, d: number): Rational {
  if (n === 0) return { n: 0, d: 1 };
  const sign = d < 0 ? -1 : 1;
  const g = gcd(n, d);
  return { n: (sign * Math.round(n)) / g, d: Math.abs(Math.round(d)) / g };
}

function mulRat(a: Rational, b: Rational): Rational {
  return rat(a.n * b.n, a.d * b.d);
}

function addRat(a: Rational, b: Rational): Rational {
  return rat(a.n * b.d + b.n * a.d, a.d * b.d);
}

function subOneRat(a: Rational): Rational {
  return rat(a.d - a.n, a.d);
}

function probToRat(p: number): Rational {
  if (Math.abs(p) < 1e-9) return { n: 0, d: 1 };
  if (Math.abs(p - 1) < 1e-9) return { n: 1, d: 1 };
  if (Math.abs(p - 1 / 3) < 1e-6) return { n: 1, d: 3 };
  if (Math.abs(p - 2 / 3) < 1e-6) return { n: 2, d: 3 };
  return rat(Math.round(p * 100), 100);
}

function formatRatText(r: Rational): string {
  if (r.n === 0) return '0';
  if (r.d === 1) return `${r.n}`;
  return `${r.n}/${r.d}`;
}

function formatSignedNum(x: number): string {
  return x > 0 ? `+${x}` : `${x}`;
}

function formatDec(r: Rational): string {
  const val = r.n / r.d;
  const clean = Math.abs(val) < 1e-9 ? 0 : val;
  return `${clean > 0 ? '+' : ''}${clean.toFixed(3).replace('.', ',')}`;
}

const RatNode: React.FC<{ r: Rational; signed?: boolean; className?: string }> = ({
  r,
  signed = false,
  className = '',
}) => {
  if (r.n === 0) return <span className={`math-font ${className}`}>0</span>;
  const signStr = r.n < 0 ? '−' : signed ? '+' : '';
  const absN = Math.abs(r.n);
  if (r.d === 1) {
    return (
      <span className={`math-font ${className}`}>
        {signStr}
        {absN}
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center ${className}`}>
      {signStr && <span className="math-font mr-0.5">{signStr}</span>}
      <Frac num={absN} den={r.d} size="sm" />
    </span>
  );
};

interface LeafEntry {
  code: TerminalHistory;
  label: string;
  prob: Rational;
  payoff: number;
  contribution: Rational;
}

const NODE_META: Record<History, { title: string; isLeaf: boolean }> = {
  '': { title: 'Gesamtbaum (Spieler 1)', isLeaf: false },
  C: { title: 'Nach Check (Spieler 2)', isLeaf: false },
  B: { title: 'Nach Bet (Spieler 2)', isLeaf: false },
  CB: { title: 'Nach Check → Bet (Spieler 1)', isLeaf: false },
  CC: { title: 'Pfad CC · Check → Check', isLeaf: true },
  CBF: { title: 'Pfad CBF · Check → Bet → Fold', isLeaf: true },
  CBC: { title: 'Pfad CBC · Check → Bet → Call', isLeaf: true },
  BF: { title: 'Pfad BF · Bet → Fold', isLeaf: true },
  BC: { title: 'Pfad BC · Bet → Call', isLeaf: true },
};

const EDGE_DEFINITIONS: Array<{
  id: string;
  from: History;
  to: History;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  lx: number;
  ly: number;
  action: string;
}> = [
  { id: 'e-C', from: '', to: 'C', x1: 108, y1: 175, x2: 262, y2: 96, lx: 176, ly: 118, action: 'Check' },
  { id: 'e-B', from: '', to: 'B', x1: 108, y1: 175, x2: 262, y2: 264, lx: 174, ly: 244, action: 'Bet' },
  { id: 'e-CC', from: 'C', to: 'CC', x1: 352, y1: 96, x2: 534, y2: 44, lx: 432, ly: 52, action: 'Check' },
  { id: 'e-CB', from: 'C', to: 'CB', x1: 352, y1: 96, x2: 470, y2: 148, lx: 400, ly: 140, action: 'Bet' },
  { id: 'e-CBF', from: 'CB', to: 'CBF', x1: 560, y1: 148, x2: 658, y2: 112, lx: 604, ly: 116, action: 'Fold' },
  { id: 'e-CBC', from: 'CB', to: 'CBC', x1: 560, y1: 148, x2: 658, y2: 184, lx: 604, ly: 186, action: 'Call' },
  { id: 'e-BF', from: 'B', to: 'BF', x1: 352, y1: 264, x2: 534, y2: 240, lx: 440, ly: 238, action: 'Fold' },
  { id: 'e-BC', from: 'B', to: 'BC', x1: 352, y1: 264, x2: 534, y2: 306, lx: 438, ly: 305, action: 'Call' },
];

function isEdgeHighlighted(edgeFrom: History, edgeTo: History, selected: History): boolean {
  if (selected === '') return true;
  const isAncestorEdge = selected.startsWith(edgeTo) && edgeTo !== '';
  const isDescendantEdge = edgeFrom === selected || edgeFrom.startsWith(selected);
  return isAncestorEdge || isDescendantEdge;
}

export const Slide2GameTree: React.FC = () => {
  const [dealIdx, setDealIdx] = useState<number>(0);
  const [selectedNode, setSelectedNode] = useState<History>('');

  const [p1Card, p2Card] = ALL_DEALS[dealIdx];
  const gto = useMemo(() => createGtoStrategy(1 / 3), []);

  const edgeProbs = useMemo<Record<History, Rational>>(() => {
    const p1B = probToRat(gto.p1Bet[p1Card]);
    const p1C = subOneRat(p1B);
    const p2B = probToRat(gto.p2BetAfterCheck[p2Card]);
    const p2C = subOneRat(p2B);
    const p1Call = probToRat(gto.p1CallCB[p1Card]);
    const p1Fold = subOneRat(p1Call);
    const p2Call = probToRat(gto.p2CallAfterBet[p2Card]);
    const p2Fold = subOneRat(p2Call);

    return {
      '': { n: 1, d: 1 },
      C: p1C,
      B: p1B,
      CC: p2C,
      CB: p2B,
      CBF: p1Fold,
      CBC: p1Call,
      BF: p2Fold,
      BC: p2Call,
    };
  }, [gto, p1Card, p2Card]);

  const analysis = useMemo(() => {
    const { C: pC, B: pB, CC: pCC, CB: pCB, CBF: pCBF, CBC: pCBC, BF: pBF, BC: pBC } = edgeProbs;
    const payoff = (h: TerminalHistory) => getP1TerminalPayoff(p1Card, p2Card, h);

    const makeLeaf = (code: TerminalHistory, label: string, prob: Rational): LeafEntry => {
      const x = payoff(code);
      return { code, label, prob, payoff: x, contribution: mulRat(prob, rat(x, 1)) };
    };

    let entries: LeafEntry[] = [];
    if (selectedNode === '') {
      entries = [
        makeLeaf('CC', 'Check → Check', mulRat(pC, pCC)),
        makeLeaf('CBF', 'Check → Bet → Fold', mulRat(mulRat(pC, pCB), pCBF)),
        makeLeaf('CBC', 'Check → Bet → Call', mulRat(mulRat(pC, pCB), pCBC)),
        makeLeaf('BF', 'Bet → Fold', mulRat(pB, pBF)),
        makeLeaf('BC', 'Bet → Call', mulRat(pB, pBC)),
      ];
    } else if (selectedNode === 'C') {
      entries = [
        makeLeaf('CC', 'Check', pCC),
        makeLeaf('CBF', 'Bet → Fold', mulRat(pCB, pCBF)),
        makeLeaf('CBC', 'Bet → Call', mulRat(pCB, pCBC)),
      ];
    } else if (selectedNode === 'B') {
      entries = [makeLeaf('BF', 'Fold', pBF), makeLeaf('BC', 'Call', pBC)];
    } else if (selectedNode === 'CB') {
      entries = [makeLeaf('CBF', 'Fold', pCBF), makeLeaf('CBC', 'Call', pCBC)];
    } else {
      const rootProbMap: Record<TerminalHistory, Rational> = {
        CC: mulRat(pC, pCC),
        CBF: mulRat(mulRat(pC, pCB), pCBF),
        CBC: mulRat(mulRat(pC, pCB), pCBC),
        BF: mulRat(pB, pBF),
        BC: mulRat(pB, pBC),
      };
      entries = [makeLeaf(selectedNode, NODE_META[selectedNode].title, rootProbMap[selectedNode])];
    }

    const totalEv = entries.reduce((acc, e) => addRat(acc, e.contribution), rat(0, 1));
    return { entries, totalEv };
  }, [edgeProbs, p1Card, p2Card, selectedNode]);

  const leafPayoffs: Record<TerminalHistory, number> = {
    CC: getP1TerminalPayoff(p1Card, p2Card, 'CC'),
    CBF: getP1TerminalPayoff(p1Card, p2Card, 'CBF'),
    CBC: getP1TerminalPayoff(p1Card, p2Card, 'CBC'),
    BF: getP1TerminalPayoff(p1Card, p2Card, 'BF'),
    BC: getP1TerminalPayoff(p1Card, p2Card, 'BC'),
  };

  return (
    <div className="min-h-full flex flex-col gap-3.5">
      {/* Big Beamer Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <h2 className="text-2xl lg:text-3xl font-semibold tracking-tight text-zinc-100">
          Spielbaum &amp; Erwartungswert
        </h2>

        <div className="flex items-center gap-1 panel rounded-lg p-1">
          {ALL_DEALS.map(([c1, c2], idx) => {
            const active = idx === dealIdx;
            return (
              <button
                key={`${c1}-${c2}`}
                type="button"
                onClick={() => setDealIdx(idx)}
                className={`rounded-md px-2.5 py-1 text-xs lg:text-sm font-mono transition-colors ${
                  active
                    ? 'bg-zinc-100 text-zinc-950 font-semibold'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {c1}–{c2}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 2-Column Stage */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1.42fr_1fr] gap-4 min-h-0">
        {/* Left: Large Interactive Extensive-Form SVG */}
        <div className="panel rounded-xl p-5 flex flex-col justify-between min-h-[340px]">
          <div className="flex items-center justify-between text-sm lg:text-base pb-2.5 border-b border-zinc-800">
            <span className="font-medium text-zinc-100">
              P1: {CARD_NAME_DE[p1Card]} ({p1Card}) vs. P2: {CARD_NAME_DE[p2Card]} ({p2Card})
            </span>
            <span className="text-xs text-zinc-400">Knoten anklicken</span>
          </div>

          <div className="flex-1 flex items-center justify-center py-1">
            <svg
              viewBox="0 0 790 350"
              className="w-full h-full max-h-[350px] select-none"
              role="img"
              aria-label="Spielbaum von Kuhn-Poker"
            >
              {EDGE_DEFINITIONS.map((edge) => {
                const highlighted = isEdgeHighlighted(edge.from, edge.to, selectedNode);
                const prob = edgeProbs[edge.to];
                const isZero = prob.n === 0;
                const strokeColor = highlighted
                  ? selectedNode === ''
                    ? '#71717a'
                    : '#10b981'
                  : '#272d37';

                return (
                  <g
                    key={edge.id}
                    className="cursor-pointer"
                    opacity={highlighted ? (isZero ? 0.5 : 1) : 0.3}
                    onClick={() => setSelectedNode(edge.to)}
                  >
                    <line
                      x1={edge.x1}
                      y1={edge.y1}
                      x2={edge.x2}
                      y2={edge.y2}
                      stroke={strokeColor}
                      strokeWidth={highlighted && selectedNode !== '' ? 2.5 : 1.5}
                      strokeDasharray={isZero ? '4 4' : undefined}
                    />
                    <rect
                      x={edge.lx - 34}
                      y={edge.ly - 12}
                      width="68"
                      height="22"
                      rx="5"
                      fill="#0e1116"
                      stroke="#272d37"
                      strokeWidth="1"
                    />
                    <text
                      x={edge.lx}
                      y={edge.ly - 1}
                      textAnchor="middle"
                      className="fill-zinc-200 text-[10px] font-medium"
                    >
                      {edge.action}
                    </text>
                    <text
                      x={edge.lx}
                      y={edge.ly + 8}
                      textAnchor="middle"
                      className="fill-zinc-400 text-[9px] font-mono"
                    >
                      p = {formatRatText(prob)}
                    </text>
                  </g>
                );
              })}

              {(
                [
                  { id: '' as History, x: 14, y: 149, title: 'Spieler 1', sub: `Pot 2 · ${p1Card}` },
                  { id: 'C' as History, x: 262, y: 70, title: 'Spieler 2', sub: `Pot 2 · ${p2Card}` },
                  { id: 'B' as History, x: 262, y: 238, title: 'Spieler 2', sub: `Pot 3 · ${p2Card}` },
                  { id: 'CB' as History, x: 470, y: 122, title: 'Spieler 1', sub: `Pot 3 · ${p1Card}` },
                ] as const
              ).map((node) => {
                const active = selectedNode === node.id;
                return (
                  <g
                    key={node.id || 'root'}
                    className="cursor-pointer"
                    onClick={() => setSelectedNode(node.id)}
                  >
                    <rect
                      x={node.x}
                      y={node.y}
                      width="92"
                      height="52"
                      rx="8"
                      fill={active ? '#1f2937' : '#161b22'}
                      stroke={active ? '#10b981' : '#3f4756'}
                      strokeWidth={active ? 2 : 1.2}
                    />
                    <text
                      x={node.x + 46}
                      y={node.y + 22}
                      textAnchor="middle"
                      className="fill-zinc-100 text-[12px] font-semibold"
                    >
                      {node.title}
                    </text>
                    <text
                      x={node.x + 46}
                      y={node.y + 39}
                      textAnchor="middle"
                      className="fill-zinc-400 text-[11px] font-mono"
                    >
                      {node.sub}
                    </text>
                  </g>
                );
              })}

              {(
                [
                  { id: 'CC' as TerminalHistory, x: 534, y: 18, sub: 'Showdown' },
                  { id: 'CBF' as TerminalHistory, x: 658, y: 86, sub: 'P1 foldet' },
                  { id: 'CBC' as TerminalHistory, x: 658, y: 158, sub: 'Showdown' },
                  { id: 'BF' as TerminalHistory, x: 534, y: 214, sub: 'P2 foldet' },
                  { id: 'BC' as TerminalHistory, x: 534, y: 280, sub: 'Showdown' },
                ] as const
              ).map((leaf) => {
                const val = leafPayoffs[leaf.id];
                const active = selectedNode === leaf.id;
                const pos = val > 0;
                return (
                  <g
                    key={leaf.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedNode(leaf.id)}
                  >
                    <rect
                      x={leaf.x}
                      y={leaf.y}
                      width="120"
                      height="48"
                      rx="8"
                      fill="#161b22"
                      stroke={active ? '#10b981' : '#2e3642'}
                      strokeWidth={active ? 2 : 1.2}
                    />
                    <text
                      x={leaf.x + 12}
                      y={leaf.y + 20}
                      className="fill-zinc-100 text-[12px] font-mono font-semibold"
                    >
                      {leaf.id}
                    </text>
                    <text
                      x={leaf.x + 108}
                      y={leaf.y + 21}
                      textAnchor="end"
                      className={`text-[13px] font-mono font-bold ${
                        pos ? 'fill-emerald-400' : 'fill-rose-400'
                      }`}
                    >
                      {formatSignedNum(val)}
                    </text>
                    <text
                      x={leaf.x + 12}
                      y={leaf.y + 37}
                      className="fill-zinc-400 text-[10.5px]"
                    >
                      {leaf.sub}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Right: Clean Large Formula + Path Breakdown */}
        <div className="panel rounded-xl p-5 flex flex-col justify-between gap-3">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base lg:text-lg font-semibold text-zinc-100">
                  {NODE_META[selectedNode].title}
                </h3>
                <div className="text-lg lg:text-xl text-zinc-100 math-font mt-1">
                  <MVar>EV</MVar> = Σ <MVar>P</MVar>(<MVar sub="i">E</MVar>) ·{' '}
                  <MVar sub="i">x</MVar>
                </div>
              </div>
              {selectedNode !== '' && (
                <button
                  type="button"
                  onClick={() => setSelectedNode('')}
                  className="text-xs text-zinc-400 hover:text-zinc-100 underline underline-offset-2"
                >
                  Gesamtbaum
                </button>
              )}
            </div>

            <div className="divide-y divide-zinc-800/90 border-t border-b border-zinc-800">
              {analysis.entries.map((entry) => {
                const inactive = entry.prob.n === 0;
                return (
                  <div
                    key={entry.code}
                    className={`flex items-center justify-between py-2 text-sm lg:text-base ${
                      inactive ? 'text-zinc-500' : 'text-zinc-200'
                    }`}
                  >
                    <span className="font-mono font-semibold">{entry.code}</span>
                    <div className="flex items-center gap-2 font-mono text-sm shrink-0">
                      <RatNode r={entry.prob} />
                      <span className="text-zinc-500">·</span>
                      <span
                        className={
                          entry.payoff > 0 ? 'text-emerald-400' : 'text-rose-400'
                        }
                      >
                        ({formatSignedNum(entry.payoff)})
                      </span>
                      <span className="text-zinc-500">=</span>
                      <span className="font-semibold min-w-[40px] text-right text-zinc-100">
                        <RatNode r={entry.contribution} signed />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-2 flex items-baseline justify-between">
            <span className="text-sm lg:text-base text-zinc-400">
              {NODE_META[selectedNode].isLeaf ? 'Pfad-Beitrag' : 'Erwartungswert'}
            </span>
            <div className="flex items-baseline gap-2 font-mono">
              <span
                className={`text-2xl font-semibold ${
                  analysis.totalEv.n > 0
                    ? 'text-emerald-400'
                    : analysis.totalEv.n < 0
                    ? 'text-rose-400'
                    : 'text-zinc-100'
                }`}
              >
                <RatNode r={analysis.totalEv} signed />
              </span>
              <span className="text-sm text-zinc-400">
                ({formatDec(analysis.totalEv)})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3 Short Beamer Main Statements with Expandable Explanations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5 shrink-0">
        <ExplainDropdown title="Was ist der Erwartungswert?" badge="EV = Σ P·x">
          <p>
            Der <strong>Erwartungswert (EV)</strong> ist der durchschnittliche Gewinn oder Verlust
            pro Hand, wenn man dieselbe Situation unendlich oft spielt.
          </p>
          <p>
            Rechnung: Man nimmt jeden möglichen Ausgang <span className="font-mono">xᵢ</span> (z. B.
            +2 oder −1 Chip), multipliziert ihn mit seiner Wahrscheinlichkeit{' '}
            <span className="font-mono">P(Eᵢ)</span> und addiert alle Produkte. Ein einzelner Zug
            kann trotz positivem EV verloren gehen — langfristig zählt nur der EV.
          </p>
        </ExplainDropdown>

        <ExplainDropdown title="Kuhn-Poker vs. Texas Hold'em" badge="12 vs. 10¹⁶⁰">
          <p>
            <strong>Kuhn-Poker</strong> hat nur 6 mögliche Kartenverteilungen und pro Verteilung 5
            Aktionspfade = <strong>30 Endblätter</strong> sowie <strong>12 Informationsknoten</strong>{' '}
            (Entscheidungssituationen). Deshalb lässt es sich exakt mit Stift und Papier lösen.
          </p>
          <p>
            <strong>No-Limit Texas Hold&apos;em</strong> hat dagegen über{' '}
            <span className="font-mono">10¹⁶⁰</span> Zustände (mehr als Atome im beobachtbaren
            Universum ≈ <span className="font-mono">10⁸⁰</span>) und kann nur durch KI-Verfahren
            näherungsweise gelöst werden.
          </p>
        </ExplainDropdown>

        <ExplainDropdown title="So liest man den Spielbaum" badge="Extensivform">
          <p>
            Der Baum läuft zeitlich von <strong>links nach rechts</strong>: Zuerst entscheidet
            Spieler 1 (Check oder Bet), danach reagiert Spieler 2.
          </p>
          <p>
            An jeder Kante steht die <strong>GTO-Wahrscheinlichkeit p</strong> für die oben gewählten
            Karten. Ganz rechts stehen die Netto-Chips für Spieler 1 (<span className="font-mono">+1/−1</span>{' '}
            bei Fold oder Check-Check, <span className="font-mono">+2/−2</span> nach Bet &amp; Call).
          </p>
        </ExplainDropdown>
      </div>
    </div>
  );
};
