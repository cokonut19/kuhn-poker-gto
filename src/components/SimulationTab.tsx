import React, { useEffect, useMemo, useState } from 'react';
import type { CustomOpponentParams, StrategyProfile } from '../engine/types';
import {
  DEFAULT_CUSTOM_PARAMS,
  PRESET_OPPONENTS,
  computeMinimaxMatrix,
  createCustomStrategy,
  createGtoStrategy,
  runSimulation,
} from '../engine/kuhn';
import { ProfitChart } from './ProfitChart';

interface SimulationTabProps {
  gtoAlpha: number;
  onAlphaChange: (alpha: number) => void;
}

type SimSubView = 'duel' | 'minimax';

const PRESET_ORDER = ['maniac', 'passive', 'calling_station', 'random', 'gto'] as const;

function fmtEv(v: number): string {
  const clean = Math.abs(v) < 0.0005 ? 0 : v;
  return `${clean > 0 ? '+' : ''}${clean.toFixed(3).replace('.', ',')}`;
}

export const SimulationTab: React.FC<SimulationTabProps> = ({
  gtoAlpha,
  onAlphaChange,
}) => {
  const [subView, setSubView] = useState<SimSubView>('duel');
  const [selectedOpponentKey, setSelectedOpponentKey] = useState<string>('maniac');
  const [customParams, setCustomParams] =
    useState<CustomOpponentParams>(DEFAULT_CUSTOM_PARAMS);
  const [numHands, setNumHands] = useState<number>(2000);
  const [showBestResponse, setShowBestResponse] = useState<boolean>(true);
  const [chartMode, setChartMode] = useState<'cumulative' | 'ev'>('cumulative');
  const [seed, setSeed] = useState<number>(1337);
  const [animProgress, setAnimProgress] = useState<number>(1);

  const gtoBot = useMemo(() => createGtoStrategy(gtoAlpha), [gtoAlpha]);

  const opponent: StrategyProfile = useMemo(() => {
    if (selectedOpponentKey === 'custom') {
      return createCustomStrategy(customParams);
    }
    return PRESET_OPPONENTS[selectedOpponentKey] ?? PRESET_OPPONENTS.maniac;
  }, [selectedOpponentKey, customParams]);

  const sim = useMemo(
    () => runSimulation(gtoBot, opponent, numHands, true, seed),
    [gtoBot, opponent, numHands, seed]
  );

  useEffect(() => {
    setAnimProgress(0);
    let rafId = 0;
    const start = performance.now();
    const duration = 700;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setAnimProgress(eased);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [sim]);

  const visibleCount = Math.max(2, Math.round(animProgress * sim.points.length));

  const minimax = useMemo(() => {
    const pool = [
      gtoBot,
      PRESET_OPPONENTS.maniac,
      PRESET_OPPONENTS.passive,
      PRESET_OPPONENTS.calling_station,
      PRESET_OPPONENTS.random,
    ];
    return computeMinimaxMatrix(pool);
  }, [gtoBot]);

  const triggerResimulate = () => {
    setSeed((s) => (s * 1664525 + 1013904223) >>> 0);
  };

  return (
    <div className="space-y-3.5 md:space-y-4">
      {/* Sub-navigation & Alpha */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg bg-white border border-neutral-200 p-0.5">
          <button
            type="button"
            onClick={() => setSubView('duel')}
            className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
              subView === 'duel'
                ? 'bg-neutral-900 text-white'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Duell-Simulation
          </button>
          <button
            type="button"
            onClick={() => setSubView('minimax')}
            className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
              subView === 'minimax'
                ? 'bg-neutral-900 text-white'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Minimax-Matrix
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs text-neutral-600">
          <span>
            GTO <span className="font-mono font-medium text-neutral-900">α = {(gtoAlpha * 100).toFixed(1).replace('.', ',')}%</span>
          </span>
          <input
            type="range"
            min={0}
            max={1 / 3}
            step={1 / 300}
            value={gtoAlpha}
            onChange={(e) => onAlphaChange(parseFloat(e.target.value))}
            className="w-24"
            aria-label="GTO Parameter Alpha"
          />
        </div>
      </div>

      {subView === 'duel' ? (
        <div className="space-y-3.5 md:space-y-4">
          {/* Controls */}
          <div className="bg-white border border-neutral-200 rounded-xl p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {PRESET_ORDER.map((key) => {
                  const p = PRESET_OPPONENTS[key];
                  const active = selectedOpponentKey === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedOpponentKey(key)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                        active
                          ? 'bg-neutral-900 text-white border-neutral-900'
                          : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50'
                      }`}
                    >
                      {p.shortName}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setSelectedOpponentKey('custom')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                    selectedOpponentKey === 'custom'
                      ? 'bg-neutral-900 text-white border-neutral-900'
                      : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50'
                  }`}
                >
                  Eigener Gegner
                </button>
              </div>

              <div className="flex items-center gap-2">
                {[500, 2000, 10000].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setNumHands(n)}
                    className={`rounded-md px-2.5 py-1 text-xs font-mono border transition-colors ${
                      numHands === n
                        ? 'bg-neutral-100 text-neutral-900 border-neutral-300 font-semibold'
                        : 'bg-white text-neutral-500 border-neutral-200 hover:text-neutral-900'
                    }`}
                  >
                    {n.toLocaleString('de-DE')}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={triggerResimulate}
                  className="rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-medium text-xs px-3 py-1.5 transition-colors"
                >
                  Neu starten
                </button>
              </div>
            </div>

            {selectedOpponentKey === 'custom' ? (
              <div className="pt-3 border-t border-neutral-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {(
                  [
                    { key: 'bluffRate', label: 'Bluff (Bube)' },
                    { key: 'valueBetRate', label: 'Bet (König)' },
                    { key: 'queenBetRate', label: 'Bet (Dame)' },
                    { key: 'queenCallRate', label: 'Call (Dame)' },
                    { key: 'jackCallRate', label: 'Call (Bube)' },
                  ] as const
                ).map((slider) => (
                  <label key={slider.key} className="space-y-1.5 block">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-neutral-700">{slider.label}</span>
                      <span className="font-mono text-neutral-900 font-medium">
                        {Math.round(customParams[slider.key] * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={customParams[slider.key]}
                      onChange={(e) =>
                        setCustomParams((prev) => ({
                          ...prev,
                          [slider.key]: parseFloat(e.target.value),
                        }))
                      }
                      className="w-full"
                    />
                  </label>
                ))}
              </div>
            ) : (
              <p className="text-xs text-neutral-500">{opponent.description}</p>
            )}
          </div>

          {/* Clean Single-Strip Metrics */}
          <div className="bg-white border border-neutral-200 rounded-xl px-4 sm:px-5 py-3 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            <div>
              <div className="text-xs text-neutral-500">Exakter GTO-EV / Hand</div>
              <div className="mt-0.5 text-xl font-semibold font-mono text-emerald-700">
                {fmtEv(sim.gtoTheoreticalEv)}
              </div>
            </div>

            <div>
              <div className="text-xs text-neutral-500">Simulierter Gewinn</div>
              <div className="mt-0.5 text-xl font-semibold font-mono text-neutral-900">
                {sim.gtoTotalProfit > 0 ? '+' : ''}
                {sim.gtoTotalProfit.toLocaleString('de-DE')} Chips
              </div>
            </div>

            <div>
              <div className="text-xs text-neutral-500">Best Response EV / Hand</div>
              <div className="mt-0.5 text-xl font-semibold font-mono text-amber-700">
                {fmtEv(sim.brTheoreticalEv)}
              </div>
            </div>

            <div>
              <div className="text-xs text-neutral-500">Exploit-Lücke (BR − GTO)</div>
              <div className="mt-0.5 text-xl font-semibold font-mono text-neutral-900">
                {fmtEv(sim.exploitabilityGap)}
              </div>
            </div>
          </div>

          {/* Chart */}
          <div className="bg-white border border-neutral-200 rounded-xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-neutral-900">
                GTO-Bot vs. {opponent.name}
              </h2>

              <div className="flex items-center gap-2 text-xs">
                <div className="inline-flex rounded-lg border border-neutral-200 p-0.5">
                  <button
                    type="button"
                    onClick={() => setChartMode('cumulative')}
                    className={`rounded-md px-2.5 py-1 font-medium ${
                      chartMode === 'cumulative'
                        ? 'bg-neutral-900 text-white'
                        : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    Gesamtgewinn
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartMode('ev')}
                    className={`rounded-md px-2.5 py-1 font-medium ${
                      chartMode === 'ev'
                        ? 'bg-neutral-900 text-white'
                        : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    Ø EV / Hand
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowBestResponse((v) => !v)}
                  className={`rounded-lg px-2.5 py-1.5 border font-medium transition-colors ${
                    showBestResponse
                      ? 'bg-amber-50 border-amber-300 text-amber-800'
                      : 'bg-white border-neutral-200 text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Best Response: {showBestResponse ? 'An' : 'Aus'}
                </button>
              </div>
            </div>

            <ProfitChart
              points={sim.points}
              gtoTheoreticalEv={sim.gtoTheoreticalEv}
              brTheoreticalEv={sim.brTheoreticalEv}
              showBestResponse={showBestResponse}
              mode={chartMode}
              visibleCount={visibleCount}
            />

            <p className="text-xs text-neutral-600 leading-relaxed pt-2 border-t border-neutral-100">
              {selectedOpponentKey === 'gto'
                ? 'Gegen einen zweiten GTO-Spieler ist der exakte Erwartungswert 0,000 (P1: −1/18, P2: +1/18). Keine Strategie kann GTO langfristig schlagen.'
                : selectedOpponentKey === 'passive'
                ? `Gegen einen extrem passiven Spieler gewinnt GTO im Schnitt ${fmtEv(
                    sim.gtoTheoreticalEv
                  )} Chips/Hand. Die Best Response verzichtet gegen fehlende Bluffs komplett auf Dame-Calls und erreicht ${fmtEv(
                    sim.brTheoreticalEv
                  )}/Hand.`
                : `Durch die unausbalancierte Spielweise des Gegners erzielt bereits GTO einen positiven Erwartungswert von ${fmtEv(
                    sim.gtoTheoreticalEv
                  )} Chips/Hand, ohne selbst angreifbar zu sein. Best Response schöpft bis zu ${fmtEv(
                    sim.brTheoreticalEv
                  )}/Hand ab.`}
            </p>
          </div>
        </div>
      ) : (
        /* Minimax Matrix */
        <div className="bg-white border border-neutral-200 rounded-xl p-4 sm:p-5 space-y-3.5">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-neutral-900">
              Minimax-Auszahlungsmatrix
            </h2>
            <p className="text-xs text-neutral-500">
              Exakter Erwartungswert (Chips/Hand bei Positionswechsel) der Zeilen- gegen die Spalten-Strategie.
            </p>
          </div>

          <div className="w-full">
            <table className="w-full table-fixed text-[10px] sm:text-xs md:text-sm border-collapse">
              <thead>
                <tr className="border-b border-neutral-200 text-neutral-500 align-bottom">
                  <th className="w-[18%] py-2 pr-2 text-left font-medium leading-tight">
                    Strategie
                  </th>
                  {minimax.strategies.map((s) => {
                    const headerLines: Record<string, [string, string?]> = {
                      gto: ['GTO', '(Nash)'],
                      maniac: ['Hyper-', 'Aggressiv'],
                      passive: ['Extrem', 'Passiv'],
                      calling_station: ['Calling', 'Station'],
                      random: ['Zufall', '(50/50)'],
                    };
                    const [l1, l2] = headerLines[s.id] ?? [s.shortName];
                    return (
                      <th
                        key={s.id}
                        className="w-[11.2%] py-2 px-1 sm:px-2 text-center font-medium leading-tight"
                      >
                        <div>{l1}</div>
                        {l2 && <div className="text-[10px] sm:text-[11px] text-neutral-400 font-normal">{l2}</div>}
                      </th>
                    );
                  })}
                  <th className="w-[13%] py-2 px-1 sm:px-2 text-center font-medium leading-tight border-l border-neutral-200">
                    <div>Worst-Case</div>
                    <div className="text-[10px] sm:text-[11px] text-neutral-400 font-normal">(Tabelle)</div>
                  </th>
                  <th className="w-[13%] py-2 pl-1 sm:pl-2 text-center font-medium leading-tight">
                    <div>Worst-Case</div>
                    <div className="text-[10px] sm:text-[11px] text-neutral-400 font-normal">(Best Resp.)</div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {minimax.rows.map((row) => {
                  const isBestGlobal =
                    Math.abs(row.globalWorstCase - minimax.bestGlobalWorstCase) < 1e-6;
                  return (
                    <tr key={row.strategy.id}>
                      <td
                        className={`py-2.5 pr-2 font-medium leading-tight ${
                          isBestGlobal ? 'text-emerald-800' : 'text-neutral-800'
                        }`}
                      >
                        {row.strategy.shortName}
                      </td>

                      {row.evAgainst.map((ev, colIdx) => {
                        const clean = Math.abs(ev) < 0.0005 ? 0 : ev;
                        const textColor =
                          clean > 0.001
                            ? 'text-emerald-700 bg-emerald-50/60'
                            : clean < -0.001
                            ? 'text-rose-700 bg-rose-50/50'
                            : 'text-neutral-500';
                        return (
                          <td
                            key={colIdx}
                            className={`py-2.5 px-1 sm:px-2 text-center font-mono tabular-nums ${textColor}`}
                          >
                            {fmtEv(clean)}
                          </td>
                        );
                      })}

                      <td
                        className={`py-2.5 px-1 sm:px-2 text-center font-mono tabular-nums font-medium border-l border-neutral-200 ${
                          Math.abs(row.tableWorstCase - minimax.bestTableWorstCase) < 1e-6
                            ? 'text-emerald-700'
                            : 'text-rose-700'
                        }`}
                      >
                        {fmtEv(row.tableWorstCase)}
                      </td>

                      <td
                        className={`py-2.5 pl-1 sm:pl-2 text-center font-mono tabular-nums font-semibold ${
                          isBestGlobal
                            ? 'text-emerald-800 bg-emerald-50'
                            : 'text-rose-700'
                        }`}
                      >
                        {fmtEv(row.globalWorstCase)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-neutral-600 leading-relaxed pt-2 border-t border-neutral-100">
            Nach dem Minimax-Theorem maximiert nur GTO den minimal garantierten Erwartungswert (
            <span className="font-mono">0,000</span>). Jede abweichende Strategie hat gegen eine Best Response einen strikt negativen Worst-Case.
          </p>
        </div>
      )}
    </div>
  );
};
