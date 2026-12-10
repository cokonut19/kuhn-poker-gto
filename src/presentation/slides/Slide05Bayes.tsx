import React from 'react';
import { Latex } from '../Latex';
import { CardBadge, FormulaBox, Reveal, SlideFrame } from '../SlidePrimitives';

export const Slide05Bayes: React.FC<{ step: number }> = ({ step }) => {
  return (
    <SlideFrame
      slideNumber={5}
      totalSlides={11}
      section="Prinzip 2 · Bedingte Wahrscheinlichkeit"
      title="Satz von Bayes: Information aus Aktionen"
      subtitle="Wahrscheinlichkeiten aktualisieren"
    >
      <div className="space-y-6">
        {/* Step 1: Situation + Prior */}
        <Reveal step={step} at={1}>
          <div className="bg-[#f3f1ec] border border-[#e4e2dc] rounded-lg px-6 py-4 flex items-center justify-between gap-8">
            <div className="flex items-center gap-5">
              <CardBadge card="Q" label="Spieler 2" size="md" accent="gold" />
              <div>
                <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#b45309]">
                  Ausgangssituation
                </div>
                <p className="text-[17px] text-[#18181b] mt-0.5">
                  Spieler 1 eröffnet mit <strong>Bet (+1)</strong>. Spieler 2 hält die{' '}
                  <strong>Dame (Q)</strong> — für Spieler 1 verbleiben nur <strong>K</strong> oder{' '}
                  <strong>J</strong>.
                </p>
              </div>
            </div>

            <div className="shrink-0 border-l border-[#d6d3cb] pl-6 text-right">
              <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#52525b]">
                Prior (vor dem Zug)
              </div>
              <div className="text-[18px] mt-1 font-medium text-[#18181b]">
                <Latex tex="P(K) = P(J) = \tfrac{1}{2}" />
              </div>
            </div>
          </div>
        </Reveal>

        {/* Step 2: Likelihoods */}
        <Reveal step={step} at={2}>
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white border border-[#e4e2dc] rounded-lg px-5 py-3.5 flex items-center justify-between">
              <div>
                <div className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#0f766e]">
                  Value-Bet mit König
                </div>
                <p className="text-[15px] text-[#52525b] mt-0.5">
                  Mit der besten Karte setzt Spieler 1 immer.
                </p>
              </div>
              <div className="text-[20px] font-semibold text-[#0f766e]">
                <Latex tex="P(\text{Bet} \mid K) = 1" />
              </div>
            </div>

            <div className="bg-white border border-[#e4e2dc] rounded-lg px-5 py-3.5 flex items-center justify-between">
              <div>
                <div className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#b45309]">
                  Bluff mit Bube
                </div>
                <p className="text-[15px] text-[#52525b] mt-0.5">
                  Mit der schlechtesten Karte blufft er mit Rate <Latex tex="\alpha" />.
                </p>
              </div>
              <div className="text-[20px] font-semibold text-[#b45309]">
                <Latex tex="P(\text{Bet} \mid J) = \alpha" />
              </div>
            </div>
          </div>
        </Reveal>

        {/* Step 3: Bayes Derivation */}
        <Reveal step={step} at={3}>
          <FormulaBox tone="emerald" label="Satz von Bayes · A-posteriori-Wahrscheinlichkeiten">
            <div className="grid grid-cols-[1.25fr_0.9fr] gap-8 items-center py-1">
              <div className="text-[20px]">
                <Latex
                  tex="P(K \mid \text{Bet}) = \frac{P(\text{Bet} \mid K)\cdot P(K)}{P(\text{Bet} \mid K)\cdot P(K) + P(\text{Bet} \mid J)\cdot P(J)} = \frac{1 \cdot \frac{1}{2}}{1 \cdot \frac{1}{2} + \alpha \cdot \frac{1}{2}} = \frac{1}{1+\alpha}"
                  block
                />
              </div>

              <div className="border-l border-[#b7dfd8] pl-6 space-y-2">
                <div className="text-[19px]">
                  <Latex tex="P(J \mid \text{Bet}) = 1 - P(K \mid \text{Bet}) = \frac{\alpha}{1+\alpha}" />
                </div>
                <p className="text-[14px] text-[#3f3f46] leading-snug">
                  <strong>Merksatz:</strong> Die Bet verschiebt das anfängliche 50/50-Wissen je nach
                  Bluff-Rate <Latex tex="\alpha" /> (der Faktor <Latex tex="\tfrac{1}{2}" /> kürzt
                  sich heraus).
                </p>
              </div>
            </div>
          </FormulaBox>
        </Reveal>
      </div>
    </SlideFrame>
  );
};
