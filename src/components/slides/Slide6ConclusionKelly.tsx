import React, { useMemo, useState } from 'react';
import { Frac, MVar, MathLine } from '../MathFormula';
import { ExplainDropdown } from '../ExplainDropdown';

const PRINCIPLES = [
  {
    num: '1',
    title: 'Erwartungswert',
    formula: 'EV = Σ P(Eᵢ)·xᵢ',
    detail:
      'Entscheidungen werden am langfristigen Durchschnitt gemessen, nicht daran, ob eine einzelne Hand zufällig gewonnen oder verloren wurde.',
  },
  {
    num: '2',
    title: 'Gesetz d. gr. Zahlen',
    formula: 'Øₙ → μ = −1/18',
    detail:
      'Auf wenige Hände dominiert Varianz (Glück). Über tausende Wiederholungen nähert sich das Ergebnis zuverlässig dem theoretischen Erwartungswert an.',
  },
  {
    num: '3',
    title: 'Satz von Bayes',
    formula: 'P(K | Bet) = 1/(1+α)',
    detail:
      'Jede Aktion des Gegners liefert neue Information und verschiebt die Wahrscheinlichkeiten seiner möglichen Karten (von 50/50 auf 75/25).',
  },
  {
    num: '4',
    title: 'Nash-Gleichgewicht',
    formula: 'α* = 1/3',
    detail:
      'Durch eine exakt ausbalancierte gemischte Strategie (1/3 Bluffs) wird der Gegner indifferent — keine Gegenstrategie kann dich langfristig schlagen.',
  },
  {
    num: '5',
    title: 'Pot Odds & MDF',
    formula: 'B/(P+2B) · P/(P+B)',
    detail:
      'Am River von Texas Hold’em greift exakt dieselbe Mathematik: Bei einer Pot-Bet liegt die optimale Bluff-Frequenz wieder bei genau 1/3.',
  },
];

export const Slide6ConclusionKelly: React.FC = () => {
  const [p, setP] = useState<number>(0.6);
  const [b, setB] = useState<number>(1.0);
  const [selectedPrinciple, setSelectedPrinciple] = useState<string | null>(null);

  const q = 1 - p;
  const rawKelly = (b * p - q) / b;
  const kelly = Math.max(0, Math.min(1, rawKelly));
  const hasEdge = rawKelly > 1e-6;

  const pct = (v: number) => `${(v * 100).toFixed(1).replace('.', ',')} %`;

  const activePrinciple = PRINCIPLES.find((item) => item.num === selectedPrinciple);

  return (
    <div className="min-h-full flex flex-col gap-3.5">
      {/* Big Beamer Header */}
      <h2 className="text-2xl lg:text-3xl font-semibold tracking-tight text-zinc-100 shrink-0">
        Fazit &amp; Ausblick: Von der Spieltheorie an die Börse
      </h2>

      {/* Clean 5 Main Statements Strip (clickable to expand concise review explanation) */}
      <div className="panel rounded-xl p-4 space-y-3 shrink-0">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:divide-x md:divide-zinc-800">
          {PRINCIPLES.map((item, idx) => {
            const active = selectedPrinciple === item.num;
            return (
              <button
                key={item.num}
                type="button"
                onClick={() =>
                  setSelectedPrinciple((cur) => (cur === item.num ? null : item.num))
                }
                className={`text-left space-y-1 transition-colors rounded-lg p-1.5 -m-1.5 hover:bg-zinc-800/40 ${
                  idx > 0 ? 'md:pl-4 md:rounded-l-none' : ''
                }`}
              >
                <div className="text-sm lg:text-base font-semibold text-zinc-100">
                  <span className="font-mono text-zinc-500 mr-1.5">{item.num}.</span>
                  {item.title}
                </div>
                <div className="font-mono text-xs lg:text-sm text-emerald-400">
                  {item.formula}
                </div>
                <div className="text-[11px] text-zinc-500">
                  {active ? '▾ Ausblenden' : '▸ Erklärung'}
                </div>
              </button>
            );
          })}
        </div>

        {activePrinciple && (
          <div className="pt-3 border-t border-zinc-800 text-sm text-zinc-300 leading-relaxed animate-deal">
            <strong className="text-zinc-100">
              {activePrinciple.num}. {activePrinciple.title}:
            </strong>{' '}
            {activePrinciple.detail}
          </div>
        )}
      </div>

      {/* Bottom: Big Clean Kelly Criterion Section */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-4 min-h-0">
        {/* Left: Kelly Formula & Sliders */}
        <div className="panel rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-base lg:text-lg font-semibold text-zinc-100">
                Kelly-Kriterium (Kapital-Management)
              </h3>
              <span
                className={`text-2xl lg:text-3xl font-mono font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                  hasEdge ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                f* = {pct(kelly)}
              </span>
            </div>

            <div className="bg-[#0e1116] border border-zinc-800 rounded-lg px-4 py-2.5 flex justify-center text-lg lg:text-xl text-zinc-100">
              <MathLine>
                <MVar sup="*">f</MVar> ={' '}
                <Frac
                  num={
                    <span>
                      <MVar>b</MVar> · <MVar>p</MVar> − <MVar>q</MVar>
                    </span>
                  }
                  den={<MVar>b</MVar>}
                  size="sm"
                />
                <span>=</span>
                <Frac
                  num={`${b.toFixed(1).replace('.', ',')} · ${p
                    .toFixed(2)
                    .replace('.', ',')} − ${q.toFixed(2).replace('.', ',')}`}
                  den={b.toFixed(1).replace('.', ',')}
                  size="sm"
                />
                <span>= {hasEdge ? pct(kelly) : '0 %'}</span>
              </MathLine>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-sm lg:text-base">
                  <span className="text-zinc-300">
                    Gewinnchance <MVar>p</MVar>
                  </span>
                  <span className="font-mono font-semibold text-zinc-100">
                    {pct(p)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={0.95}
                  step={0.01}
                  value={p}
                  onChange={(e) => setP(parseFloat(e.target.value))}
                  className="w-full"
                  aria-label="Gewinnwahrscheinlichkeit p"
                />
                <div className="text-xs font-mono text-zinc-500">
                  q = 1 − p = {pct(q)}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-sm lg:text-base">
                  <span className="text-zinc-300">
                    Netto-Quote <MVar>b</MVar>
                  </span>
                  <span className="font-mono font-semibold text-zinc-100">
                    {b.toFixed(1).replace('.', ',')} : 1
                  </span>
                </div>
                <input
                  type="range"
                  min={0.2}
                  max={5.0}
                  step={0.1}
                  value={b}
                  onChange={(e) => setB(parseFloat(e.target.value))}
                  className="w-full"
                  aria-label="Netto-Quote b"
                />
                <div className="text-xs font-mono text-zinc-500">
                  Gewinn pro 1 € Einsatz
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {hasEdge ? (
              <div className="h-3 w-full rounded-full overflow-hidden flex bg-zinc-800">
                <div
                  style={{ width: `${kelly * 100}%` }}
                  className="bg-emerald-500 transition-all duration-150"
                />
              </div>
            ) : (
              <p className="text-sm text-rose-400">
                Kein Vorteil (b · p − q ≤ 0) → nicht einsetzen (f* = 0 %).
              </p>
            )}

            <ExplainDropdown title="Erklärung: Kelly-Kriterium & Brücke zur Börse">
              <p>
                Selbst bei positivem Erwartungswert (z. B. <strong>60 %</strong> Gewinnchance bei
                Quote <strong>1:1</strong>) wäre es fatal, 100 % seines Kapitals zu setzen: Ein
                einziger Verlust bedeutet den Totalverlust.
              </p>
              <p>
                Die Kelly-Formel <span className="font-mono text-zinc-100">f* = (b·p − q) / b</span>{' '}
                berechnet genau den Kapitalanteil, der das langfristige exponentielle Wachstum
                maximiert (hier <strong>{pct(kelly)}</strong>). Setzt man mehr als{' '}
                <span className="font-mono">2 · f*</span>, schrumpft das Kapital langfristig trotz
                mathematischem Vorteil!
              </p>
              <p>
                Quantitative Hedgefonds und professionelle Investoren nutzen dasselbe Prinzip, um
                Positionsgrößen im Portfolio optimal zu steuern.
              </p>
            </ExplainDropdown>
          </div>
        </div>

        {/* Right: Clean SVG Growth Curve */}
        <div className="panel rounded-xl p-5 flex flex-col justify-between gap-2 min-h-[230px]">
          <div className="flex items-baseline justify-between">
            <h3 className="text-base lg:text-lg font-semibold text-zinc-100">
              Wachstumsrate g(f)
            </h3>
            <span className="text-xs font-mono text-zinc-400">
              Maximum bei f* = {pct(kelly)}
            </span>
          </div>

          <div className="flex-1 flex items-center justify-center">
            <KellyGrowthChart p={p} b={b} kelly={kelly} hasEdge={hasEdge} />
          </div>
        </div>
      </div>
    </div>
  );
};

interface KellyGrowthChartProps {
  p: number;
  b: number;
  kelly: number;
  hasEdge: boolean;
}

const KellyGrowthChart: React.FC<KellyGrowthChartProps> = ({
  p,
  b,
  kelly,
  hasEdge,
}) => {
  const width = 460;
  const height = 200;
  const pad = { top: 20, right: 20, bottom: 32, left: 46 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const { coords, maxG, minG, peakG } = useMemo(() => {
    const q = 1 - p;
    const pts: Array<{ f: number; g: number }> = [];
    const steps = 95;
    for (let i = 0; i <= steps; i++) {
      const f = (i / steps) * 0.96;
      const g = p * Math.log(1 + b * f) + q * Math.log(Math.max(1e-6, 1 - f));
      pts.push({ f, g });
    }
    const peak =
      hasEdge && kelly < 0.99
        ? p * Math.log(1 + b * kelly) + q * Math.log(1 - kelly)
        : 0;
    const hi = Math.max(0.05, peak * 1.35);
    const lo = -hi * 1.15;
    return { coords: pts, maxG: hi, minG: lo, peakG: peak };
  }, [p, b, kelly, hasEdge]);

  const xScale = (f: number) => pad.left + f * plotW;
  const yScale = (g: number) => {
    const clamped = Math.max(minG, Math.min(maxG, g));
    return pad.top + plotH - ((clamped - minG) / (maxG - minG)) * plotH;
  };

  const zeroY = yScale(0);
  const pathD = coords
    .map(
      (pt, idx) =>
        `${idx === 0 ? 'M' : 'L'}${xScale(pt.f).toFixed(1)},${yScale(pt.g).toFixed(
          1
        )}`
    )
    .join(' ');

  const peakX = xScale(kelly);
  const peakY = yScale(peakG);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-full max-h-[225px]"
      role="img"
      aria-label="Kelly-Wachstumskurve g(f)"
    >
      <defs>
        <clipPath id="kelly-clip">
          <rect x={pad.left} y={pad.top} width={plotW} height={plotH} />
        </clipPath>
      </defs>

      <line
        x1={pad.left}
        x2={width - pad.right}
        y1={zeroY}
        y2={zeroY}
        stroke="#52525b"
        strokeWidth="1"
      />
      <text
        x={pad.left - 8}
        y={zeroY + 4}
        textAnchor="end"
        className="fill-zinc-400 text-[10px] font-mono"
      >
        0 %
      </text>

      {[0, 0.25, 0.5, 0.75, 1].map((f) => (
        <g key={f}>
          <line
            x1={xScale(f)}
            x2={xScale(f)}
            y1={pad.top}
            y2={pad.top + plotH}
            stroke="#272d37"
            strokeWidth="1"
          />
          <text
            x={xScale(f)}
            y={height - 13}
            textAnchor="middle"
            className="fill-zinc-400 text-[10px] font-mono"
          >
            {Math.round(f * 100)} %
          </text>
        </g>
      ))}
      <text
        x={pad.left + plotW / 2}
        y={height - 1}
        textAnchor="middle"
        className="fill-zinc-500 text-[10px]"
      >
        Kapitalanteil f
      </text>

      <g clipPath="url(#kelly-clip)">
        <path
          d={pathD}
          fill="none"
          stroke={hasEdge ? '#10b981' : '#f43f5e'}
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {hasEdge && (
          <>
            <line
              x1={peakX}
              x2={peakX}
              y1={peakY}
              y2={pad.top + plotH}
              stroke="#71717a"
              strokeWidth="1.2"
              strokeDasharray="4 3"
            />
            <circle
              cx={peakX}
              cy={peakY}
              r="4.5"
              fill="#10b981"
              stroke="#0e1116"
              strokeWidth="2"
            />
          </>
        )}
      </g>

      {hasEdge && (
        <text
          x={Math.min(width - pad.right - 34, Math.max(pad.left + 34, peakX))}
          y={Math.max(pad.top + 12, peakY - 9)}
          textAnchor="middle"
          className="fill-zinc-100 text-[11px] font-mono font-semibold"
        >
          f* = {(kelly * 100).toFixed(0)} %
        </text>
      )}
    </svg>
  );
};
