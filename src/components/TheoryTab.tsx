import React from 'react';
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
    <div className="max-w-4xl mx-auto space-y-6">
      {/* 1. Rules */}
      <section className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-semibold text-neutral-900">
          Regeln (Kuhn-Poker, 1950)
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs leading-relaxed">
          <div>
            <div className="font-semibold text-neutral-900 mb-1">1. Drei Karten</div>
            <p className="text-neutral-600">
              Deck aus Bube (J), Dame (Q) und König (K) mit J &lt; Q &lt; K. Jeder erhält 1 Karte, eine bleibt ungesehen.
            </p>
          </div>
          <div>
            <div className="font-semibold text-neutral-900 mb-1">2. Ante</div>
            <p className="text-neutral-600">
              Beide Spieler zahlen vor Beginn 1 Chip Pflichteinsatz. Startpot = 2 Chips.
            </p>
          </div>
          <div>
            <div className="font-semibold text-neutral-900 mb-1">3. Einsatzrunde</div>
            <p className="text-neutral-600">
              Spieler 1 kann checken oder 1 Chip setzen. Auf eine Bet kann man nur callen (+1) oder folden.
            </p>
          </div>
          <div>
            <div className="font-semibold text-neutral-900 mb-1">4. Showdown</div>
            <p className="text-neutral-600">
              Die höhere Karte gewinnt (±1 oder ±2 Chips). Wegen des Positionsvorteils (+1/18) wechseln die Sitze jede Hand.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Game Tree */}
      <section className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-semibold text-neutral-900">Spielbaum</h2>

        <div className="overflow-x-auto">
          <svg
            viewBox="0 0 760 260"
            className="w-full min-w-[580px] h-auto"
            role="img"
            aria-label="Spielbaum von Kuhn-Poker"
          >
            {/* Edges */}
            <line x1="95" y1="130" x2="255" y2="74" stroke="#a3a3a3" strokeWidth="1.5" />
            <text x="160" y="90" className="fill-neutral-600 text-[11px]">Check</text>

            <line x1="95" y1="130" x2="255" y2="196" stroke="#15803d" strokeWidth="1.8" />
            <text x="155" y="180" className="fill-emerald-800 text-[11px] font-medium">Bet (+1)</text>

            <line x1="315" y1="74" x2="520" y2="38" stroke="#a3a3a3" strokeWidth="1.5" />
            <text x="405" y="45" className="fill-neutral-600 text-[11px]">Check</text>

            <line x1="315" y1="74" x2="450" y2="112" stroke="#15803d" strokeWidth="1.8" />
            <text x="372" y="106" className="fill-emerald-800 text-[11px] font-medium">Bet (+1)</text>

            <line x1="510" y1="112" x2="620" y2="86" stroke="#e11d48" strokeWidth="1.5" />
            <text x="556" y="91" className="fill-rose-700 text-[11px]">Fold</text>

            <line x1="510" y1="112" x2="620" y2="140" stroke="#15803d" strokeWidth="1.5" />
            <text x="552" y="140" className="fill-emerald-800 text-[11px]">Call (+1)</text>

            <line x1="315" y1="196" x2="520" y2="182" stroke="#e11d48" strokeWidth="1.5" />
            <text x="415" y="181" className="fill-rose-700 text-[11px]">Fold</text>

            <line x1="315" y1="196" x2="520" y2="228" stroke="#15803d" strokeWidth="1.5" />
            <text x="410" y="226" className="fill-emerald-800 text-[11px]">Call (+1)</text>

            {/* Nodes */}
            {[
              { x: 25, y: 110, title: 'Spieler 1', sub: 'Pot: 2' },
              { x: 250, y: 54, title: 'Spieler 2', sub: 'Pot: 2' },
              { x: 250, y: 176, title: 'Spieler 2', sub: 'Pot: 3' },
              { x: 446, y: 92, title: 'Spieler 1', sub: 'Pot: 3' },
            ].map((node, i) => (
              <g key={i}>
                <rect
                  x={node.x}
                  y={node.y}
                  width="70"
                  height="40"
                  rx="8"
                  className="fill-white stroke-neutral-300"
                  strokeWidth="1.5"
                />
                <text x={node.x + 35} y={node.y + 17} textAnchor="middle" className="fill-neutral-900 text-[11px] font-semibold">
                  {node.title}
                </text>
                <text x={node.x + 35} y={node.y + 31} textAnchor="middle" className="fill-neutral-500 text-[10px]">
                  {node.sub}
                </text>
              </g>
            ))}

            {/* Leaves */}
            {[
              { x: 520, y: 20, code: 'CC', desc: 'Showdown · ±1' },
              { x: 620, y: 68, code: 'CBF', desc: 'P2 gewinnt · −1' },
              { x: 620, y: 122, code: 'CBC', desc: 'Showdown · ±2' },
              { x: 520, y: 164, code: 'BF', desc: 'P1 gewinnt · +1' },
              { x: 520, y: 210, code: 'BC', desc: 'Showdown · ±2' },
            ].map((leaf) => (
              <g key={leaf.code}>
                <rect
                  x={leaf.x}
                  y={leaf.y}
                  width="116"
                  height="34"
                  rx="6"
                  className="fill-neutral-50 stroke-neutral-200"
                  strokeWidth="1"
                />
                <text x={leaf.x + 10} y={leaf.y + 14} className="fill-neutral-900 text-[11px] font-mono font-semibold">
                  {leaf.code}
                </text>
                <text x={leaf.x + 10} y={leaf.y + 27} className="fill-neutral-500 text-[10px]">
                  {leaf.desc}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </section>

      {/* 3. Nash Strategy Tables */}
      <section className="bg-white border border-neutral-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-neutral-900">
              Nash-Gleichgewicht (GTO)
            </h2>
            <p className="text-xs text-neutral-500">
              Familie optimaler Strategien für Spieler 1 über α ∈ [0, 1/3]; eindeutiges Gleichgewicht für Spieler 2.
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="font-mono text-neutral-700">
              α = {pct(gtoAlpha)}
            </span>
            <input
              type="range"
              min={0}
              max={1 / 3}
              step={1 / 300}
              value={gtoAlpha}
              onChange={(e) => onAlphaChange(parseFloat(e.target.value))}
              className="w-28"
              aria-label="Alpha Parameter"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="text-xs font-semibold text-neutral-700 mb-2">
              Spieler 1 (Spielwert: −1/18 ≈ −0,056)
            </div>
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-neutral-200 text-neutral-500">
                  <th className="py-2 text-left font-medium">Karte</th>
                  <th className="py-2 text-left font-medium">1. Zug (Bet)</th>
                  <th className="py-2 text-left font-medium">Nach Check-Bet (Call)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                <tr>
                  <td className="py-2.5 font-medium text-neutral-900">Bube (J)</td>
                  <td className="py-2.5 font-mono text-neutral-700">α = {pct(gto.p1Bet.J)}</td>
                  <td className="py-2.5 font-mono text-neutral-400">0%</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-medium text-neutral-900">Dame (Q)</td>
                  <td className="py-2.5 font-mono text-neutral-400">0%</td>
                  <td className="py-2.5 font-mono text-neutral-700">α + 1/3 = {pct(gto.p1CallCB.Q)}</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-medium text-neutral-900">König (K)</td>
                  <td className="py-2.5 font-mono text-emerald-700 font-medium">3α = {pct(gto.p1Bet.K)}</td>
                  <td className="py-2.5 font-mono text-emerald-700 font-medium">100%</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div>
            <div className="text-xs font-semibold text-neutral-700 mb-2">
              Spieler 2 (Spielwert: +1/18 ≈ +0,056)
            </div>
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-neutral-200 text-neutral-500">
                  <th className="py-2 text-left font-medium">Karte</th>
                  <th className="py-2 text-left font-medium">Nach Check (Bet)</th>
                  <th className="py-2 text-left font-medium">Gegen Bet (Call)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                <tr>
                  <td className="py-2.5 font-medium text-neutral-900">Bube (J)</td>
                  <td className="py-2.5 font-mono text-neutral-700">33,3% (1/3)</td>
                  <td className="py-2.5 font-mono text-neutral-400">0%</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-medium text-neutral-900">Dame (Q)</td>
                  <td className="py-2.5 font-mono text-neutral-400">0%</td>
                  <td className="py-2.5 font-mono text-neutral-700">33,3% (1/3)</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-medium text-neutral-900">König (K)</td>
                  <td className="py-2.5 font-mono text-emerald-700 font-medium">100%</td>
                  <td className="py-2.5 font-mono text-emerald-700 font-medium">100%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="pt-3 border-t border-neutral-100 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-neutral-600 leading-relaxed">
          <div>
            <strong className="text-neutral-900">Indifferenzprinzip (3:1):</strong>{' '}
            Spieler 1 setzt im Verhältnis 3× König (Value) zu 1× Bube (Bluff), damit Dame genau 3:1 Pot Odds bekommt und zwischen Call und Fold indifferent wird.
          </div>
          <div>
            <strong className="text-neutral-900">Slowplay (α &lt; 1/3):</strong>{' '}
            Wird König manchmal gecheckt (z. B. 50% bei α = 1/6), bleibt die eigene Check-Range geschützt und der Gegner kann nach einem Check nicht blind angreifen.
          </div>
          <div>
            <strong className="text-neutral-900">GTO vs. Best Response:</strong>{' '}
            GTO garantiert mindestens 0,000 gegen jeden Gegner. Eine Best Response beutet Fehler maximal aus, wird dafür aber selbst angreifbar.
          </div>
        </div>
      </section>
    </div>
  );
};
