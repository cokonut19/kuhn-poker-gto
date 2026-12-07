import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  Crown,
  Play,
  ShieldCheck,
  Sliders,
  Swords,
  Zap,
} from 'lucide-react';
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

  // Smooth chart draw-in animation whenever simulation parameters or seed change
  useEffect(() => {
    setAnimProgress(0);
    let rafId = 0;
    const start = performance.now();
    const duration = 900;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setAnimProgress(eased);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [sim]);

  const visibleCount = Math.max(
    2,
    Math.round(animProgress * sim.points.length)
  );

  // Exact Minimax Matrix across GTO + 4 archetypes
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
    <div className="space-y-5">
      {/* Clean Sub-View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-slate-900 border border-slate-800 p-1">
          <button
            type="button"
            onClick={() => setSubView('duel')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              subView === 'duel'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Swords className="w-4 h-4" />
            Duell-Simulation
          </button>
          <button
            type="button"
            onClick={() => setSubView('minimax')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              subView === 'minimax'
                ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Minimax-Matrix
          </button>
        </div>

        {/* Global GTO alpha quick control */}
        <div className="flex items-center gap-3 rounded-xl bg-slate-900/80 border border-slate-800 px-3.5 py-2">
          <span className="text-xs font-medium text-slate-300 whitespace-nowrap">
            GTO-Parameter{' '}
            <span className="font-mono text-emerald-300">
              α = {(gtoAlpha * 100).toFixed(1).replace('.', ',')}%
            </span>
          </span>
          <input
            type="range"
            min={0}
            max={1 / 3}
            step={1 / 300}
            value={gtoAlpha}
            onChange={(e) => onAlphaChange(parseFloat(e.target.value))}
            className="w-24 sm:w-28"
            aria-label="GTO Parameter Alpha"
          />
          <div className="hidden sm:flex items-center gap-1">
            {[
              { label: '0', val: 0 },
              { label: '1/6', val: 1 / 6 },
              { label: '1/3', val: 1 / 3 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => onAlphaChange(preset.val)}
                className={`rounded px-1.5 py-0.5 text-[11px] font-mono transition ${
                  Math.abs(gtoAlpha - preset.val) < 0.005
                    ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-500/40'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {subView === 'duel' ? (
        <div className="space-y-5">
          {/* Opponent Selection Bar */}
          <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
                Gegnertyp wählen
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                {[500, 2000, 10000].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setNumHands(n)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-mono font-semibold transition ${
                      numHands === n
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 border border-slate-700/60'
                    }`}
                  >
                    {n.toLocaleString('de-DE')} Hände
                  </button>
                ))}
                <button
                  type="button"
                  onClick={triggerResimulate}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs px-3.5 py-1.5 transition"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Neu simulieren
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {PRESET_ORDER.map((key) => {
                const p = PRESET_OPPONENTS[key];
                const active = selectedOpponentKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedOpponentKey(key)}
                    className={`rounded-xl p-3 text-left transition border ${
                      active
                        ? 'bg-emerald-500/15 border-emerald-400/60 text-white shadow-[0_0_20px_rgba(16,185,129,0.15)]'
                        : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-bold leading-snug">{p.shortName}</div>
                    <div className="mt-1 text-[11px] text-slate-400 line-clamp-2 leading-tight">
                      {key === 'gto'
                        ? 'Nash vs. Nash'
                        : key === 'maniac'
                        ? 'Blufft & callt extrem oft'
                        : key === 'passive'
                        ? 'Keine Bluffs, foldet Q'
                        : key === 'calling_station'
                        ? 'Callt fast alles'
                        : '50/50 Zufallszüge'}
                    </div>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setSelectedOpponentKey('custom')}
                className={`rounded-xl p-3 text-left transition border ${
                  selectedOpponentKey === 'custom'
                    ? 'bg-indigo-500/20 border-indigo-400/60 text-white shadow-[0_0_20px_rgba(99,102,241,0.18)]'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-bold leading-snug flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-indigo-400" />
                  Eigener Gegner
                </div>
                <div className="mt-1 text-[11px] text-slate-400 leading-tight">
                  Bluff- & Call-Regler live einstellen
                </div>
              </button>
            </div>

            {/* Opponent Description or Custom Sliders */}
            {selectedOpponentKey === 'custom' ? (
              <div className="rounded-xl bg-slate-950/75 border border-indigo-500/30 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {(
                  [
                    {
                      key: 'bluffRate',
                      label: 'Bluff-Rate (Bube)',
                      gtoRef: 'GTO: 17–33%',
                    },
                    {
                      key: 'valueBetRate',
                      label: 'Value-Bet (König)',
                      gtoRef: 'GTO: 50–100%',
                    },
                    {
                      key: 'queenBetRate',
                      label: 'Bet mit Dame',
                      gtoRef: 'GTO: 0%',
                    },
                    {
                      key: 'queenCallRate',
                      label: 'Call mit Dame',
                      gtoRef: 'GTO: 33–50%',
                    },
                    {
                      key: 'jackCallRate',
                      label: 'Hero-Call (Bube)',
                      gtoRef: 'GTO: 0%',
                    },
                  ] as const
                ).map((slider) => (
                  <label key={slider.key} className="space-y-1.5 block">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-200">{slider.label}</span>
                      <span className="font-mono text-indigo-300 font-semibold">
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
                    <div className="text-[10px] text-slate-500 font-mono">
                      {slider.gtoRef}
                    </div>
                  </label>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                <strong className="text-slate-200">{opponent.name}:</strong>{' '}
                {opponent.description}
              </p>
            )}
          </div>

          {/* 4 Exact vs Empirical Metric Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-2xl bg-slate-900/80 border border-emerald-500/30 p-4">
              <div className="text-xs font-medium text-emerald-300 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                Exakter GTO-EV / Hand
              </div>
              <div className="mt-1 text-2xl font-bold font-mono text-emerald-400">
                {fmtEv(sim.gtoTheoreticalEv)}
              </div>
              <div className="mt-1 text-[11px] text-slate-400 font-mono">
                P1: {fmtEv(sim.gtoTheoreticalP1)} · P2: {fmtEv(sim.gtoTheoreticalP2)}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4">
              <div className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                Simulierter GTO-Gewinn
              </div>
              <div
                className={`mt-1 text-2xl font-bold font-mono ${
                  sim.gtoTotalProfit >= 0 ? 'text-emerald-300' : 'text-rose-400'
                }`}
              >
                {sim.gtoTotalProfit > 0 ? '+' : ''}
                {sim.gtoTotalProfit.toLocaleString('de-DE')}{' '}
                <span className="text-xs font-sans font-normal text-slate-400">Chips</span>
              </div>
              <div className="mt-1 text-[11px] text-slate-400 font-mono">
                Empirisch: {fmtEv(sim.gtoEmpiricalEv)} / Hand
              </div>
            </div>

            <div className="rounded-2xl bg-slate-900/80 border border-amber-400/30 p-4">
              <div className="text-xs font-medium text-amber-300 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" />
                Best Response EV / Hand
              </div>
              <div className="mt-1 text-2xl font-bold font-mono text-amber-300">
                {fmtEv(sim.brTheoreticalEv)}
              </div>
              <div className="mt-1 text-[11px] text-slate-400">
                Maximal mögliches Ausbeuten
              </div>
            </div>

            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4">
              <div className="text-xs font-medium text-slate-400">
                Exploit-Lücke (BR − GTO)
              </div>
              <div className="mt-1 text-2xl font-bold font-mono text-slate-100">
                {fmtEv(sim.exploitabilityGap)}
              </div>
              <div className="mt-1 text-[11px] text-slate-400">
                {sim.exploitabilityGap < 0.005
                  ? 'Gegner spielt nahe am Gleichgewicht'
                  : 'Zusatzgewinn durch gezieltes Anpassen'}
              </div>
            </div>
          </div>

          {/* Chart Card */}
          <div className="rounded-2xl bg-slate-900/85 border border-slate-800 p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-white">
                  GTO-Bot vs. {opponent.name}
                </h3>
                <p className="text-xs text-slate-400">
                  Gestrichelte Linien zeigen den exakten analytischen Erwartungswert (über alle 6 Kartenverteilungen).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-lg bg-slate-950 border border-slate-800 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setChartMode('cumulative')}
                    className={`rounded-md px-2.5 py-1 font-medium transition ${
                      chartMode === 'cumulative'
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Gesamtgewinn
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartMode('ev')}
                    className={`rounded-md px-2.5 py-1 font-medium transition ${
                      chartMode === 'ev'
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Ø EV / Hand
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowBestResponse((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold border transition ${
                    showBestResponse
                      ? 'bg-amber-400/15 border-amber-400/50 text-amber-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  Best Response {showBestResponse ? 'AN' : 'AUS'}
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

            {/* Insight callout specifically helpful during live math talk */}
            <div className="rounded-xl bg-slate-950/70 border border-slate-800/90 px-4 py-3 text-xs text-slate-300 leading-relaxed">
              <span className="font-semibold text-emerald-300">Mathematische Beobachtung: </span>
              {selectedOpponentKey === 'gto' ? (
                <>
                  Gegen einen zweiten GTO-Spieler ist der exakte Erwartungswert exakt{' '}
                  <strong className="font-mono text-white">0,000</strong> (als Spieler 1:{' '}
                  <span className="font-mono">−1/18 ≈ −0,056</span>, als Spieler 2:{' '}
                  <span className="font-mono">+1/18 ≈ +0,056</span>). Auch eine Best-Response-Strategie kann GTO nicht schlagen!
                </>
              ) : selectedOpponentKey === 'passive' ? (
                <>
                  Spannender Effekt beim extrem passiven Spieler: GTO gewinnt zwar im Schnitt{' '}
                  <strong className="font-mono text-emerald-300">{fmtEv(sim.gtoTheoreticalEv)}</strong>{' '}
                  Chips/Hand, schöpft aber die fehlenden Bluffs nicht voll aus, weil GTO zur eigenen Absicherung trotzdem mit Dame callt. Die{' '}
                  <strong className="text-amber-300">Best-Response-Strategie</strong> foldet Dame komplett und steigert den Gewinn auf{' '}
                  <strong className="font-mono text-amber-300">{fmtEv(sim.brTheoreticalEv)}</strong>/Hand – wäre dafür aber selbst ausbeutbar!
                </>
              ) : (
                <>
                  Durch die unausbalancierte Strategie des Gegners erzielt bereits der reine{' '}
                  <strong className="text-emerald-300">GTO-Bot</strong> einen garantierten positiven Erwartungswert von{' '}
                  <strong className="font-mono text-emerald-300">{fmtEv(sim.gtoTheoreticalEv)}</strong> Chips/Hand
                  (ohne sich jemals selbst verwundbar zu machen). Eine maßgeschneiderte{' '}
                  <strong className="text-amber-300">Best Response</strong> erreicht sogar{' '}
                  <strong className="font-mono text-amber-300">{fmtEv(sim.brTheoreticalEv)}</strong>/Hand.
                </>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* SUB-VIEW B: MINIMAX MATRIX */
        <div className="rounded-2xl bg-slate-900/85 border border-slate-800 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Crown className="w-5 h-5 text-amber-400" />
                Exakte Minimax-Auszahlungsmatrix
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
                Jede Zelle zeigt den exakten analytischen Erwartungswert (Chips/Hand bei Positionswechsel) der{' '}
                <strong className="text-slate-200">Zeilen-Strategie</strong> gegen die{' '}
                <strong className="text-slate-200">Spalten-Strategie</strong>. Rechts steht das garantierte Worst-Case-Ergebnis gegen den stärkstmöglichen Gegenspieler.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-separate border-spacing-1">
              <thead>
                <tr>
                  <th className="p-2.5 text-left text-slate-400 font-semibold">
                    Zeile vs. Spalte
                  </th>
                  {minimax.strategies.map((s) => (
                    <th
                      key={s.id}
                      className="p-2.5 text-center font-semibold text-slate-300 whitespace-nowrap"
                    >
                      {s.shortName}
                    </th>
                  ))}
                  <th className="p-2.5 text-center font-semibold text-amber-300 whitespace-nowrap border-l border-slate-700/80">
                    Worst-Case (Tabelle)
                  </th>
                  <th className="p-2.5 text-center font-semibold text-amber-300 whitespace-nowrap">
                    Worst-Case (vs. Best Response)
                  </th>
                </tr>
              </thead>
              <tbody>
                {minimax.rows.map((row) => {
                  const isBestGlobal =
                    Math.abs(row.globalWorstCase - minimax.bestGlobalWorstCase) < 1e-6;
                  return (
                    <tr key={row.strategy.id}>
                      <td
                        className={`p-2.5 rounded-lg font-semibold whitespace-nowrap ${
                          isBestGlobal
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40'
                            : 'bg-slate-950/70 text-slate-200 border border-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          {isBestGlobal && (
                            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                          )}
                          {row.strategy.shortName}
                        </div>
                      </td>

                      {row.evAgainst.map((ev, colIdx) => {
                        const clean = Math.abs(ev) < 0.0005 ? 0 : ev;
                        const cellBg =
                          clean > 0.08
                            ? 'bg-emerald-500/25 text-emerald-200 border-emerald-500/35'
                            : clean > 0.001
                            ? 'bg-emerald-500/12 text-emerald-300 border-emerald-500/20'
                            : clean < -0.08
                            ? 'bg-rose-500/25 text-rose-200 border-rose-500/35'
                            : clean < -0.001
                            ? 'bg-rose-500/12 text-rose-300 border-rose-500/20'
                            : 'bg-slate-950/60 text-slate-400 border-slate-800';

                        return (
                          <td
                            key={colIdx}
                            className={`p-2.5 rounded-lg text-center font-mono font-semibold border ${cellBg}`}
                          >
                            {fmtEv(clean)}
                          </td>
                        );
                      })}

                      <td
                        className={`p-2.5 rounded-lg text-center font-mono font-bold border ${
                          Math.abs(row.tableWorstCase - minimax.bestTableWorstCase) < 1e-6
                            ? 'bg-amber-400/20 text-amber-200 border-amber-400/50'
                            : 'bg-slate-950/70 text-rose-300 border-slate-800'
                        }`}
                      >
                        {fmtEv(row.tableWorstCase)}
                      </td>

                      <td
                        className={`p-2.5 rounded-lg text-center font-mono font-bold border ${
                          isBestGlobal
                            ? 'bg-emerald-500/25 text-emerald-200 border-emerald-400/60 shadow-[0_0_16px_rgba(16,185,129,0.2)]'
                            : 'bg-rose-950/60 text-rose-300 border-rose-500/30'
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

          <div className="rounded-xl bg-emerald-950/40 border border-emerald-500/30 p-4 text-xs sm:text-sm text-slate-200 leading-relaxed">
            <strong className="text-emerald-300">Minimax-Theorem von John von Neumann:</strong>{' '}
            In einem Nullsummenspiel maximiert das Nash-Gleichgewicht (GTO) den minimal garantierten Erwartungswert:{' '}
            <span className="font-mono text-emerald-200">
              max<sub>s₁</sub> min<sub>s₂</sub> E(s₁, s₂) = 0,000
            </span>
            . Jede andere Strategie in der Tabelle hat ein strikt negatives Worst-Case-Ergebnis – nur GTO kann langfristig von keinem Gegner der Welt geschlagen werden.
          </div>
        </div>
      )}
    </div>
  );
};
