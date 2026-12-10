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
  return (
    <SlideFrame subtitle="Bewertung von Entscheidungen unter Unsicherheit">
      <div className="space-y-4">
        {/* Step 1: Simple Formula + Clear Variable Legend */}
        <Reveal step={step} at={1}>
          <FormulaBox tone="emerald" label="Erwartungswert (gewichteter Durchschnitt)">
            <div className="grid grid-cols-[1fr_1.15fr] gap-8 items-center">
              <div className="text-[22px] text-center">
                <Latex tex="E = p_1 \cdot g_1 + p_2 \cdot g_2 + \dots" block />
              </div>

              <div className="border-l border-[#b7dfd8] pl-6 text-[15px] space-y-1.5">
                <div>
                  <Latex tex="p_1, p_2, \dots" /> : <strong>Wahrscheinlichkeit</strong> des jeweiligen
                  Ausgangs
                </div>
                <div>
                  <Latex tex="g_1, g_2, \dots" /> : zugehöriger <strong>Gewinn oder Verlust</strong>{' '}
                  in Chips
                </div>
                <div className="text-[#52525b] text-[14px] pt-0.5">
                  Bewertet Strategien am langfristigen Durchschnitt statt am Einzelglück.
                </div>
              </div>
            </div>
          </FormulaBox>
        </Reveal>

        {/* Step 2: Concrete 50/50 Queen Example (no alpha yet!) */}
        <Reveal step={step} at={2}>
          <div className="bg-white border border-[#e4e2dc] rounded-lg px-6 py-4 grid grid-cols-[0.85fr_1.35fr] gap-8 items-center">
            <div className="space-y-3 border-r border-[#eceae4] pr-6">
              <div className="flex items-center gap-4">
                <CardBadge card="Q" label="Spieler 2" size="sm" accent="gold" />
                <div className="text-[15px] text-[#27272a] leading-snug">
                  <strong>Beispiel:</strong> S1 setzt <span className="font-mono">Bet (+1)</span>.
                  S2 hält die Dame.
                </div>
              </div>
              <BulletList
                items={[
                  {
                    id: 'ev-ex-1',
                    content: (
                      <>
                        Erste Annahme: 50 % König (<Latex tex="K" />), 50 % Bube (<Latex tex="J" />).
                      </>
                    ),
                  },
                  {
                    id: 'ev-ex-2',
                    content: (
                      <>
                        Gegen <Latex tex="J" />: <strong className="text-[#0f766e]">+2</strong> · gegen{' '}
                        <Latex tex="K" />: <strong className="text-[#b45309]">−2</strong>.
                      </>
                    ),
                  },
                ]}
              />
            </div>

            <div className="space-y-2.5 text-[16px]">
              <div className="flex items-center justify-between bg-[#f3f1ec] rounded-md px-4 py-2">
                <span className="font-medium">
                  Bei <strong>Fold</strong> (aufgeben):
                </span>
                <Latex tex="E(\text{Fold}) = 1 \cdot (-1) = -1\text{ Chip}" />
              </div>
              <div className="flex items-center justify-between bg-[#edf7f5] border border-[#c4e3dc] rounded-md px-4 py-2">
                <span className="font-medium text-[#0f766e]">
                  Bei <strong>Call</strong> (mitgehen):
                </span>
                <Latex tex="E(\text{Call}) = 0{,}5 \cdot (+2) + 0{,}5 \cdot (-2) = \mathbf{0}\text{ Chips}" />
              </div>
              <p className="text-[14px] text-[#52525b]">
                Unter einer 50/50-Annahme wäre <strong>Call</strong> im Schnitt um 1 Chip besser als Fold.
              </p>
            </div>
          </div>
        </Reveal>
      </div>

      <Reveal step={step} at={3}>
        <TransitionCue question="Aber stimmt 50 % König / 50 % Bube überhaupt noch, nachdem Spieler 1 eine Bet gesetzt hat?" />
      </Reveal>
    </SlideFrame>
  );
};
