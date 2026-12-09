import React, { useEffect, useMemo, useState } from 'react';
import {
  NASH_P1_VALUE,
  SLIDE4_OPPONENT_META,
  runP1MonteCarlo,
  type P1SimPoint,
  type Slide4OpponentId,
} from '../../engine/kuhn';
import { Frac, MVar, MathLine } from '../MathFormula';
import { ExplainDropdown } from '../ExplainDropdown';

const OPPONENT_OPTIONS: Slide4OpponentId[] = [
  'gto',
  'calling_station',
  'over_folder',
  'best_response',
];

function fmtSigned(v: number, decimals = 4): string {
  const clean = Math.abs(v) < 1e-6 ? 0 : v;
  return `${clean > 0 ? '+' : ''}${clean.toFixed(decimals).replace('.', ',')}`;
}

export const Slide4Simulation: React.FC = () => {
  const [alpha, setAlpha] = useState<number>(1 / 3);
  const [opponentId, setOpponentId] = useState<Slide4OpponentId>('gto');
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
    const duration = 650;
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

  const isNashAlpha = Math.abs(alpha - 1 / 3) < 0.008;
  const deltaToNash = sim.theoreticalEv - NASH_P1_VALUE;
  const visibleCount = Math.max(2, Math.round(animProgress * sim.points.length));

  return (
    <div className="min-h-full flex flex-col gap-3.5">
      {/* Big Beamer Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <h2 className="text-2xl lg:text-3xl font-semibold tracking-tight text-zinc-100">
          Varianz vs. Langfristigkeit: Monte-Carlo-Simulation
        </h2>

        <button
          type="button"
          onClick={triggerSimulate}
          className="rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-sm lg:text-base px-4 py-2 transition-colors"
        >
          10.000 Hände simulieren
        </button>
      </div>

      {/* Controls Strip */}
      <div className="panel rounded-xl px-5 py-3.5 grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-6 items-center shrink-0">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-sm lg:text-base">
            <label htmlFor="sim-alpha-slider" className="text-zinc-300">
              Bluff-Frequenz <MVar>α</MVar> (Spieler 1):{' '}
              <span className="font-mono font-semibold text-zinc-100 ml-1">
                {(alpha * 100).toFixed(1).replace('.', ',')} %
              </span>
            </label>
            <button
              type="button"
              onClick={() => setAlpha(1 / 3)}
              className={`rounded-lg px-3 py-1 text-xs lg:text-sm font-mono border transition-colors ${
                isNashAlpha
                  ? 'border-emerald-500/50 text-emerald-400'
                  : 'border-zinc-700 text-zinc-300 hover:text-white'
              }`}
            >
              Nash-Optimum (α = 1/3)
            </button>
          </div>
          <input
            id="sim-alpha-slider"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={alpha}
            onChange={(e) => setAlpha(parseFloat(e.target.value))}
            className="w-full"
          />
        </div>

        <div className="flex items-center gap-3">
          <label
            htmlFor="sim-opponent-select"
            className="text-sm text-zinc-400 shrink-0"
          >
            Gegner:
          </label>
          <select
            id="sim-opponent-select"
            value={opponentId}
            onChange={(e) => setOpponentId(e.target.value as Slide4OpponentId)}
            className="w-full rounded-lg bg-[#0e1116] border border-zinc-700 text-zinc-100 text-sm lg:text-base px-3 py-2 focus:outline-none focus:border-zinc-500"
          >
            {OPPONENT_OPTIONS.map((id) => (
              <option key={id} value={id} className="bg-[#0e1116] text-zinc-100">
                {SLIDE4_OPPONENT_META[id].label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Chart Card */}
      <div className="panel rounded-xl p-4 lg:p-5 flex-1 flex flex-col justify-between gap-2.5 min-h-[250px]">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-2.5 border-b border-zinc-800">
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <div className="text-xs text-zinc-400">Nash-Spielwert (P1)</div>
              <div className="text-base lg:text-lg font-mono font-semibold text-emerald-400">
                <MathLine>
                  <MVar>μ</MVar> = −<Frac num="1" den="18" size="sm" /> ≈ −0,0556
                </MathLine>
              </div>
            </div>

            <div className="h-7 w-px bg-zinc-800 hidden sm:block" />

            <div>
              <div className="text-xs text-zinc-400">Exakter EV / Hand</div>
              <div
                className={`text-base lg:text-lg font-mono font-semibold tabular-nums ${
                  sim.theoreticalEv > NASH_P1_VALUE + 0.002
                    ? 'text-emerald-400'
                    : sim.theoreticalEv < NASH_P1_VALUE - 0.002
                    ? 'text-rose-400'
                    : 'text-zinc-100'
                }`}
              >
                {fmtSigned(sim.theoreticalEv, 4)}
              </div>
            </div>

            <div className="h-7 w-px bg-zinc-800 hidden sm:block" />

            <div>
              <div className="text-xs text-zinc-400">Simuliert (10.000 Hände)</div>
              <div className="text-base lg:text-lg font-mono font-semibold text-zinc-100 tabular-nums">
                {fmtSigned(sim.empiricalEv, 4)}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 bg-zinc-100 inline-block" />
              Simulation
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0 w-4 border-t-2 border-dashed border-emerald-400 inline-block" />
              μ = −1/18
            </span>
            {Math.abs(deltaToNash) > 0.002 && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0 w-4 border-t-2 border-dotted border-zinc-400 inline-block" />
                Theorie ({fmtSigned(sim.theoreticalEv, 3)})
              </span>
            )}
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center min-h-[175px]">
          <MonteCarloChart
            points={sim.points}
            visibleCount={visibleCount}
            nashEv={NASH_P1_VALUE}
            theoreticalEv={sim.theoreticalEv}
          />
        </div>
      </div>

      {/* 3 Short Beamer Main Statements with Expandable Explanations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5 shrink-0">
        <ExplainDropdown
          title="Gesetz der großen Zahlen"
          badge="Ø → −1/18"
        >
          <p>
            Kurzfristig (bei 10 bis 200 Händen) schwankt die Kurve extrem stark — das ist{' '}
            <strong>Varianz (Glück / Pech)</strong>. Selbst mit optimaler Strategie kann man
            kurzfristig deutlich gewinnen oder verlieren.
          </p>
          <p>
            Über 10.000 Hände mitteln sich diese Zufallsschwankungen heraus: Der Durchschnitt
            nähert sich immer dem theoretischen Erwartungswert an. Für Spieler 1 beträgt dieser im
            Gleichgewicht exakt <span className="font-mono text-zinc-100">−1/18 ≈ −0,0556 Chips/Hand</span>,
            weil Spieler 1 immer zuerst handeln muss (<strong>Positionsnachteil</strong>).
          </p>
        </ExplainDropdown>

        <ExplainDropdown
          title="Nash-Optimum schützt vor Ausbeutung"
          badge="α = 1/3"
        >
          <p>
            Wähle oben <strong>„Adaptiver Gegner (Best Response)“</strong> und verschiebe{' '}
            <span className="math-font italic">α</span> weg von <span className="font-mono">33,3 %</span>:
            Sofort stürzt der Erwartungswert unter <span className="font-mono">−1/18</span> ab!
          </p>
          <p>
            Grund: Bluffst du zu oft (<span className="font-mono">α &gt; 1/3</span>), callt ein
            schlauer Gegner immer mit Dame. Bluffst du zu selten (<span className="font-mono">α &lt; 1/3</span>),
            foldet er seine Dame immer und bezahlt deine Könige nicht mehr aus. Nur bei{' '}
            <strong className="text-emerald-400">α = 1/3</strong> hat er keinen Angriffspunkt.
          </p>
        </ExplainDropdown>

        <ExplainDropdown
          title="Feste Gegnerfehler ausnutzen"
          badge="Exploitation"
        >
          <p>
            Menschliche Gegner passen sich oft nicht optimal an:
          </p>
          <p>
            • Gegen eine <strong>Calling Station</strong> (callt zu oft) solltest du{' '}
            <span className="font-mono">α → 0 %</span> senken — Bluffs funktionieren nicht, also
            nur mit dem König setzen.
            <br />• Gegen einen <strong>Over-Folder</strong> (foldet zu oft) lohnt sich{' '}
            <span className="font-mono">α → 100 %</span> — du gewinnst ständig den Pot ohne
            Showdown.
          </p>
        </ExplainDropdown>
      </div>
    </div>
  );
};

interface MonteCarloChartProps {
  points: P1SimPoint[];
  visibleCount: number;
  nashEv: number;
  theoreticalEv: number;
}

const MonteCarloChart: React.FC<MonteCarloChartProps> = ({
  points,
  visibleCount,
  nashEv,
  theoreticalEv,
}) => {
  const width = 920;
  const height = 215;
  const pad = { top: 14, right: 24, bottom: 34, left: 60 };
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
      className="w-full h-full max-h-[225px]"
      role="img"
      aria-label="Monte-Carlo-Simulationsdiagramm über 10.000 Hände"
    >
      <defs>
        <clipPath id="mc-plot-clip">
          <rect x={pad.left} y={pad.top} width={plotW} height={plotH} />
        </clipPath>
      </defs>

      {tickValues.map((val, i) => {
        const y = yScale(val);
        return (
          <g key={i}>
            <line
              x1={pad.left}
              x2={width - pad.right}
              y1={y}
              y2={y}
              stroke="#272d37"
              strokeWidth="1"
            />
            <text
              x={pad.left - 10}
              y={y + 4}
              textAnchor="end"
              className="fill-zinc-400 text-[11px] font-mono"
            >
              {`${val > 0 ? '+' : ''}${val.toFixed(2).replace('.', ',')}`}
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
          stroke="#52525b"
          strokeWidth="1"
        />
      )}

      {xTicks.map((hand) => (
        <text
          key={hand}
          x={xScale(hand)}
          y={height - 13}
          textAnchor="middle"
          className="fill-zinc-400 text-[11px] font-mono"
        >
          {hand.toLocaleString('de-DE')}
        </text>
      ))}
      <text
        x={pad.left + plotW / 2}
        y={height - 1}
        textAnchor="middle"
        className="fill-zinc-500 text-[11px]"
      >
        Gespielte Hände (n)
      </text>

      <line
        x1={pad.left}
        x2={width - pad.right}
        y1={nashY}
        y2={nashY}
        stroke="#10b981"
        strokeWidth="1.8"
        strokeDasharray="6 4"
      />

      {showSecondTheory && (
        <line
          x1={pad.left}
          x2={width - pad.right}
          y1={theoryY}
          y2={theoryY}
          stroke="#a1a1aa"
          strokeWidth="1.5"
          strokeDasharray="3 4"
        />
      )}

      <g clipPath="url(#mc-plot-clip)">
        <path
          d={pathD}
          fill="none"
          stroke="#f4f4f5"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {last && (
          <circle
            cx={xScale(last.hand)}
            cy={yScale(last.avgEv)}
            r="4"
            fill="#f4f4f5"
            stroke="#0e1116"
            strokeWidth="2"
          />
        )}
      </g>
    </svg>
  );
};
