import React, { useEffect, useMemo, useState } from 'react';
import {
  NASH_P1_VALUE,
  SLIDE4_OPPONENT_META,
  runP1MonteCarlo,
  type P1SimPoint,
  type Slide4OpponentId,
} from '../../engine/kuhn';
import { Latex } from '../Latex';
import { SlideFrame } from '../SlidePrimitives';

const OPPONENT_OPTIONS: Slide4OpponentId[] = [
  'gto',
  'best_response',
  'calling_station',
  'over_folder',
];

function fmtSigned(v: number, decimals = 4): string {
  const clean = Math.abs(v) < 1e-6 ? 0 : v;
  return `${clean > 0 ? '+' : ''}${clean.toFixed(decimals).replace('.', ',')}`;
}

export const Slide15MonteCarlo: React.FC<{ step: number }> = () => {
  const [alpha, setAlpha] = useState<number>(1 / 3);
  const [opponentId, setOpponentId] = useState<Slide4OpponentId>('best_response');
  const [seed, setSeed] = useState<number>(2026);
  const [animProgress, setAnimProgress] = useState<number>(1);

  const sim = useMemo(
    () => runP1MonteCarlo(alpha, opponentId, 10000, seed),
    [alpha, opponentId, seed]
  );

  useEffect(() => {
    setAnimProgress(0);
    let rafId = 0;
    const start = performance.now();
    const duration = 550;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setAnimProgress(eased);
      if (t < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [sim]);

  const triggerSimulate = () => {
    setSeed((s) => (s * 1664525 + 1013904223) >>> 0);
  };

  const isNashAlpha = Math.abs(alpha - 1 / 3) < 0.001;
  const deltaToNash = sim.theoreticalEv - NASH_P1_VALUE;
  const visibleCount = Math.max(2, Math.round(animProgress * sim.points.length));

  return (
    <SlideFrame subtitle="Gesetz der großen Zahlen & Minimax über 10.000 Hände">
      <div className="flex-1 flex flex-col justify-between gap-4 min-h-0">
        {/* Top Controls Strip */}
        <div className="bg-[#f3f1ec] border border-[#e4e2dc] rounded-lg px-5 py-3 grid grid-cols-[1.15fr_1fr_auto] gap-5 items-center">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[14px]">
              <label htmlFor="beamer-sim-alpha" className="text-[#27272a]">
                Bluff-Rate <Latex tex="\alpha" /> (Spieler 1):{' '}
                <strong className="font-mono text-[#18181b] ml-1">
                  {(alpha * 100).toFixed(1).replace('.', ',')} %
                </strong>
              </label>
              <button
                type="button"
                onClick={() => setAlpha(1 / 3)}
                className={`rounded-md px-2.5 py-0.5 text-[12px] font-mono border transition-colors ${
                  isNashAlpha
                    ? 'bg-[#edf7f5] border-[#0f766e] text-[#0f766e] font-semibold'
                    : 'bg-white border-[#d6d3cb] text-[#52525b] hover:text-[#18181b]'
                }`}
              >
                Optimum (α* = 1/3)
              </button>
            </div>
            <input
              id="beamer-sim-alpha"
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={alpha}
              onChange={(e) => setAlpha(parseFloat(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <label
              htmlFor="beamer-sim-opponent"
              className="text-[13.5px] font-medium text-[#52525b] shrink-0"
            >
              Gegner:
            </label>
            <select
              id="beamer-sim-opponent"
              value={opponentId}
              onChange={(e) => setOpponentId(e.target.value as Slide4OpponentId)}
              className="w-full rounded-md bg-white border border-[#d6d3cb] text-[#18181b] text-[13.5px] px-3 py-1.5 focus:outline-none focus:border-[#0f766e]"
            >
              {OPPONENT_OPTIONS.map((id) => (
                <option key={id} value={id}>
                  {SLIDE4_OPPONENT_META[id].label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={triggerSimulate}
            className="rounded-lg bg-[#0f766e] hover:bg-[#0d625b] text-white font-semibold text-[13.5px] px-4 py-2 transition-colors shrink-0"
          >
            10.000 Hände neu simulieren
          </button>
        </div>

        {/* Light-Mode Convergence Chart */}
        <div className="bg-white border border-[#e4e2dc] rounded-lg px-4 py-3 flex-1 flex flex-col min-h-0">
          <div className="flex items-center justify-between text-[12px] text-[#52525b] mb-1">
            <span className="font-semibold text-[#18181b]">
              Durchschnittlicher Gewinn (Chips / Hand) über 10.000 Hände
            </span>
            <div className="flex items-center gap-5">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-[2.5px] bg-[#18181b] inline-block" />
                Simuliert
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#0f766e] font-medium">
                <span className="w-4 h-0 border-t-2 border-dashed border-[#0f766e] inline-block" />
                Nash-Wert (−1/18)
              </span>
              {Math.abs(sim.theoreticalEv - NASH_P1_VALUE) > 0.002 && (
                <span className="inline-flex items-center gap-1.5 text-[#b45309] font-medium">
                  <span className="w-4 h-0 border-t-2 border-dashed border-[#b45309] inline-block" />
                  Theoretischer EV
                </span>
              )}
            </div>
          </div>

          <LightMonteCarloChart
            points={sim.points}
            visibleCount={visibleCount}
            nashEv={NASH_P1_VALUE}
            theoreticalEv={sim.theoreticalEv}
          />
        </div>

        {/* Bottom 3-Metric Strip + Explanation */}
        <div className="grid grid-cols-[1fr_1fr_1fr_1.6fr] gap-3 items-stretch">
          <div className="bg-[#f3f1ec] border border-[#e4e2dc] rounded-lg px-3.5 py-2">
            <div className="text-[11px] uppercase tracking-[0.11em] text-[#52525b]">
              Simuliert (10.000)
            </div>
            <div className="font-mono text-[18px] font-semibold text-[#18181b] tabular-nums">
              {fmtSigned(sim.empiricalEv)}
            </div>
          </div>

          <div className="bg-[#f3f1ec] border border-[#e4e2dc] rounded-lg px-3.5 py-2">
            <div className="text-[11px] uppercase tracking-[0.11em] text-[#52525b]">
              Theoretischer EV
            </div>
            <div className="font-mono text-[18px] font-semibold text-[#18181b] tabular-nums">
              {fmtSigned(sim.theoreticalEv)}
            </div>
          </div>

          <div className="bg-[#f3f1ec] border border-[#e4e2dc] rounded-lg px-3.5 py-2">
            <div className="text-[11px] uppercase tracking-[0.11em] text-[#52525b]">
              Differenz zu Nash (−1/18)
            </div>
            <div
              className={`font-mono text-[18px] font-semibold tabular-nums ${
                Math.abs(deltaToNash) < 0.001 || deltaToNash > 0
                  ? 'text-[#0f766e]'
                  : 'text-[#b45309]'
              }`}
            >
              {fmtSigned(deltaToNash)}
            </div>
          </div>

          <div className="bg-[#fdf6ea] border border-[#ead7b0] rounded-lg px-3.5 py-2 flex items-center text-[12.5px] leading-snug text-[#27272a]">
            {SLIDE4_OPPONENT_META[opponentId].description}
          </div>
        </div>
      </div>
    </SlideFrame>
  );
};

interface LightMonteCarloChartProps {
  points: P1SimPoint[];
  visibleCount: number;
  nashEv: number;
  theoreticalEv: number;
}

const LightMonteCarloChart: React.FC<LightMonteCarloChartProps> = ({
  points,
  visibleCount,
  nashEv,
  theoreticalEv,
}) => {
  const width = 1020;
  const height = 350;
  const pad = { top: 16, right: 24, bottom: 34, left: 62 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const active = points.slice(0, visibleCount);
  const maxHand = points[points.length - 1]?.hand ?? 10000;

  const refVals = [0, nashEv, theoreticalEv, -0.3, 0.2];
  for (const p of points) {
    if (p.hand >= 35) refVals.push(p.avgEv);
  }
  const yMin = Math.max(-0.85, Math.min(...refVals) - 0.06);
  const yMax = Math.min(0.85, Math.max(...refVals) + 0.06);

  const xScale = (hand: number) => pad.left + (hand / maxHand) * plotW;
  const yScale = (val: number) =>
    pad.top + plotH - ((val - yMin) / (yMax - yMin)) * plotH;

  const pathD = active
    .map(
      (p, idx) =>
        `${idx === 0 ? 'M' : 'L'}${xScale(p.hand).toFixed(1)},${yScale(
          p.avgEv
        ).toFixed(1)}`
    )
    .join(' ');

  const tickValues = Array.from(
    { length: 5 },
    (_, i) => yMin + (i / 4) * (yMax - yMin)
  );
  const xTicks = [0, 2000, 4000, 6000, 8000, 10000];

  const nashY = yScale(nashEv);
  const theoryY = yScale(theoreticalEv);
  const zeroY = yScale(0);
  const last = active[active.length - 1];
  const showSecondTheory = Math.abs(theoreticalEv - nashEv) > 0.002;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full flex-1 min-h-[300px]"
      role="img"
      aria-label="Monte-Carlo-Simulationsdiagramm über 10.000 Hände"
    >
      <defs>
        <clipPath id="beamer-mc-clip">
          <rect x={pad.left} y={pad.top} width={plotW} height={plotH} />
        </clipPath>
      </defs>

      {tickValues.map((val) => {
        const y = yScale(val);
        return (
          <g key={val.toFixed(4)}>
            <line
              x1={pad.left}
              x2={width - pad.right}
              y1={y}
              y2={y}
              stroke="#e8e6e0"
              strokeWidth="1"
            />
            <text
              x={pad.left - 10}
              y={y + 4}
              textAnchor="end"
              className="fill-[#52525b] text-[12px] font-mono"
            >
              {(() => {
                const cleanVal = Math.abs(val) < 0.005 ? 0 : val;
                return `${cleanVal > 0 ? '+' : ''}${cleanVal.toFixed(2).replace('.', ',')}`;
              })()}
            </text>
          </g>
        );
      })}

      {zeroY >= pad.top && zeroY <= pad.top + plotH && (
        <line
          x1={pad.left}
          x2={width - pad.right}
          y1={zeroY}
          y2={zeroY}
          stroke="#a1a1aa"
          strokeWidth="1"
        />
      )}

      {xTicks.map((hand) => (
        <text
          key={hand}
          x={xScale(hand)}
          y={height - 10}
          textAnchor="middle"
          className="fill-[#52525b] text-[12px] font-mono"
        >
          {hand.toLocaleString('de-DE')}
        </text>
      ))}

      <line
        x1={pad.left}
        x2={width - pad.right}
        y1={nashY}
        y2={nashY}
        stroke="#0f766e"
        strokeWidth="2"
        strokeDasharray="6 4"
      />

      {showSecondTheory && (
        <line
          x1={pad.left}
          x2={width - pad.right}
          y1={theoryY}
          y2={theoryY}
          stroke="#b45309"
          strokeWidth="1.8"
          strokeDasharray="3 4"
        />
      )}

      <g clipPath="url(#beamer-mc-clip)">
        <path
          d={pathD}
          fill="none"
          stroke="#18181b"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {last && (
          <circle
            cx={xScale(last.hand)}
            cy={yScale(last.avgEv)}
            r="4.5"
            fill="#18181b"
            stroke="#faf9f6"
            strokeWidth="2"
          />
        )}
      </g>
    </svg>
  );
};
