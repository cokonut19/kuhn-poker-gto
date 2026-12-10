import React from 'react';
import { Latex } from '../Latex';
import { Reveal, SlideFrame } from '../SlidePrimitives';

export const Slide03GameTree: React.FC<{ step: number }> = ({ step }) => {
  const showPlayers = step >= 1;
  const showLeaves = step >= 2;

  return (
    <SlideFrame
      slideNumber={3}
      totalSlides={11}
      section="Spielmodellierung · Extensivform"
      title="Der vollständige Spielbaum"
      subtitle="Alle 5 möglichen Spielverläufe"
    >
      <div className="flex flex-col gap-5 items-center">
        {/* Crisp Light-Mode SVG Game Tree */}
        <div className="w-full bg-white border border-[#e4e2dc] rounded-lg px-6 py-4">
          <svg
            viewBox="0 0 980 340"
            className="w-full h-[310px] font-sans"
            role="img"
            aria-label="Vollständiger Spielbaum von Kuhn-Poker"
          >
            {/* Edges: Level 1 (Root S1 -> C, B) */}
            <line x1="115" y1="170" x2="310" y2="95" stroke="#52525b" strokeWidth="2" />
            <line x1="115" y1="170" x2="310" y2="255" stroke="#52525b" strokeWidth="2" />
            <text x="195" y="114" className="fill-[#18181b] text-[15px] font-medium">
              Check
            </text>
            <text x="188" y="232" className="fill-[#18181b] text-[15px] font-medium">
              Bet (+1)
            </text>

            {/* Edges: Level 2 from C (S2 -> CC, CB) */}
            <line x1="310" y1="95" x2="545" y2="48" stroke="#52525b" strokeWidth="2" />
            <line x1="310" y1="95" x2="545" y2="145" stroke="#52525b" strokeWidth="2" />
            <text x="415" y="56" className="fill-[#18181b] text-[14px] font-medium">
              Check
            </text>
            <text x="410" y="138" className="fill-[#18181b] text-[14px] font-medium">
              Bet (+1)
            </text>

            {/* Edges: Level 2 from B (S2 -> BF, BC) */}
            <line x1="310" y1="255" x2="545" y2="225" stroke="#52525b" strokeWidth="2" />
            <line x1="310" y1="255" x2="545" y2="300" stroke="#52525b" strokeWidth="2" />
            <text x="418" y="226" className="fill-[#18181b] text-[14px] font-medium">
              Fold
            </text>
            <text x="410" y="296" className="fill-[#18181b] text-[14px] font-medium">
              Call (+1)
            </text>

            {/* Edges: Level 3 from CB (S1 -> CBF, CBC) */}
            <line x1="545" y1="145" x2="775" y2="112" stroke="#52525b" strokeWidth="2" />
            <line x1="545" y1="145" x2="775" y2="178" stroke="#52525b" strokeWidth="2" />
            <text x="645" y="114" className="fill-[#18181b] text-[14px] font-medium">
              Fold
            </text>
            <text x="638" y="180" className="fill-[#18181b] text-[14px] font-medium">
              Call (+1)
            </text>

            {/* Decision Nodes (highlighted on Step 1) */}
            <g className="transition-opacity duration-300" opacity={showPlayers ? 1 : 0.45}>
              {/* Root S1 */}
              <circle
                cx="115"
                cy="170"
                r="24"
                fill="#edf7f5"
                stroke="#0f766e"
                strokeWidth="2.5"
              />
              <text
                x="115"
                y="175"
                textAnchor="middle"
                className="fill-[#0f766e] text-[15px] font-bold"
              >
                S1
              </text>

              {/* Node C (S2) */}
              <circle
                cx="310"
                cy="95"
                r="22"
                fill="#fdf6ea"
                stroke="#b45309"
                strokeWidth="2.5"
              />
              <text
                x="310"
                y="100"
                textAnchor="middle"
                className="fill-[#b45309] text-[14px] font-bold"
              >
                S2
              </text>

              {/* Node B (S2) */}
              <circle
                cx="310"
                cy="255"
                r="22"
                fill="#fdf6ea"
                stroke="#b45309"
                strokeWidth="2.5"
              />
              <text
                x="310"
                y="260"
                textAnchor="middle"
                className="fill-[#b45309] text-[14px] font-bold"
              >
                S2
              </text>

              {/* Node CB (S1) */}
              <circle
                cx="545"
                cy="145"
                r="22"
                fill="#edf7f5"
                stroke="#0f766e"
                strokeWidth="2.5"
              />
              <text
                x="545"
                y="150"
                textAnchor="middle"
                className="fill-[#0f766e] text-[14px] font-bold"
              >
                S1
              </text>
            </g>

            {/* Terminal Leaves (highlighted on Step 2) */}
            <g className="transition-opacity duration-300" opacity={showLeaves ? 1 : 0.12}>
              {/* CC */}
              <rect x="545" y="29" width="215" height="38" rx="6" fill="#f3f1ec" stroke="#d4d1c8" />
              <text x="562" y="53" className="fill-[#18181b] text-[14px] font-mono font-semibold">
                CC
              </text>
              <text x="605" y="53" className="fill-[#3f3f46] text-[14px]">
                Showdown: ±1 Chip
              </text>

              {/* CBF */}
              <rect x="775" y="93" width="185" height="38" rx="6" fill="#f3f1ec" stroke="#d4d1c8" />
              <text x="790" y="117" className="fill-[#18181b] text-[14px] font-mono font-semibold">
                CBF
              </text>
              <text x="838" y="117" className="fill-[#b45309] text-[14px] font-medium">
                S1: −1 Chip
              </text>

              {/* CBC */}
              <rect x="775" y="159" width="185" height="38" rx="6" fill="#f3f1ec" stroke="#d4d1c8" />
              <text x="790" y="183" className="fill-[#18181b] text-[14px] font-mono font-semibold">
                CBC
              </text>
              <text x="838" y="183" className="fill-[#3f3f46] text-[14px]">
                Showdown: ±2
              </text>

              {/* BF */}
              <rect x="545" y="206" width="215" height="38" rx="6" fill="#f3f1ec" stroke="#d4d1c8" />
              <text x="562" y="230" className="fill-[#18181b] text-[14px] font-mono font-semibold">
                BF
              </text>
              <text x="605" y="230" className="fill-[#0f766e] text-[14px] font-medium">
                S1: +1 Chip (Fold)
              </text>

              {/* BC */}
              <rect x="545" y="281" width="215" height="38" rx="6" fill="#f3f1ec" stroke="#d4d1c8" />
              <text x="562" y="305" className="fill-[#18181b] text-[14px] font-mono font-semibold">
                BC
              </text>
              <text x="605" y="305" className="fill-[#3f3f46] text-[14px]">
                Showdown: ±2 Chips
              </text>
            </g>
          </svg>
        </div>

        {/* Bottom Summary Strip */}
        <div className="w-full grid grid-cols-3 gap-6 text-[15px]">
          <Reveal step={step} at={1}>
            <div className="bg-[#edf7f5] border border-[#c4e3dc] rounded-md px-4 py-3">
              <span className="font-semibold text-[#0f766e]">Entscheidungsknoten:</span>{' '}
              <span className="text-[#27272a]">
                S1 (grün) eröffnet; S2 (gold) reagiert in Position.
              </span>
            </div>
          </Reveal>

          <Reveal step={step} at={2}>
            <div className="bg-[#f3f1ec] border border-[#e4e2dc] rounded-md px-4 py-3">
              <span className="font-semibold text-[#18181b]">Nullsummen-Blätter:</span>{' '}
              <span className="text-[#27272a]">
                Jeder Endknoten ordnet S1 den Gewinn <Latex tex="x_i \in \{\pm 1, \pm 2\}" /> zu.
              </span>
            </div>
          </Reveal>

          <Reveal step={step} at={3}>
            <div className="bg-[#fdf6ea] border border-[#ead7b0] rounded-md px-4 py-3">
              <span className="font-semibold text-[#b45309]">Informationsproblem:</span>{' '}
              <span className="text-[#27272a]">
                Kein Spieler kennt das gegnerische Blatt — Pfade hängen von <em>beiden</em> Strategien ab.
              </span>
            </div>
          </Reveal>
        </div>
      </div>
    </SlideFrame>
  );
};
