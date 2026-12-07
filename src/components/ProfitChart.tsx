import React from 'react';
import type { SimulationPoint } from '../engine/types';

interface ProfitChartProps {
  points: SimulationPoint[];
  gtoTheoreticalEv: number;
  brTheoreticalEv?: number;
  showBestResponse: boolean;
  mode: 'cumulative' | 'ev';
  visibleCount?: number;
}

export const ProfitChart: React.FC<ProfitChartProps> = ({
  points,
  gtoTheoreticalEv,
  brTheoreticalEv,
  showBestResponse,
  mode,
  visibleCount,
}) => {
  const width = 760;
  const height = 304;
  const pad = { top: 20, right: 24, bottom: 48, left: 60 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const activePoints =
    visibleCount !== undefined ? points.slice(0, Math.max(2, visibleCount)) : points;
  const maxHand = points.length > 0 ? points[points.length - 1].hand : 100;

  // Gather all Y values to compute a clean vertical scale
  const yValues: number[] = [0];
  for (const p of activePoints) {
    if (mode === 'cumulative') {
      yValues.push(p.gtoCumProfit, p.hand * gtoTheoreticalEv);
      if (showBestResponse && p.brCumProfit !== undefined) {
        yValues.push(p.brCumProfit);
        if (brTheoreticalEv !== undefined) {
          yValues.push(p.hand * brTheoreticalEv);
        }
      }
    } else {
      if (p.hand > 0) {
        yValues.push(p.gtoAvgEv);
        if (showBestResponse && p.brAvgEv !== undefined) {
          yValues.push(p.brAvgEv);
        }
      }
      yValues.push(gtoTheoreticalEv);
      if (showBestResponse && brTheoreticalEv !== undefined) {
        yValues.push(brTheoreticalEv);
      }
    }
  }

  let yMin = Math.min(...yValues);
  let yMax = Math.max(...yValues);
  if (Math.abs(yMax - yMin) < 1e-4) {
    yMin -= mode === 'cumulative' ? 10 : 0.1;
    yMax += mode === 'cumulative' ? 10 : 0.1;
  } else {
    const margin = (yMax - yMin) * 0.14;
    yMin -= margin;
    yMax += margin;
  }

  const xScale = (hand: number) =>
    pad.left + (maxHand > 0 ? (hand / maxHand) * plotW : 0);
  const yScale = (val: number) =>
    pad.top + plotH - ((val - yMin) / (yMax - yMin)) * plotH;

  const buildPath = (coords: Array<[number, number]>) =>
    coords
      .map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
      .join(' ');

  const filteredPoints =
    mode === 'ev' ? activePoints.filter((p) => p.hand > 0) : activePoints;

  const gtoPath = buildPath(
    filteredPoints.map((p) => [
      xScale(p.hand),
      yScale(mode === 'cumulative' ? p.gtoCumProfit : p.gtoAvgEv),
    ])
  );

  const brPath =
    showBestResponse
      ? buildPath(
          filteredPoints
            .filter((p) => p.brCumProfit !== undefined && p.brAvgEv !== undefined)
            .map((p) => [
              xScale(p.hand),
              yScale(mode === 'cumulative' ? p.brCumProfit! : p.brAvgEv!),
            ])
        )
      : '';

  const gtoTheoryPath =
    mode === 'cumulative'
      ? `M${xScale(0).toFixed(1)},${yScale(0).toFixed(1)} L${xScale(maxHand).toFixed(
          1
        )},${yScale(maxHand * gtoTheoreticalEv).toFixed(1)}`
      : `M${xScale(0).toFixed(1)},${yScale(gtoTheoreticalEv).toFixed(1)} L${xScale(
          maxHand
        ).toFixed(1)},${yScale(gtoTheoreticalEv).toFixed(1)}`;

  const brTheoryPath =
    showBestResponse && brTheoreticalEv !== undefined
      ? mode === 'cumulative'
        ? `M${xScale(0).toFixed(1)},${yScale(0).toFixed(1)} L${xScale(maxHand).toFixed(
            1
          )},${yScale(maxHand * brTheoreticalEv).toFixed(1)}`
        : `M${xScale(0).toFixed(1)},${yScale(brTheoreticalEv).toFixed(1)} L${xScale(
            maxHand
          ).toFixed(1)},${yScale(brTheoreticalEv).toFixed(1)}`
      : '';

  const yTicks = 5;
  const tickValues = Array.from({ length: yTicks }, (_, i) => {
    const t = i / (yTicks - 1);
    return yMin + t * (yMax - yMin);
  });

  const xTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(t * maxHand));

  const formatY = (v: number) => {
    if (mode === 'cumulative') {
      const rounded = Math.round(v);
      return `${rounded > 0 ? '+' : ''}${rounded}`;
    }
    return `${v > 0 ? '+' : ''}${v.toFixed(2)}`;
  };

  const zeroY = yScale(0);
  const lastPoint = filteredPoints[filteredPoints.length - 1];

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Simulations-Verlaufskurve"
      >
        {/* Horizontal grid lines */}
        {tickValues.map((val, i) => {
          const y = yScale(val);
          return (
            <g key={i}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={y}
                y2={y}
                stroke="rgba(148, 163, 184, 0.12)"
                strokeWidth="1"
              />
              <text
                x={pad.left - 10}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[11px] font-mono"
              >
                {formatY(val)}
              </text>
            </g>
          );
        })}

        {/* Zero baseline */}
        {zeroY >= pad.top && zeroY <= height - pad.bottom && (
          <line
            x1={pad.left}
            x2={width - pad.right}
            y1={zeroY}
            y2={zeroY}
            stroke="rgba(148, 163, 184, 0.35)"
            strokeWidth="1.2"
          />
        )}

        {/* X axis ticks */}
        {xTicks.map((hand, i) => {
          const x = xScale(hand);
          return (
            <text
              key={i}
              x={x}
              y={height - 24}
              textAnchor="middle"
              className="fill-slate-400 text-[11px] font-mono"
            >
              {hand.toLocaleString('de-DE')}
            </text>
          );
        })}

        {/* Axis title */}
        <text
          x={pad.left + plotW / 2}
          y={height - 5}
          textAnchor="middle"
          className="fill-slate-500 text-[10px] uppercase tracking-wider"
        >
          Gespielte Hände
        </text>

        {/* Exact theoretical lines (dashed) */}
        {brTheoryPath && (
          <path
            d={brTheoryPath}
            fill="none"
            stroke="#f59e0b"
            strokeOpacity="0.55"
            strokeWidth="1.6"
            strokeDasharray="6 5"
          />
        )}
        <path
          d={gtoTheoryPath}
          fill="none"
          stroke="#34d399"
          strokeOpacity="0.65"
          strokeWidth="1.8"
          strokeDasharray="6 5"
        />

        {/* Best Response empirical curve */}
        {brPath && (
          <path
            d={brPath}
            fill="none"
            stroke="#fbbf24"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* GTO empirical curve */}
        {gtoPath && (
          <path
            d={gtoPath}
            fill="none"
            stroke="#10b981"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* End dots */}
        {lastPoint && (
          <>
            <circle
              cx={xScale(lastPoint.hand)}
              cy={yScale(
                mode === 'cumulative' ? lastPoint.gtoCumProfit : lastPoint.gtoAvgEv
              )}
              r="4.5"
              className="fill-emerald-400 stroke-slate-950"
              strokeWidth="2"
            />
            {showBestResponse && lastPoint.brCumProfit !== undefined && (
              <circle
                cx={xScale(lastPoint.hand)}
                cy={yScale(
                  mode === 'cumulative'
                    ? lastPoint.brCumProfit
                    : lastPoint.brAvgEv ?? 0
                )}
                r="4.5"
                className="fill-amber-400 stroke-slate-950"
                strokeWidth="2"
              />
            )}
          </>
        )}
      </svg>

      {/* Legend */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs text-slate-300">
        <span className="inline-flex items-center gap-2">
          <span className="h-0.5 w-5 rounded bg-emerald-400" />
          GTO-Bot (Simulation)
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-0 w-5 border-t-2 border-dashed border-emerald-400/80" />
          GTO Exakter EV ({gtoTheoreticalEv >= 0 ? '+' : ''}
          {gtoTheoreticalEv.toFixed(3)}/Hand)
        </span>
        {showBestResponse && brTheoreticalEv !== undefined && (
          <>
            <span className="inline-flex items-center gap-2">
              <span className="h-0.5 w-5 rounded bg-amber-400" />
              Best Response (Exploitative)
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-0 w-5 border-t-2 border-dashed border-amber-400/80" />
              BR Exakter EV ({brTheoreticalEv >= 0 ? '+' : ''}
              {brTheoreticalEv.toFixed(3)}/Hand)
            </span>
          </>
        )}
      </div>
    </div>
  );
};
