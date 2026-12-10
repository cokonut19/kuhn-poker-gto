import React from 'react';
import { Latex } from '../Latex';
import { FormulaBox, Reveal, SlideFrame } from '../SlidePrimitives';

export const Slide06Indifference: React.FC<{ step: number }> = ({ step }) => {
  return (
    <SlideFrame
      slideNumber={6}
      totalSlides={11}
      section="Prinzip 3a · Herleitung der Bluff-Rate"
      title="Indifferenzprinzip: Warum α* = 1/3?"
      subtitle="Spieler 2 hält die Dame (Q)"
    >
      <div className="grid grid-cols-[1.2fr_1fr] gap-8 items-start">
        {/* Left: 4-Step Proof */}
        <div className="space-y-4">
          <Reveal step={step} at={1}>
            <div className="bg-white border border-[#e4e2dc] rounded-lg px-5 py-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#52525b]">
                Schritt 1 · Auszahlungen von Spieler 2 (mit Q)
              </div>
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-4 text-[16px]">
                <span>
                  <Latex tex="\operatorname{EV}(\text{Fold}) = -1" /> (Ante verloren)
                </span>
                <span className="text-[#52525b]">
                  Call: <strong className="text-[#0f766e]">+2</strong> gegen J ·{' '}
                  <strong className="text-[#b45309]">−2</strong> gegen K
                </span>
              </div>
            </div>
          </Reveal>

          <Reveal step={step} at={2}>
            <div className="bg-white border border-[#e4e2dc] rounded-lg px-5 py-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0f766e]">
                Schritt 2 · Indifferenzbedingung
              </div>
              <p className="mt-1 text-[15px] text-[#27272a] leading-snug">
                Bei <Latex tex="\operatorname{EV}(\text{Call}) > -1" /> callt Spieler 2 immer;
                bei <Latex tex="\operatorname{EV}(\text{Call}) < -1" /> foldet er immer. Unangreifbar
                wird Spieler 1 genau dann, wenn der Gegner <strong>indifferent</strong> ist:
              </p>
              <div className="mt-2 text-center text-[18px] font-semibold text-[#0f766e]">
                <Latex tex="\operatorname{EV}(\text{Call}) = \operatorname{EV}(\text{Fold}) = -1" />
              </div>
            </div>
          </Reveal>

          <Reveal step={step} at={3}>
            <FormulaBox tone="emerald" label="Schritt 3 · Algebraische Auflösung nach α">
              <div className="space-y-2 text-[17px]">
                <Latex
                  tex="(+2)\cdot \frac{\alpha}{1+\alpha} + (-2)\cdot \frac{1}{1+\alpha} = -1"
                  block
                />
                <Latex
                  tex="\frac{2\alpha - 2}{1+\alpha} = -1 \;\;\Longrightarrow\;\; 2\alpha - 2 = -\alpha - 1 \;\;\Longrightarrow\;\; 3\alpha = 1 \;\;\Longrightarrow\;\; \alpha^* = \frac{1}{3}"
                  block
                />
              </div>
            </FormulaBox>
          </Reveal>
        </div>

        {/* Right: Step 4 Result & Interpretation */}
        <div className="space-y-5">
          <Reveal step={step} at={4}>
            <div className="bg-[#f3f1ec] border border-[#e4e2dc] rounded-lg p-6 space-y-5">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0f766e]">
                  Schritt 4 · Einsetzen in den Satz von Bayes
                </div>
                <div className="mt-3 space-y-2 text-[19px]">
                  <div className="flex justify-between items-center">
                    <Latex tex="P(K \mid \text{Bet}) =" />
                    <span className="font-semibold text-[#0f766e]">
                      <Latex tex="\frac{1}{1 + \frac{1}{3}} = \frac{3}{4} = 75\,\%" />
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <Latex tex="P(J \mid \text{Bet}) =" />
                    <span className="font-semibold text-[#b45309]">
                      <Latex tex="\frac{\frac{1}{3}}{1 + \frac{1}{3}} = \frac{1}{4} = 25\,\%" />
                    </span>
                  </div>
                </div>
              </div>

              {/* Clean static proportion bar (no interaction) */}
              <div className="space-y-1.5">
                <div className="h-9 w-full rounded-md overflow-hidden flex border border-[#d4d1c8] text-[13px] font-semibold">
                  <div className="w-3/4 bg-[#0f766e] text-white flex items-center justify-center">
                    König (Value) · 75 %
                  </div>
                  <div className="w-1/4 bg-[#b45309] text-white flex items-center justify-center">
                    Bube · 25 %
                  </div>
                </div>
                <div className="text-[13px] text-[#52525b] text-center">
                  Exaktes Verhältnis <strong>Value : Bluff = 3 : 1</strong>
                </div>
              </div>

              <div className="border-t border-[#e4e2dc] pt-3 text-[15px] text-[#27272a] leading-snug">
                <strong>Erkenntnis:</strong> Bluffen ist kein „Bauchgefühl“, sondern mathematisch
                notwendig — ohne Bluffs würde die Dame jeden Einsatz sofort folden.
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </SlideFrame>
  );
};
