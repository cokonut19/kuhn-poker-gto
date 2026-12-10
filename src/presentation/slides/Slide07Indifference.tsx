import React from 'react';
import { Latex } from '../Latex';
import {
  BulletList,
  FormulaBox,
  Reveal,
  SlideFrame,
  TransitionCue,
} from '../SlidePrimitives';

export const Slide07Indifference: React.FC<{ step: number }> = ({ step }) => {
  return (
    <SlideFrame subtitle="Warum Bluffen eine mathematische Notwendigkeit ist">
      <div className="grid grid-cols-[1.2fr_1fr] gap-8 items-start">
        {/* Left: Bullets + Derivation */}
        <div className="space-y-4">
          <Reveal step={step} at={1}>
            <div className="bg-white border border-[#e4e2dc] rounded-lg px-5 py-3.5 space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0f766e]">
                Idee · Gegner unschlüssig (indifferent) machen
              </div>
              <BulletList
                items={[
                  {
                    id: 'ind-1',
                    content: (
                      <>
                        <strong>Zu viele Bluffs:</strong> S2 wählt immer{' '}
                        <span className="font-mono text-[14px]">Call</span> — jeder Bluff verliert.
                      </>
                    ),
                  },
                  {
                    id: 'ind-2',
                    content: (
                      <>
                        <strong>Zu wenige Bluffs:</strong> S2 wählt immer{' '}
                        <span className="font-mono text-[14px]">Fold</span> — der König gewinnt keine
                        Extra-Chips.
                      </>
                    ),
                  },
                  {
                    id: 'ind-3',
                    content: (
                      <>
                        <strong>Unangreifbar:</strong> S2 erzielt mit{' '}
                        <span className="font-mono text-[14px]">Call</span> und{' '}
                        <span className="font-mono text-[14px]">Fold</span> genau denselben
                        Erwartungswert.
                      </>
                    ),
                  },
                ]}
              />
            </div>
          </Reveal>

          <Reveal step={step} at={2}>
            <FormulaBox tone="emerald" label="Gleichsetzen der Erwartungswerte & Auflösen nach α">
              <div className="space-y-1.5 text-[17px]">
                <Latex
                  tex="E(\text{Call}) = E(\text{Fold}) = -1"
                  block
                />
                <Latex
                  tex="(+2)\cdot \frac{\alpha}{1+\alpha} + (-2)\cdot \frac{1}{1+\alpha} = -1"
                  block
                />
                <Latex
                  tex="\frac{2\alpha - 2}{1+\alpha} = -1 \;\;\Longrightarrow\;\; 3\alpha = 1 \;\;\Longrightarrow\;\; \alpha^* = \frac{1}{3}"
                  block
                />
              </div>
            </FormulaBox>
          </Reveal>
        </div>

        {/* Right: Step 3 Result */}
        <Reveal step={step} at={3}>
          <div className="bg-[#f3f1ec] border border-[#e4e2dc] rounded-lg p-6 space-y-4">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0f766e]">
              Ergebnis in den Satz von Bayes einsetzen
            </div>

            <div className="space-y-2 text-[18px]">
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

            <div className="space-y-1.5">
              <div className="h-9 w-full rounded-md overflow-hidden flex border border-[#d4d1c8] text-[13px] font-semibold">
                <div className="w-3/4 bg-[#0f766e] text-white flex items-center justify-center">
                  König (stark) · 75 %
                </div>
                <div className="w-1/4 bg-[#b45309] text-white flex items-center justify-center">
                  Bube · 25 %
                </div>
              </div>
              <div className="text-[13px] text-[#52525b] text-center">
                Verhältnis <strong>starke Hand : Bluff = 3 : 1</strong>
              </div>
            </div>

            <div className="border-t border-[#e4e2dc] pt-3">
              <BulletList
                items={[
                  {
                    id: 'ind-res',
                    content: (
                      <>
                        Auf 3 Einsätze mit dem König kommt exakt <strong>1 Bluff</strong> mit dem
                        Buben.
                      </>
                    ),
                  },
                ]}
              />
            </div>
          </div>
        </Reveal>
      </div>

      <Reveal step={step} at={4}>
        <TransitionCue question="Was entsteht, wenn beide Spieler ihre gesamte Strategie nach diesem Prinzip ausrichten?" />
      </Reveal>
    </SlideFrame>
  );
};
