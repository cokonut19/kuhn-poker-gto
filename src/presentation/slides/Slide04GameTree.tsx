import React from 'react';
import { Latex } from '../Latex';
import { Reveal, SlideFrame, TransitionCue } from '../SlidePrimitives';

export const Slide04GameTree: React.FC<{ step: number }> = ({ step }) => {
  const showPlayers = step >= 1;
  const showLeaves = step >= 2;

  const treeMaxH =
    step >= 3
      ? 'max-h-[405px]'
      : step === 2
      ? 'max-h-[465px]'
      : step === 1
      ? 'max-h-[515px]'
      : 'max-h-[580px]';

  return (
    <SlideFrame subtitle="Alle 5 möglichen Spielverläufe">
      <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
        {/* Large Light-Mode SVG Game Tree that dynamically scales down as bottom texts appear */}
        <div className="w-full flex-1 min-h-0 flex items-center justify-center">
          <svg
            viewBox="0 0 1056 500"
            className={`w-full h-full ${treeMaxH} transition-[max-height] duration-300 ease-out font-sans`}
            role="img"
            aria-label="Vollständiger Spielbaum von Kuhn-Poker"
          >
            {/* Edges: Level 1 (Root S1 -> C, B) */}
            <line x1="80" y1="256" x2="305" y2="118" stroke="#52525b" strokeWidth="2.4" />
            <line x1="80" y1="256" x2="305" y2="394" stroke="#52525b" strokeWidth="2.4" />
            <text x="166" y="166" className="fill-[#18181b] text-[18px] font-medium">
              Check
            </text>
            <text x="155" y="355" className="fill-[#18181b] text-[18px] font-medium">
              Bet (+1)
            </text>

            {/* Edges: Level 2 from C (S2 -> CC, CB) */}
            <line x1="305" y1="118" x2="560" y2="44" stroke="#52525b" strokeWidth="2.4" />
            <line x1="305" y1="118" x2="560" y2="192" stroke="#52525b" strokeWidth="2.4" />
            <text x="415" y="64" className="fill-[#18181b] text-[17px] font-medium">
              Check
            </text>
            <text x="410" y="178" className="fill-[#18181b] text-[17px] font-medium">
              Bet (+1)
            </text>

            {/* Edges: Level 2 from B (S2 -> BF, BC) */}
            <line x1="305" y1="394" x2="560" y2="340" stroke="#52525b" strokeWidth="2.4" />
            <line x1="305" y1="394" x2="560" y2="448" stroke="#52525b" strokeWidth="2.4" />
            <text x="420" y="352" className="fill-[#18181b] text-[17px] font-medium">
              Fold
            </text>
            <text x="410" y="446" className="fill-[#18181b] text-[17px] font-medium">
              Call (+1)
            </text>

            {/* Edges: Level 3 from CB (S1 -> CBF, CBC) */}
            <line x1="560" y1="192" x2="814" y2="144" stroke="#52525b" strokeWidth="2.4" />
            <line x1="560" y1="192" x2="814" y2="240" stroke="#52525b" strokeWidth="2.4" />
            <text x="674" y="152" className="fill-[#18181b] text-[17px] font-medium">
              Fold
            </text>
            <text x="664" y="242" className="fill-[#18181b] text-[17px] font-medium">
              Call (+1)
            </text>

            {/* Decision Nodes (highlighted on Step 1) */}
            <g className="transition-opacity duration-300" opacity={showPlayers ? 1 : 0.45}>
              <circle
                cx="80"
                cy="256"
                r="30"
                fill="#edf7f5"
                stroke="#0f766e"
                strokeWidth="2.5"
              />
              <text
                x="80"
                y="262"
                textAnchor="middle"
                className="fill-[#0f766e] text-[18px] font-bold"
              >
                S1
              </text>

              <circle
                cx="305"
                cy="118"
                r="28"
                fill="#fdf6ea"
                stroke="#b45309"
                strokeWidth="2.5"
              />
              <text
                x="305"
                y="124"
                textAnchor="middle"
                className="fill-[#b45309] text-[17px] font-bold"
              >
                S2
              </text>

              <circle
                cx="305"
                cy="394"
                r="28"
                fill="#fdf6ea"
                stroke="#b45309"
                strokeWidth="2.5"
              />
              <text
                x="305"
                y="400"
                textAnchor="middle"
                className="fill-[#b45309] text-[17px] font-bold"
              >
                S2
              </text>

              <circle
                cx="560"
                cy="192"
                r="28"
                fill="#edf7f5"
                stroke="#0f766e"
                strokeWidth="2.5"
              />
              <text
                x="560"
                y="198"
                textAnchor="middle"
                className="fill-[#0f766e] text-[17px] font-bold"
              >
                S1
              </text>
            </g>

            {/* Terminal Leaves (highlighted on Step 2) */}
            <g className="transition-opacity duration-300" opacity={showLeaves ? 1 : 0.12}>
              <rect x="560" y="20" width="234" height="48" rx="6" fill="#f3f1ec" stroke="#d4d1c8" />
              <text x="578" y="50" className="fill-[#18181b] text-[16px] font-mono font-semibold">
                CC
              </text>
              <text x="624" y="50" className="fill-[#3f3f46] text-[16px]">
                Kartenvergleich: ±1
              </text>

              <rect x="814" y="120" width="232" height="48" rx="6" fill="#f3f1ec" stroke="#d4d1c8" />
              <text x="832" y="150" className="fill-[#18181b] text-[16px] font-mono font-semibold">
                CBF
              </text>
              <text x="886" y="150" className="fill-[#b45309] text-[16px] font-medium">
                S1: −1 Chip
              </text>

              <rect x="814" y="216" width="232" height="48" rx="6" fill="#f3f1ec" stroke="#d4d1c8" />
              <text x="832" y="246" className="fill-[#18181b] text-[16px] font-mono font-semibold">
                CBC
              </text>
              <text x="886" y="246" className="fill-[#3f3f46] text-[16px]">
                Vergleich: ±2
              </text>

              <rect x="560" y="316" width="234" height="48" rx="6" fill="#f3f1ec" stroke="#d4d1c8" />
              <text x="578" y="346" className="fill-[#18181b] text-[16px] font-mono font-semibold">
                BF
              </text>
              <text x="624" y="346" className="fill-[#0f766e] text-[16px] font-medium">
                S1: +1 Chip (Fold)
              </text>

              <rect x="560" y="424" width="234" height="48" rx="6" fill="#f3f1ec" stroke="#d4d1c8" />
              <text x="578" y="454" className="fill-[#18181b] text-[16px] font-mono font-semibold">
                BC
              </text>
              <text x="624" y="454" className="fill-[#3f3f46] text-[16px]">
                Kartenvergleich: ±2
              </text>
            </g>
          </svg>
        </div>

        {/* Crisp 2-Item Legend as plain bullets, dynamically expanding from step 1 */}
        <Reveal step={step} at={1} collapse>
          <ul className="border-t border-[#e4e2dc] pt-3.5 pb-1 text-[16px] leading-snug text-[#27272a]">
            <li className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-[0.52em] w-1.5 h-1.5 rounded-full bg-[#0f766e] shrink-0"
              />
              <span>
                <strong className="text-[#0f766e]">Zugfolge:</strong> S1 eröffnet (grün), S2 reagiert
                (gold) — bei <span className="font-mono text-[14px]">Check → Bet</span> entscheidet
                nochmals S1.
              </span>
            </li>
            <li className="list-none">
              <Reveal step={step} at={2} collapse collapseMargin={false}>
                <div className="flex items-start gap-3 pt-2">
                  <span
                    aria-hidden="true"
                    className="mt-[0.52em] w-1.5 h-1.5 rounded-full bg-[#0f766e] shrink-0"
                  />
                  <span>
                    <strong>Endknoten:</strong> Nur 5 Ausgänge mit Netto-Gewinn{' '}
                    <Latex tex="\pm 1" /> (ohne Call) bzw. <Latex tex="\pm 2" /> Chips (nach Call).
                  </span>
                </div>
              </Reveal>
            </li>
          </ul>
        </Reveal>
      </div>

      <Reveal step={step} at={3} collapse>
        <TransitionCue question="Wie bewerten wir, welche Entscheidung im Spielbaum langfristig die beste ist?" />
      </Reveal>
    </SlideFrame>
  );
};
