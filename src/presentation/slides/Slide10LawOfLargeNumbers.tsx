import React from 'react';
import { NASH_P1_VALUE } from '../../engine/kuhn';
import { Latex } from '../Latex';
import {
  BulletList,
  FormulaBox,
  Reveal,
  SlideFrame,
  TransitionCue,
} from '../SlidePrimitives';

const SIGMA = Math.sqrt(593) / 18;
const Z95 = 1.96;
const THRESHOLD_N = 2279;

function toSvgPath(points: ReadonlyArray<{ x: number; y: number }>): string {
  return points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');
}

const LlnConvergenceChart: React.FC = () => {
  const width = 1020;
  const height = 270;
  const pad = { top: 24, right: 118, bottom: 42, left: 66 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const yMin = -0.95;
  const yMax = 0.85;

  const xScale = (n: number) =>
    pad.left + ((Math.log10(n) - 1) / 3) * plotW;
  const yScale = (v: number) =>
    pad.top + plotH - ((v - yMin) / (yMax - yMin)) * plotH;

  const sampleCount = 60;
  const upperPoints: Array<{ x: number; y: number }> = [];
  const lowerPoints: Array<{ x: number; y: number }> = [];

  for (let i = 0; i <= sampleCount; i++) {
    const n = Math.pow(10, 1 + (i / sampleCount) * 3);
    const margin = (Z95 * SIGMA) / Math.sqrt(n);
    upperPoints.push({ x: xScale(n), y: yScale(NASH_P1_VALUE + margin) });
    lowerPoints.push({ x: xScale(n), y: yScale(NASH_P1_VALUE - margin) });
  }

  const upperPath = toSvgPath(upperPoints);
  const lowerPath = toSvgPath(lowerPoints);
  const polygonPoints = [
    ...upperPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`),
    ...[...lowerPoints].reverse().map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`),
  ].join(' ');

  const yTicks = [0.8, 0.4, 0, -0.4, -0.8];
  const xTicks = [10, 100, 1000, 10000];
  const muY = yScale(NASH_P1_VALUE);
  const zeroY = yScale(0);
  const thresholdX = xScale(THRESHOLD_N);

  const landmarkDots = xTicks.flatMap((n) => {
    const margin = (Z95 * SIGMA) / Math.sqrt(n);
    const x = xScale(n);
    return [
      { key: `${n}-hi`, x, y: yScale(NASH_P1_VALUE + margin) },
      { key: `${n}-lo`, x, y: yScale(NASH_P1_VALUE - margin) },
    ];
  });

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-[265px] font-sans"
      role="img"
      aria-label="95-Prozent-Streubereich des Durchschnittsgewinns von 10 bis 10.000 Händen"
    >
      {/* Horizontal grid & Y labels */}
      {yTicks.map((val) => {
        const y = yScale(val);
        const isZero = val === 0;
        return (
          <g key={val}>
            <line
              x1={pad.left}
              x2={width - pad.right}
              y1={y}
              y2={y}
              stroke={isZero ? '#71717a' : '#e8e6e0'}
              strokeWidth={isZero ? '1.3' : '1'}
            />
            <text
              x={pad.left - 10}
              y={y + 4}
              textAnchor="end"
              className={`text-[12px] font-mono ${
                isZero ? 'fill-[#18181b] font-semibold' : 'fill-[#52525b]'
              }`}
            >
              {val > 0
                ? `+${val.toFixed(1).replace('.', ',')}`
                : val < 0
                ? `−${Math.abs(val).toFixed(1).replace('.', ',')}`
                : '0,0'}
            </text>
          </g>
        );
      })}

      {/* Vertical log-10 grid & X labels */}
      {xTicks.map((n) => {
        const x = xScale(n);
        return (
          <g key={n}>
            <line
              x1={x}
              x2={x}
              y1={pad.top}
              y2={pad.top + plotH}
              stroke="#eceae4"
              strokeWidth="1"
            />
            <text
              x={x}
              y={pad.top + plotH + 18}
              textAnchor="middle"
              className="fill-[#27272a] text-[12.5px] font-mono font-medium"
            >
              {n.toLocaleString('de-DE')}
            </text>
          </g>
        );
      })}

      <text
        x={pad.left + plotW / 2}
        y={height - 4}
        textAnchor="middle"
        className="fill-[#52525b] text-[12px]"
      >
        Anzahl Hände n (logarithmisch)
      </text>

      {/* 95% confidence funnel */}
      <polygon points={polygonPoints} fill="#0f766e" fillOpacity="0.13" />
      <path d={upperPath} fill="none" stroke="#0f766e" strokeWidth="2" />
      <path d={lowerPath} fill="none" stroke="#0f766e" strokeWidth="2" />

      {/* Theoretical mean μ = -1/18 */}
      <line
        x1={pad.left}
        x2={width - pad.right}
        y1={muY}
        y2={muY}
        stroke="#0f766e"
        strokeWidth="1.8"
        strokeDasharray="6 4"
      />
      <text
        x={width - pad.right + 10}
        y={muY + 4}
        textAnchor="start"
        className="fill-[#0f766e] text-[13px] font-mono font-semibold"
      >
        μ = −0,056
      </text>

      {/* Threshold n = 2279 vertical marker */}
      <line
        x1={thresholdX}
        x2={thresholdX}
        y1={62}
        y2={pad.top + plotH}
        stroke="#b45309"
        strokeWidth="1.6"
        strokeDasharray="4 4"
      />
      <circle
        cx={thresholdX}
        cy={zeroY}
        r="4.5"
        fill="#b45309"
        stroke="#faf9f6"
        strokeWidth="1.5"
      />
      <text
        x={thresholdX}
        y={52}
        textAnchor="middle"
        className="fill-[#b45309] text-[12px] font-semibold"
      >
        ab ~2.300: 95-%-Bereich &lt; 0
      </text>

      {/* Landmark dots */}
      {landmarkDots.map((dot) => (
        <circle
          key={dot.key}
          cx={dot.x}
          cy={dot.y}
          r="3.2"
          fill="#0f766e"
          stroke="#faf9f6"
          strokeWidth="1.2"
        />
      ))}

      {/* Non-overlapping interval annotations */}
      <text x={106} y={34} textAnchor="start" className="fill-[#0f766e] text-[12px] font-medium">
        n = 10: [−0,89 ; +0,78] (oft im Plus)
      </text>
      <text x={345} y={84} textAnchor="middle" className="fill-[#0f766e] text-[12px] font-medium">
        [−0,32 ; +0,21]
      </text>
      <text x={892} y={160} textAnchor="end" className="fill-[#0f766e] text-[12px] font-medium">
        [−0,08 ; −0,03]
      </text>
    </svg>
  );
};

export const Slide10LawOfLargeNumbers: React.FC<{ step: number }> = ({ step }) => {
  const isSoloStep1 = step <= 1;

  return (
    <SlideFrame subtitle="Warum eine einzelne Hand nichts über die Strategie beweist">
      <div className="flex-1 min-h-0 flex flex-col justify-evenly">
        {/* Step 1: Centered (FormulaBox + centered bullets below) at step 1; upper-third side-by-side at step >= 2 */}
        <Reveal
          step={step}
          at={1}
          className={isSoloStep1 ? 'flex-1 flex items-center justify-center' : ''}
        >
          <div
            className={`transition-all duration-300 ${
              isSoloStep1
                ? 'flex flex-col items-center gap-6'
                : 'grid grid-cols-[1.05fr_1.2fr] gap-8 items-center'
            }`}
          >
            <FormulaBox
              tone="emerald"
              label="Gesetz der großen Zahlen · Konvergenz"
              className={isSoloStep1 ? 'py-3.5 px-10' : 'py-2.5'}
            >
              <div className="space-y-1 text-center">
                <div className={isSoloStep1 ? 'text-[22px]' : 'text-[19px]'}>
                  <Latex tex="\varnothing_n \;\xrightarrow{\;n \to \infty\;}\; \mu = -\frac{1}{18} \approx -0{,}056" block />
                </div>
                <div className={isSoloStep1 ? 'text-[17px] text-[#3f3f46]' : 'text-[15px] text-[#3f3f46]'}>
                  <Latex tex="\text{Typische Abweichung} \approx \frac{\sigma}{\sqrt{n}}" />
                </div>
              </div>
            </FormulaBox>

            <div className={isSoloStep1 ? 'w-fit mx-auto' : undefined}>
              <BulletList
                size={isSoloStep1 ? 'md' : 'sm'}
                items={[
                  {
                    id: 'lln-1',
                    content: (
                      <>
                        <Latex tex="\varnothing_n" /> : eigener <strong>Durchschnittsgewinn</strong>{' '}
                        nach <Latex tex="n" /> Händen
                      </>
                    ),
                  },
                  {
                    id: 'lln-2',
                    content: (
                      <>
                        <Latex tex="\mu" /> : theoretischer <strong>Erwartungswert</strong> (
                        <Latex tex="-0{,}056" /> Chips/Hand)
                      </>
                    ),
                  },
                  {
                    id: 'lln-3',
                    content: (
                      <>
                        <Latex tex="\sigma" /> : <strong>Streuung</strong> je Hand (
                        <Latex tex="\approx 1{,}35" /> Chips — <Latex tex="24\times" /> größer als{' '}
                        <Latex tex="|\mu|" />)
                      </>
                    ),
                  },
                ]}
              />
            </div>
          </div>
        </Reveal>

        {/* Step 2: 95% Confidence Funnel Graph + Sample-Size Example */}
        <Reveal step={step} at={2} collapse>
          <div className="space-y-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-4">
                <div className="text-[14px] font-semibold text-[#18181b]">
                  Typischer 95-%-Streubereich nach <Latex tex="n" /> Händen (Spieler 1 im Gleichgewicht)
                </div>
                <div className="flex items-center gap-5 text-[12px] text-[#52525b]">
                  <span className="inline-flex items-center gap-1.5 text-[#0f766e] font-medium">
                    <span className="w-3.5 h-2.5 rounded-sm bg-[#0f766e]/20 border border-[#0f766e] inline-block" />
                    95-%-Streubereich
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#0f766e] font-medium">
                    <span className="w-4 h-0 border-t-2 border-dashed border-[#0f766e] inline-block" />
                    Erwartungswert <Latex tex="\mu = -\tfrac{1}{18}" />
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#b45309] font-medium">
                    <span className="w-4 h-0 border-t-2 border-dashed border-[#b45309] inline-block" />
                    Mindest-Stichprobe
                  </span>
                </div>
              </div>
              <LlnConvergenceChart />
            </div>

            <BulletList
              size="sm"
              items={[
                {
                  id: 'lln-sample',
                  content: (
                    <>
                      <strong className="text-[#b45309]">Rechenbeispiel Mindest-Stichprobe:</strong>{' '}
                      Ab wann ist der Effekt (<Latex tex="\tfrac{1}{18}" />) mit 95 % Sicherheit kein
                      Zufall mehr?{' '}
                      <span className="ml-2">
                        <Latex tex="1{,}96\cdot\frac{\sigma}{\sqrt{n}} < |\mu| \;\Longrightarrow\; n \ge 2.279 \approx \mathbf{2.300\text{ Hände}}" />
                      </span>
                    </>
                  ),
                },
              ]}
            />
          </div>
        </Reveal>
      </div>

      {/* Step 3: User's Exact Bridge Question */}
      <Reveal step={step} at={3} collapse>
        <TransitionCue question="Wir haben jetzt eine optimale Strategie — aber wie verhindern wir, dass eine einzige Pechsträhne uns bankrott macht?" />
      </Reveal>
    </SlideFrame>
  );
};
