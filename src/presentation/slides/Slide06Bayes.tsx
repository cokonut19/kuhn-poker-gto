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
      <div className="space-y-3">
        {/* Step 1: Situation + Explicit Variable Legend */}
        <Reveal step={step} at={1}>
          <div className="bg-[#f3f1ec] border border-[#e4e2dc] rounded-lg px-5 py-3 space-y-2">
            <div className="flex items-center gap-3">
              <CardBadge card="Q" size="sm" accent="gold" />
              <div className="text-[15px] text-[#18181b]">
                <strong>Variablen-Legende</strong> (S1 setzt <span className="font-mono">Bet</span>, S2 hält Dame <Latex tex="Q" />):
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 text-[13.5px] border-t border-[#e4e2dc] pt-2">
              <div>
                <div className="font-semibold text-[#18181b]">
                  <Latex tex="P(K) = P(J) = \tfrac{1}{2}" />
                </div>
                <div className="text-[#52525b]">Startchance <strong>vor</strong> der Bet (50/50)</div>
              </div>
              <div>
                <div className="font-semibold text-[#0f766e]">
                  <Latex tex="P(\text{Bet} \mid K) = 1" />
                </div>
                <div className="text-[#52525b]">Mit dem König setzt S1 immer (100 %)</div>
              </div>
              <div>
                <div className="font-semibold text-[#b45309]">
                  <Latex tex="\alpha = P(\text{Bet} \mid J)" />
                </div>
                <div className="text-[#52525b]">Unbekannte Bluff-Rate mit dem Buben</div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Step 2: Bayes Formula */}
        <Reveal step={step} at={2}>
          <FormulaBox
            tone="emerald"
            label="Satz von Bayes · Wie wahrscheinlich ist jetzt der König?"
            className="py-2.5"
          >
            <div className="grid grid-cols-[1.35fr_0.85fr] gap-6 items-center">
              <div className="text-[17px]">
                <Latex
                  tex="\begin{aligned} P(K \mid \text{Bet}) &= \frac{P(\text{Bet} \mid K) \cdot P(K)}{P(\text{Bet} \mid K) \cdot P(K) + P(\text{Bet} \mid J) \cdot P(J)} \\[4pt] &= \frac{1 \cdot \frac{1}{2}}{1 \cdot \frac{1}{2} + \alpha \cdot \frac{1}{2}} = \frac{1}{1 + \alpha} \end{aligned}"
                  block
                />
              </div>

              <div className="border-l border-[#b7dfd8] pl-5 text-[13.5px] text-[#27272a] space-y-1.5">
                <div>
                  <strong>Zähler:</strong> Fall „S1 hat König <em>und</em> setzt“.
                </div>
                <div>
                  <strong>Nenner:</strong> Alle Fälle, in denen S1 überhaupt setzt (König + Bluff).
                </div>
              </div>
            </div>
          </FormulaBox>
        </Reveal>

        {/* Step 3: Complement + Key Takeaways */}
        <Reveal step={step} at={3}>
          <div className="bg-white border border-[#e4e2dc] rounded-lg px-5 py-2.5 flex items-center justify-between gap-6">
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

      <Reveal step={step} at={4}>
        <TransitionCue question="Wie groß sollte Spieler 1 seine Bluff-Wahrscheinlichkeit α genau wählen?" />
      </Reveal>
    </SlideFrame>
  );
};
