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
      <div className="flex-1 min-h-0 flex flex-col justify-evenly">
        {/* Top: Full-Width Single-Line Bullets */}
        <Reveal step={step} at={1}>
          <div className="space-y-3">
            <h2 className="font-serif text-[20px] font-semibold text-[#18181b]">
              Idee: Gegner unschlüssig (indifferent) machen
            </h2>
            <BulletList
              items={[
                {
                  id: 'ind-1',
                  content: (
                    <>
                      <strong>Zu viele Bluffs:</strong> S2 wählt immer{' '}
                      <span className="font-mono text-[15px]">Call</span> — jeder Bluff verliert.
                    </>
                  ),
                },
                {
                  id: 'ind-2',
                  content: (
                    <>
                      <strong>Zu wenige Bluffs:</strong> S2 wählt immer{' '}
                      <span className="font-mono text-[15px]">Fold</span> — der König gewinnt keine
                      Extra-Chips.
                    </>
                  ),
                },
                {
                  id: 'ind-3',
                  content: (
                    <>
                      <strong>Unangreifbar:</strong> S2 erzielt mit{' '}
                      <span className="font-mono text-[15px]">Call</span> und{' '}
                      <span className="font-mono text-[15px]">Fold</span> genau denselben
                      Erwartungswert.
                    </>
                  ),
                },
              ]}
            />
          </div>
        </Reveal>

        {/* Bottom: 2-Column Derivation (Left) + Bayes Result (Right) */}
        <div
          className={`border-t pt-5 grid grid-cols-[1.15fr_1fr] gap-10 items-center transition-colors duration-300 ${
            step >= 2 ? 'border-[#e4e2dc]' : 'border-transparent'
          }`}
        >
          <Reveal step={step} at={2}>
            <FormulaBox
              tone="emerald"
              label={
                <>
                  Gleichsetzen der Erwartungswerte &amp; Auflösen nach{' '}
                  <span className="normal-case">α</span>
                </>
              }
            >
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

          <Reveal step={step} at={3}>
            <div className="border-l border-[#e4e2dc] pl-10 space-y-4">
              <h2 className="font-serif text-[19px] font-semibold text-[#18181b]">
                Ergebnis in den Satz von Bayes einsetzen
              </h2>

              <div className="space-y-3 text-[18px]">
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
                    König · 75 %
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
                  size="sm"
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
      </div>

      <Reveal step={step} at={4} collapse>
        <TransitionCue question="Was entsteht, wenn beide Spieler ihre gesamte Strategie nach diesem Prinzip ausrichten?" />
      </Reveal>
    </SlideFrame>
  );
};
