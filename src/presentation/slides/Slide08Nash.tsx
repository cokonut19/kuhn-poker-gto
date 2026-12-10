import React from 'react';
import { Latex } from '../Latex';
import {
  BulletList,
  FormulaBox,
  Reveal,
  SlideFrame,
  TransitionCue,
} from '../SlidePrimitives';

export const Slide08Nash: React.FC<{ step: number }> = ({ step }) => {
  return (
    <SlideFrame subtitle="John F. Nash (1950)">
      <div className="space-y-4">
        {/* Step 1: Definition & Mixed Strategies */}
        <Reveal step={step} at={1}>
          <FormulaBox tone="emerald" label="Was ist ein Nash-Gleichgewicht?">
            <BulletList
              items={[
                <>
                  <strong>Stabiler Zustand:</strong> Eine Strategie-Kombination, bei der sich{' '}
                  <strong>kein Spieler</strong> durch einseitiges Ändern verbessern kann.
                </>,
                <>
                  <strong>Zufall ist Pflicht (gemischte Strategie):</strong> Jedes starre Muster
                  („immer“ oder „nie“) wird sofort durchschaut — deshalb wählt man feste{' '}
                  <strong>Wahrscheinlichkeiten</strong>.
                </>,
              ]}
            />
          </FormulaBox>
        </Reveal>

        {/* Step 2: Clean Jargon-Free Strategy Tables */}
        <Reveal step={step} at={2}>
          <div className="grid grid-cols-2 gap-8">
            <div>
              <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0f766e] mb-2">
                Spieler 1 · Gleichgewicht für α = 1/3 (Familie α ∈ [0, 1/3])
              </div>
              <table className="booktabs-table text-[15px]">
                <thead>
                  <tr>
                    <th>Karte</th>
                    <th className="text-right">Eröffnen (Bet)</th>
                    <th className="text-right">Nach Check → Bet (Call)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="font-serif font-semibold">Bube (J)</td>
                    <td className="text-right">
                      <Latex tex="\alpha = \tfrac{1}{3}" />{' '}
                      <span className="text-[#71717a] text-[12px]">(Bluff)</span>
                    </td>
                    <td className="text-right">
                      <Latex tex="0" /> <span className="text-[#71717a] text-[12px]">(Fold)</span>
                    </td>
                  </tr>
                  <tr>
                    <td className="font-serif font-semibold">Dame (Q)</td>
                    <td className="text-right">
                      <Latex tex="0" /> <span className="text-[#71717a] text-[12px]">(Check)</span>
                    </td>
                    <td className="text-right">
                      <Latex tex="\alpha + \tfrac{1}{3} = \tfrac{2}{3}" />
                    </td>
                  </tr>
                  <tr>
                    <td className="font-serif font-semibold">König (K)</td>
                    <td className="text-right">
                      <Latex tex="3\alpha = 1" />{' '}
                      <span className="text-[#71717a] text-[12px]">(stark)</span>
                    </td>
                    <td className="text-right">
                      <Latex tex="1" /> <span className="text-[#71717a] text-[12px]">(immer)</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div>
              <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#b45309] mb-2">
                Spieler 2 · Eindeutige Gleichgewichtsstrategie
              </div>
              <table className="booktabs-table text-[15px]">
                <thead>
                  <tr>
                    <th>Karte</th>
                    <th className="text-right">Nach Check (Bet)</th>
                    <th className="text-right">Nach Bet (Call)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="font-serif font-semibold">Bube (J)</td>
                    <td className="text-right">
                      <Latex tex="\tfrac{1}{3}" />{' '}
                      <span className="text-[#71717a] text-[12px]">(Bluff)</span>
                    </td>
                    <td className="text-right">
                      <Latex tex="0" /> <span className="text-[#71717a] text-[12px]">(Fold)</span>
                    </td>
                  </tr>
                  <tr>
                    <td className="font-serif font-semibold">Dame (Q)</td>
                    <td className="text-right">
                      <Latex tex="0" /> <span className="text-[#71717a] text-[12px]">(Check)</span>
                    </td>
                    <td className="text-right">
                      <Latex tex="\tfrac{1}{3}" />{' '}
                      <span className="text-[#71717a] text-[12px]">(teils mitgehen)</span>
                    </td>
                  </tr>
                  <tr>
                    <td className="font-serif font-semibold">König (K)</td>
                    <td className="text-right">
                      <Latex tex="1" /> <span className="text-[#71717a] text-[12px]">(immer)</span>
                    </td>
                    <td className="text-right">
                      <Latex tex="1" /> <span className="text-[#71717a] text-[12px]">(immer)</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </Reveal>

        {/* Step 3: Transition */}
        <Reveal step={step} at={3}>
          <TransitionCue question="Und was passiert, wenn ein perfekter Gegner unsere Strategie kennt und gezielt ausnutzen will?" />
        </Reveal>
      </div>
    </SlideFrame>
  );
};
