import React from 'react';
import { Latex } from '../Latex';
import { Reveal, SlideFrame, TransitionCue } from '../SlidePrimitives';

export const Slide04GameTree: React.FC<{ step: number }> = ({ step }) => {
  const showPlayers = step >= 1;
  const showLeaves = step >= 2;

  return (
    <SlideFrame subtitle="Alle 5 möglichen Spielverläufe">
      <div className="space-y-3">
        {/* Crisp Light-Mode SVG Game Tree */}
        <div className="w-full bg-white border border-[#e4e2dc] rounded-lg px-6 py-3">
          <svg
            viewBox="0 0 980 330"
            className="w-full h-[290px] font-sans"
            role="img"
            aria-label="Vollständiger Spielbaum von Kuhn-Poker"
          >
            {/* Edges: Level 1 (Root S1 -> C, B) */}
            <line x1="115" y1="165" x2="310" y2="90" stroke="#52525b" strokeWidth="2" />
            <line x1="115" y1="165" x2="310" y2="250" stroke="#52525b" strokeWidth="2" />
            <text x="195" y="109" className="fill-[#18181b] text-[15px] font-medium">
              Check
            </text>
            <text x="188" y="227" className="fill-[#18181b] text-[15px] font-medium">
              Bet (+1)
            </text>

            {/* Edges: Level 2 from C (S2 -> CC, CB) */}
            <line x1="310" y1="90" x2="545" y2="44" stroke="#52525b" strokeWidth="2" />
            <line x1="310" y1="90" x2="545" y2="140" stroke="#52525b" strokeWidth="2" />
            <text x="415" y="52" className="fill-[#18181b] text-[14px] font-medium">
              Check
            </text>
            <text x="410" y="133" className="fill-[#18181b] text-[14px] font-medium">
              Bet (+1)
            </text>

            {/* Edges: Level 2 from B (S2 -> BF, BC) */}
            <line x1="310" y1="250" x2="545" y2="220" stroke="#52525b" strokeWidth="2" />
            <line x1="310" y1="250" x2="545" y2="294" stroke="#52525b" strokeWidth="2" />
            <text x="418" y="221" className="fill-[#18181b] text-[14px] font-medium">
              Fold
            </text>
            <text x="410" y="290" className="fill-[#18181b] text-[14px] font-medium">
              Call (+1)
            </text>

            {/* Edges: Level 3 from CB (S1 -> CBF, CBC) */}
            <line x1="545" y1="140" x2="775" y2="107" stroke="#52525b" strokeWidth="2" />
            <line x1="545" y1="140" x2="775" y2="173" stroke="#52525b" strokeWidth="2" />
            <text x="645" y="109" className="fill-[#18181b] text-[14px] font-medium">
              Fold
            </text>
            <text x="638" y="175" className="fill-[#18181b] text-[14px] font-medium">
              Call (+1)
            </text>

            {/* Decision Nodes (highlighted on Step 1) */}
            <g className="transition-opacity duration-300" opacity={showPlayers ? 1 : 0.45}>
              <circle
                cx="115"
                cy="165"
                r="24"
                fill="#edf7f5"
                stroke="#0f766e"
                strokeWidth="2.5"
              />
              <text
                x="115"
                y="170"
                textAnchor="middle"
                className="fill-[#0f766e] text-[15px] font-bold"
              >
                S1
              </text>

              <circle
                cx="310"
                cy="90"
                r="22"
                fill="#fdf6ea"
                stroke="#b45309"
                strokeWidth="2.5"
              />
              <text
                x="310"
                y="95"
                textAnchor="middle"
                className="fill-[#b45309] text-[14px] font-bold"
              >
                S2
              </text>

              <circle
                cx="310"
                cy="250"
                r="22"
                fill="#fdf6ea"
                stroke="#b45309"
                strokeWidth="2.5"
              />
              <text
                x="310"
                y="255"
                textAnchor="middle"
                className="fill-[#b45309] text-[14px] font-bold"
              >
                S2
              </text>

              <circle
                cx="545"
                cy="140"
                r="22"
                fill="#edf7f5"
                stroke="#0f766e"
                strokeWidth="2.5"
              />
              <text
                x="545"
                y="145"
                textAnchor="middle"
                className="fill-[#0f766e] text-[14px] font-bold"
              >
                S1
              </text>
            </g>

            {/* Terminal Leaves (highlighted on Step 2) */}
            <g className="transition-opacity duration-300" opacity={showLeaves ? 1 : 0.12}>
              <rect x="545" y="25" width="220" height="36" rx="6" fill="#f3f1ec" stroke="#d4d1c8" />
              <text x="562" y="48" className="fill-[#18181b] text-[14px] font-mono font-semibold">
                CC
              </text>
              <text x="605" y="48" className="fill-[#3f3f46] text-[14px]">
                Kartenvergleich: ±1
              </text>

              <rect x="775" y="88" width="188" height="36" rx="6" fill="#f3f1ec" stroke="#d4d1c8" />
              <text x="790" y="111" className="fill-[#18181b] text-[14px] font-mono font-semibold">
                CBF
              </text>
              <text x="838" y="111" className="fill-[#b45309] text-[14px] font-medium">
                S1: −1 Chip
              </text>

              <rect x="775" y="154" width="188" height="36" rx="6" fill="#f3f1ec" stroke="#d4d1c8" />
              <text x="790" y="177" className="fill-[#18181b] text-[14px] font-mono font-semibold">
                CBC
              </text>
              <text x="838" y="177" className="fill-[#3f3f46] text-[14px]">
                Vergleich: ±2
              </text>

              <rect x="545" y="201" width="220" height="36" rx="6" fill="#f3f1ec" stroke="#d4d1c8" />
              <text x="562" y="224" className="fill-[#18181b] text-[14px] font-mono font-semibold">
                BF
              </text>
              <text x="605" y="224" className="fill-[#0f766e] text-[14px] font-medium">
                S1: +1 Chip (Fold)
              </text>

              <rect x="545" y="275" width="220" height="36" rx="6" fill="#f3f1ec" stroke="#d4d1c8" />
              <text x="562" y="298" className="fill-[#18181b] text-[14px] font-mono font-semibold">
                BC
              </text>
              <text x="605" y="298" className="fill-[#3f3f46] text-[14px]">
                Kartenvergleich: ±2
              </text>
            </g>
          </svg>
        </div>

        {/* Crisp 2-Item Legend */}
        <div className="grid grid-cols-2 gap-6 text-[15px]">
          <Reveal step={step} at={1}>
            <div className="bg-[#edf7f5] border border-[#c4e3dc] rounded-md px-4 py-2.5">
              <strong className="text-[#0f766e]">Zugfolge:</strong> S1 eröffnet (grün), S2 reagiert
              (gold) — bei <span className="font-mono text-[14px]">Check → Bet</span> entscheidet
              nochmals S1.
            </div>
          </Reveal>

          <Reveal step={step} at={2}>
            <div className="bg-[#f3f1ec] border border-[#e4e2dc] rounded-md px-4 py-2.5">
              <strong className="text-[#18181b]">Endknoten:</strong> Nur 5 Ausgänge mit Netto-Gewinn{' '}
              <Latex tex="\pm 1" /> (ohne Call) bzw. <Latex tex="\pm 2" /> Chips (nach Call).
            </div>
          </Reveal>
        </div>
      </div>

      <Reveal step={step} at={3}>
        <TransitionCue question="Wie bewerten wir, welche Entscheidung im Spielbaum langfristig die beste ist?" />
      </Reveal>
    </SlideFrame>
  );
};
