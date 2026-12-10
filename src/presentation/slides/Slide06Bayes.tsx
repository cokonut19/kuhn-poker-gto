import React from 'react';
import { Latex } from '../Latex';
import {
  BulletList,
  CardBadge,
  FormulaBox,
  Reveal,
  SlideFrame,
  TransitionCue,
} from '../SlidePrimitives';

export const Slide06Bayes: React.FC<{ step: number }> = ({ step }) => {
  return (
    <SlideFrame subtitle="Wahrscheinlichkeiten durch neue Information aktualisieren">
      <div className="flex-1 min-h-0 flex flex-col justify-evenly">
        {/* Step 1: Visual Bet Action + Larger Queen Card + Variable Bullets */}
        <Reveal step={step} at={1}>
          <div className="flex items-center gap-8">
            {/* Left Visual: S1 (face-down) -> Bet (+1 Chip) -> S2 (large Queen) */}
            <div className="flex items-center gap-4 shrink-0">
              <div className="inline-flex flex-col items-center gap-2 shrink-0">
                <div
                  className="w-[72px] h-[104px] rounded-lg bg-white border border-[#d4d1c8] p-1.5 shadow-sm flex items-center justify-center"
                  aria-label="Verdeckte Karte von Spieler 1"
                >
                  <div className="w-full h-full rounded-[5px] bg-[#103226] border border-[#0c261d] flex items-center justify-center">
                    <span className="text-[28px] font-serif font-bold text-[#faf9f6]/90 select-none">
                      ?
                    </span>
                  </div>
                </div>
                <span className="text-[12px] font-sans text-[#52525b] font-medium">
                  Spieler 1
                </span>
              </div>

              <div className="flex flex-col items-center gap-1 px-1 pb-5">
                <svg
                  width="38"
                  height="38"
                  viewBox="0 0 38 38"
                  aria-hidden="true"
                >
                  <circle cx="19" cy="19" r="17" fill="#b45309" />
                  <circle
                    cx="19"
                    cy="19"
                    r="13"
                    fill="none"
                    stroke="#fef3c7"
                    strokeWidth="1.5"
                    strokeDasharray="3 2.5"
                  />
                  <text
                    x="19"
                    y="23.5"
                    textAnchor="middle"
                    className="fill-white text-[13px] font-mono font-bold"
                  >
                    +1
                  </text>
                </svg>
                <svg
                  viewBox="0 0 92 16"
                  className="w-[92px] h-[16px]"
                  aria-hidden="true"
                >
                  <line
                    x1="2"
                    y1="8"
                    x2="80"
                    y2="8"
                    stroke="#b45309"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <polygon points="78,3 90,8 78,13" fill="#b45309" />
                </svg>
                <span className="font-mono text-[12px] font-semibold text-[#b45309]">
                  Bet (+1 Chip)
                </span>
              </div>

              <CardBadge card="Q" label="Spieler 2" size="lg" />
            </div>

            {/* Right: 3 Variable Definitions */}
            <div className="flex-1 border-l border-[#e4e2dc] pl-8">
              <BulletList
                items={[
                  {
                    id: 'var-prior',
                    content: (
                      <>
                        <Latex tex="P(K) = P(J) = \tfrac{1}{2}" /> — Startchance <strong>vor</strong>{' '}
                        der Bet (50/50)
                      </>
                    ),
                  },
                  {
                    id: 'var-king',
                    content: (
                      <>
                        <Latex tex="P(\text{Bet} \mid K) = 1" /> — mit dem König setzt S1 immer (100 %)
                      </>
                    ),
                  },
                  {
                    id: 'var-alpha',
                    content: (
                      <>
                        <Latex tex="\alpha = P(\text{Bet} \mid J)" /> — unbekannte Bluff-Rate mit
                        dem Buben
                      </>
                    ),
                  },
                ]}
              />
            </div>
          </div>
        </Reveal>

        {/* Step 2: Bayes Formula (FormulaBox) + Plain Bullet Explanation */}
        <Reveal step={step} at={2}>
          <div className="grid grid-cols-[1.35fr_0.85fr] gap-8 items-center">
            <FormulaBox
              tone="emerald"
              label="Satz von Bayes · Wie wahrscheinlich ist jetzt der König?"
              className="py-2.5"
            >
              <div className="text-[17px]">
                <Latex
                  tex="\begin{aligned} P(K \mid \text{Bet}) &= \frac{P(\text{Bet} \mid K) \cdot P(K)}{P(\text{Bet} \mid K) \cdot P(K) + P(\text{Bet} \mid J) \cdot P(J)} \\[4pt] &= \frac{1 \cdot \frac{1}{2}}{1 \cdot \frac{1}{2} + \alpha \cdot \frac{1}{2}} = \frac{1}{1 + \alpha} \end{aligned}"
                  block
                />
              </div>
            </FormulaBox>

            <BulletList
              size="sm"
              items={[
                {
                  id: 'bayes-num',
                  content: (
                    <>
                      <strong>Zähler:</strong> Fall „S1 hat König <em>und</em> setzt“.
                    </>
                  ),
                },
                {
                  id: 'bayes-den',
                  content: (
                    <>
                      <strong>Nenner:</strong> Alle Fälle, in denen S1 überhaupt setzt (König +
                      Bluff).
                    </>
                  ),
                },
              ]}
            />
          </div>
        </Reveal>

        {/* Step 3: Complement + Key Takeaways (unboxed) */}
        <Reveal step={step} at={3}>
          <div className="border-t border-[#e4e2dc] pt-3.5 flex items-center justify-between gap-8">
            <div className="text-[17px] font-medium text-[#b45309] shrink-0">
              <Latex tex="P(J \mid \text{Bet}) = 1 - P(K \mid \text{Bet}) = \frac{\alpha}{1 + \alpha}" />
            </div>
            <BulletList
              size="sm"
              items={[
                {
                  id: 'bayes-1',
                  content: (
                    <>
                      Der Startwert <Latex tex="\tfrac{1}{2}" /> kürzt sich heraus.
                    </>
                  ),
                },
                {
                  id: 'bayes-2',
                  content: (
                    <>
                      Die <span className="font-mono text-[13px]">Bet</span> verschiebt das Wissen
                      weg von 50/50 — alles hängt nur noch von <Latex tex="\alpha" /> ab.
                    </>
                  ),
                },
              ]}
            />
          </div>
        </Reveal>
      </div>

      <Reveal step={step} at={4} collapse>
        <TransitionCue question="Wie groß sollte Spieler 1 seine Bluff-Wahrscheinlichkeit α genau wählen?" />
      </Reveal>
    </SlideFrame>
  );
};
