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

export const Slide05ExpectedValue: React.FC<{ step: number }> = ({ step }) => {
  const isSoloStep1 = step <= 1;

  return (
    <SlideFrame subtitle="Bewertung von Entscheidungen unter Unsicherheit">
      <div className="flex-1 min-h-0 flex flex-col justify-evenly">
        {/* Step 1: Centered (FormulaBox + centered bullets below) at step 1; upper-third side-by-side at step >= 2 */}
        <Reveal
          step={step}
          at={1}
          className={isSoloStep1 ? 'flex-1 flex items-center justify-center' : ''}
        >
          <div
            className={`transition-all duration-300 ${
              isSoloStep1
                ? 'flex flex-col items-center gap-6'
                : 'grid grid-cols-[1fr_1.15fr] gap-8 items-center'
            }`}
          >
            <FormulaBox
              tone="emerald"
              label="Erwartungswert (gewichteter Durchschnitt)"
              className={isSoloStep1 ? 'py-3.5 px-10' : 'py-2.5'}
            >
              <div className={`${isSoloStep1 ? 'text-[24px]' : 'text-[22px]'} text-center py-0.5`}>
                <Latex tex="E = p_1 \cdot g_1 + p_2 \cdot g_2 + \dots" block />
              </div>
            </FormulaBox>

            <div className={isSoloStep1 ? 'w-fit mx-auto' : undefined}>
              <BulletList
                size={isSoloStep1 ? 'md' : 'sm'}
                items={[
                  {
                    id: 'ev-def-1',
                    content: (
                      <>
                        <Latex tex="p_1, p_2, \dots" /> : <strong>Wahrscheinlichkeit</strong> des
                        jeweiligen Ausgangs
                      </>
                    ),
                  },
                  {
                    id: 'ev-def-2',
                    content: (
                      <>
                        <Latex tex="g_1, g_2, \dots" /> : zugehöriger{' '}
                        <strong>Gewinn oder Verlust</strong> in Chips
                      </>
                    ),
                  },
                  {
                    id: 'ev-def-3',
                    content: 'Bewertet Strategien am langfristigen Durchschnitt statt am Einzelglück.',
                  },
                ]}
              />
            </div>
          </div>
        </Reveal>

        {/* Step 2: Large Queen Card Left + Centered Expected Value Example */}
        <Reveal step={step} at={2} collapse>
          <div className="border-t border-[#e4e2dc] pt-6 space-y-5">
            <div className="flex items-center justify-center gap-10">
              {/* Left: Large Queen Card */}
              <CardBadge card="Q" label="Spieler 2" size="xl" />

              {/* Right: Text & Expected Value Calculations */}
              <div className="flex-1 max-w-3xl space-y-4">
                <div className="space-y-1.5">
                  <h2 className="font-serif text-[22px] font-semibold text-[#18181b]">
                    Beispiel: S1 setzt <span className="font-mono text-[20px]">Bet (+1)</span>, S2 hält die Dame
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[16.5px] text-[#27272a]">
                    <span>
                      • Erste Annahme: <strong>50 % König</strong> (<Latex tex="K" />),{' '}
                      <strong>50 % Bube</strong> (<Latex tex="J" />)
                    </span>
                    <span>
                      • Gegen <Latex tex="J" />: <strong className="text-[#0f766e]">+2</strong> · gegen{' '}
                      <Latex tex="K" />: <strong className="text-[#b45309]">−2</strong>
                    </span>
                  </div>
                </div>

                {/* Large Calculations without (aufgeben) / (mitgehen) */}
                <div className="space-y-3.5 text-[22px] pt-1">
                  <div className="flex items-baseline justify-between border-b border-[#e4e2dc] pb-2.5 px-1">
                    <span className="font-medium text-[#27272a]">
                      Bei <strong>Fold</strong>:
                    </span>
                    <span className="text-[#18181b]">
                      <Latex tex="E(\text{Fold}) = 1 \cdot (-1) = -1\text{ Chip}" />
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between border-b border-[#e4e2dc] pb-2.5 px-1">
                    <span className="font-medium text-[#0f766e]">
                      Bei <strong>Call</strong>:
                    </span>
                    <span className="text-[#0f766e]">
                      <Latex tex="E(\text{Call}) = 0{,}5 \cdot (+2) + 0{,}5 \cdot (-2) = \mathbf{0}\text{ Chips}" />
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Larger Bottom Arrow Takeaway */}
            <p className="text-center text-[20px] font-medium text-[#18181b] pt-1">
              <span aria-hidden="true" className="font-mono font-bold text-[#0f766e] mr-2">
                →
              </span>
              Unter einer 50/50-Annahme wäre <strong>Call</strong> im Schnitt um{' '}
              <strong>1 Chip</strong> besser als Fold.
            </p>
          </div>
        </Reveal>
      </div>

      <Reveal step={step} at={3} collapse>
        <TransitionCue question="Aber stimmt 50 % König / 50 % Bube überhaupt noch, nachdem Spieler 1 eine Bet gesetzt hat?" />
      </Reveal>
    </SlideFrame>
  );
};
