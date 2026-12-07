import React from 'react';
import { BookOpen, GitBranch, Scale, Shield, Sparkles } from 'lucide-react';
import { createGtoStrategy } from '../engine/kuhn';

interface TheoryTabProps {
  gtoAlpha: number;
  onAlphaChange: (alpha: number) => void;
}

function pct(p: number): string {
  return `${(p * 100).toFixed(1).replace('.', ',')}%`;
}

export const TheoryTab: React.FC<TheoryTabProps> = ({ gtoAlpha, onAlphaChange }) => {
  const gto = createGtoStrategy(gtoAlpha);

  return (
    <div className="space-y-6">
      {/* 1. Compact Rules */}
      <section className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white">
            Spielregeln: Kuhn-Poker (Harold W. Kuhn, 1950)
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              step: '01',
              title: 'Nur 3 Karten',
              text: 'Das Deck besteht aus Bube (J), Dame (Q) und König (K) mit J < Q < K. Jeder Spieler erhält 1 verdeckte Karte; eine Karte bleibt ungesehen.',
            },
            {
              step: '02',
              title: '1 Chip Ante',
              text: 'Vor Beginn legt jeder Spieler 1 Chip als Pflichteinsatz (Ante) in den Pot. Startpot = 2 Chips.',
            },
            {
              step: '03',
              title: 'Maximal 1 Bet',
              text: 'Spieler 1 kann checken oder 1 Chip setzen (Bet). Auf eine Bet kann der Gegner nur callen (+1 Chip) oder folden (aufgeben).',
            },
            {
              step: '04',
              title: 'Showdown & Fairness',
              text: 'Höhere Karte gewinnt den Pot (±1 oder ±2 Chips Netto). Weil Spieler 2 im Vorteil ist (+1/18), wechseln die Positionen jede Hand.',
            },
          ].map((rule) => (
            <div
              key={rule.step}
              className="rounded-xl bg-slate-950/70 border border-slate-800/90 p-4 space-y-1.5"
            >
              <span className="font-mono text-xs font-bold text-amber-400">
                {rule.step}
              </span>
              <h3 className="text-sm font-bold text-slate-100">{rule.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{rule.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Visual Game Tree SVG */}
      <section className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <GitBranch className="w-5 h-5 text-amber-400" />
          <h2 className="text-lg font-bold text-white">
            Vollständiger Spielbaum (für jede der 6 Kartenverteilungen)
          </h2>
        </div>

        <div className="overflow-x-auto">
          <svg
            viewBox="0 0 780 280"
            className="w-full min-w-[600px] h-auto"
            role="img"
            aria-label="Spielbaum von Kuhn-Poker"
          >
            {/* Edges */}
            {/* Root -> Check (C) */}
            <line x1="95" y1="140" x2="260" y2="80" stroke="#34d399" strokeWidth="2.2" />
            <text x="165" y="96" className="fill-emerald-300 text-[12px] font-semibold">
              Check
            </text>

            {/* Root -> Bet (B) */}
            <line x1="95" y1="140" x2="260" y2="210" stroke="#fbbf24" strokeWidth="2.2" />
            <text x="165" y="192" className="fill-amber-300 text-[12px] font-semibold">
              Bet (+1)
            </text>

            {/* C -> CC */}
            <line x1="320" y1="80" x2="535" y2="42" stroke="#94a3b8" strokeWidth="2" />
            <text x="412" y="50" className="fill-slate-300 text-[12px] font-medium">
              Check
            </text>

            {/* C -> CB */}
            <line x1="320" y1="80" x2="465" y2="122" stroke="#fbbf24" strokeWidth="2.2" />
            <text x="382" y="114" className="fill-amber-300 text-[12px] font-semibold">
              Bet (+1)
            </text>

            {/* CB -> CBF */}
            <line x1="525" y1="122" x2="645" y2="95" stroke="#fb7185" strokeWidth="2" />
            <text x="572" y="100" className="fill-rose-300 text-[12px] font-medium">
              Fold
            </text>

            {/* CB -> CBC */}
            <line x1="525" y1="122" x2="645" y2="152" stroke="#34d399" strokeWidth="2" />
            <text x="570" y="152" className="fill-emerald-300 text-[12px] font-medium">
              Call (+1)
            </text>

            {/* B -> BF */}
            <line x1="320" y1="210" x2="535" y2="195" stroke="#fb7185" strokeWidth="2" />
            <text x="422" y="194" className="fill-rose-300 text-[12px] font-medium">
              Fold
            </text>

            {/* B -> BC */}
            <line x1="320" y1="210" x2="535" y2="245" stroke="#34d399" strokeWidth="2" />
            <text x="416" y="242" className="fill-emerald-300 text-[12px] font-medium">
              Call (+1)
            </text>

            {/* Decision Nodes */}
            {/* Root P1 */}
            <rect
              x="25"
              y="118"
              width="74"
              height="44"
              rx="12"
              className="fill-emerald-950 stroke-emerald-400"
              strokeWidth="2"
            />
            <text x="62" y="138" textAnchor="middle" className="fill-emerald-200 text-[12px] font-bold">
              Spieler 1
            </text>
            <text x="62" y="153" textAnchor="middle" className="fill-slate-400 text-[10px]">
              Pot: 2
            </text>

            {/* Node C (P2) */}
            <rect
              x="254"
              y="58"
              width="74"
              height="44"
              rx="12"
              className="fill-slate-900 stroke-sky-400"
              strokeWidth="2"
            />
            <text x="291" y="78" textAnchor="middle" className="fill-sky-200 text-[12px] font-bold">
              Spieler 2
            </text>
            <text x="291" y="93" textAnchor="middle" className="fill-slate-400 text-[10px]">
              Pot: 2
            </text>

            {/* Node B (P2) */}
            <rect
              x="254"
              y="188"
              width="74"
              height="44"
              rx="12"
              className="fill-slate-900 stroke-sky-400"
              strokeWidth="2"
            />
            <text x="291" y="208" textAnchor="middle" className="fill-sky-200 text-[12px] font-bold">
              Spieler 2
            </text>
            <text x="291" y="223" textAnchor="middle" className="fill-slate-400 text-[10px]">
              Pot: 3
            </text>

            {/* Node CB (P1) */}
            <rect
              x="460"
              y="100"
              width="74"
              height="44"
              rx="12"
              className="fill-emerald-950 stroke-emerald-400"
              strokeWidth="2"
            />
            <text x="497" y="120" textAnchor="middle" className="fill-emerald-200 text-[12px] font-bold">
              Spieler 1
            </text>
            <text x="497" y="135" textAnchor="middle" className="fill-slate-400 text-[10px]">
              Pot: 3
            </text>

            {/* Terminal Leaves */}
            {[
              { x: 535, y: 24, code: 'CC', desc: 'Showdown · ±1 Chip', color: 'stroke-slate-500' },
              { x: 645, y: 76, code: 'CBF', desc: 'P2 gewinnt · −1', color: 'stroke-rose-400/70' },
              { x: 645, y: 134, code: 'CBC', desc: 'Showdown · ±2', color: 'stroke-emerald-400/70' },
              { x: 535, y: 176, code: 'BF', desc: 'P1 gewinnt · +1', color: 'stroke-amber-400/70' },
              { x: 535, y: 228, code: 'BC', desc: 'Showdown · ±2 Chips', color: 'stroke-emerald-400/70' },
            ].map((leaf) => (
              <g key={leaf.code}>
                <rect
                  x={leaf.x}
                  y={leaf.y}
                  width="128"
                  height="36"
                  rx="8"
                  className={`fill-slate-950 ${leaf.color}`}
                  strokeWidth="1.5"
                />
                <text
                  x={leaf.x + 10}
                  y={leaf.y + 15}
                  className="fill-white text-[11px] font-mono font-bold"
                >
                  {leaf.code}
                </text>
                <text
                  x={leaf.x + 10}
                  y={leaf.y + 29}
                  className="fill-slate-400 text-[10px]"
                >
                  {leaf.desc}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </section>

      {/* 3. Live Nash Equilibrium Strategy Table */}
      <section className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Scale className="w-5 h-5 text-emerald-400" />
              Die exakte Nash-Gleichgewichts-Strategie (GTO)
            </h2>
            <p className="text-xs text-slate-400">
              Für Spieler 1 existiert eine ganze Familie optimaler Strategien über{' '}
              <span className="font-mono text-emerald-300">α ∈ [0, 1/3]</span> – Spieler 2 hat ein eindeutiges Gleichgewicht.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-slate-950 border border-emerald-500/30 px-4 py-2.5">
            <span className="text-xs font-mono text-emerald-300 font-semibold">
              α = {pct(gtoAlpha)}
            </span>
            <input
              type="range"
              min={0}
              max={1 / 3}
              step={1 / 300}
              value={gtoAlpha}
              onChange={(e) => onAlphaChange(parseFloat(e.target.value))}
              className="w-28 sm:w-36"
              aria-label="Alpha Parameter im Theorie-Tab"
            />
            <span className="text-xs font-mono text-amber-300">
              Wert: −1/18
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Player 1 Table */}
          <div className="rounded-xl bg-slate-950/75 border border-slate-800 overflow-hidden">
            <div className="px-4 py-3 bg-emerald-950/50 border-b border-slate-800 flex items-center justify-between">
              <span className="text-sm font-bold text-emerald-300">
                Spieler 1 (Anspieler)
              </span>
              <span className="text-xs font-mono text-slate-400">
                Spielwert: −1/18 ≈ −0,056
              </span>
            </div>
            <table className="w-full text-xs sm:text-sm">
              <thead className="text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th className="py-2.5 px-4 text-left">Karte</th>
                  <th className="py-2.5 px-3 text-left">1. Aktion (Bet)</th>
                  <th className="py-2.5 px-4 text-left">Nach Check-Bet (Call)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                <tr>
                  <td className="py-3 px-4 font-bold text-white">Bube (J)</td>
                  <td className="py-3 px-3">
                    <span className="font-mono text-amber-300 font-semibold">
                      α = {pct(gto.p1Bet.J)}
                    </span>
                    <div className="text-[11px] text-slate-500">Bluff</div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-mono text-slate-400">0% (immer Fold)</span>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-white">Dame (Q)</td>
                  <td className="py-3 px-3">
                    <span className="font-mono text-slate-400">0% (immer Check)</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-mono text-emerald-300 font-semibold">
                      α + 1/3 = {pct(gto.p1CallCB.Q)}
                    </span>
                    <div className="text-[11px] text-slate-500">Bluff-Catcher</div>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-white">König (K)</td>
                  <td className="py-3 px-3">
                    <span className="font-mono text-emerald-300 font-semibold">
                      3α = {pct(gto.p1Bet.K)}
                    </span>
                    <div className="text-[11px] text-slate-500">
                      Value / Slowplay (3:1 zu Bluff)
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-mono text-emerald-300 font-semibold">
                      100% (immer Call)
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Player 2 Table */}
          <div className="rounded-xl bg-slate-950/75 border border-slate-800 overflow-hidden">
            <div className="px-4 py-3 bg-sky-950/40 border-b border-slate-800 flex items-center justify-between">
              <span className="text-sm font-bold text-sky-300">
                Spieler 2 (Nachspieler · eindeutig)
              </span>
              <span className="text-xs font-mono text-slate-400">
                Spielwert: +1/18 ≈ +0,056
              </span>
            </div>
            <table className="w-full text-xs sm:text-sm">
              <thead className="text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th className="py-2.5 px-4 text-left">Karte</th>
                  <th className="py-2.5 px-3 text-left">Nach Check (Bet)</th>
                  <th className="py-2.5 px-4 text-left">Gegen Bet (Call)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                <tr>
                  <td className="py-3 px-4 font-bold text-white">Bube (J)</td>
                  <td className="py-3 px-3">
                    <span className="font-mono text-amber-300 font-semibold">
                      1/3 = 33,3%
                    </span>
                    <div className="text-[11px] text-slate-500">Optimaler Bluff</div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-mono text-slate-400">0% (immer Fold)</span>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-white">Dame (Q)</td>
                  <td className="py-3 px-3">
                    <span className="font-mono text-slate-400">0% (immer Check)</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-mono text-sky-300 font-semibold">
                      1/3 = 33,3%
                    </span>
                    <div className="text-[11px] text-slate-500">
                      Macht P1-Bluffs indifferent
                    </div>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-white">König (K)</td>
                  <td className="py-3 px-3">
                    <span className="font-mono text-emerald-300 font-semibold">
                      100% (immer Bet)
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-mono text-emerald-300 font-semibold">
                      100% (immer Call)
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 4. Three Core Game Theory Concepts */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 space-y-2">
          <div className="inline-flex items-center gap-2 text-amber-300 font-bold text-sm">
            <Sparkles className="w-4 h-4" />
            Das Indifferenzprinzip (3 : 1)
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Wenn Spieler 1 setzt, besteht seine Range exakt im Verhältnis{' '}
            <strong className="text-white">3 Value-Bets (König) : 1 Bluff (Bube)</strong>{' '}
            (<span className="font-mono">3α : α</span>). Bei Pot 3 bekommt Spieler 2 mit Dame genau 3:1 Pot Odds – Callen und Folden liefern exakt denselben Erwartungswert (−1 Chip). So kann der Gegner die Strategie nicht ausnutzen.
          </p>
        </div>

        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 space-y-2">
          <div className="inline-flex items-center gap-2 text-emerald-300 font-bold text-sm">
            <Shield className="w-4 h-4" />
            Warum Slowplay (α &lt; 1/3)?
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Bei <span className="font-mono text-emerald-300">α = 1/6</span> checkt Spieler 1 den König in 50 % der Fälle als Falle. Würde er König immer setzen (α = 1/3), wüsste Spieler 2 nach einem Check sofort, dass er nicht gegen König spielt. Das Mischen schützt die eigene Check-Range!
          </p>
        </div>

        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 space-y-2">
          <div className="inline-flex items-center gap-2 text-sky-300 font-bold text-sm">
            <Scale className="w-4 h-4" />
            GTO vs. Exploitative
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            <strong className="text-white">GTO</strong> garantiert langfristig mindestens{' '}
            <span className="font-mono">0,000</span> gegen <em>jeden</em> Gegner (Minimax-Optimum) und bestraft Fehler automatisch. Eine{' '}
            <strong className="text-white">Exploitative Strategie</strong> gewinnt gegen schwache Gegner noch mehr – öffnet aber selbst Lücken, sobald der Gegner sich anpasst.
          </p>
        </div>
      </section>
    </div>
  );
};
