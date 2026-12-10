import React from 'react';
import { Latex } from '../Latex';
import {
  BulletList,
  Reveal,
  SlideFrame,
  TransitionCue,
} from '../SlidePrimitives';

export const Slide08Nash: React.FC<{ step: number }> = ({ step }) => {
  return (
    <SlideFrame subtitle="John F. Nash (1950)">
      <div className="flex-1 min-h-0 flex flex-col justify-evenly">
        {/* Step 1: Definition & Mixed Strategies (plain bullets, no box) */}
        <Reveal step={step} at={1}>
          <div className="space-y-2.5">
            <h2 className="font-serif text-[20px] font-semibold text-[#18181b]">
              Was ist ein Nash-Gleichgewicht?
            </h2>
            <BulletList
              items={[
                {
                  id: 'nash-1',
                  content: (
                    <>
                      <strong>Stabiler Zustand:</strong> Eine Strategie-Kombination, bei der sich{' '}
                      <strong>kein Spieler</strong> durch einseitiges Ändern verbessern kann.
                    </>
                  ),
                },
                {
                  id: 'nash-2',
                  content: (
                    <>
                      <strong>Zufall ist Pflicht (gemischte Strategie):</strong> Jedes starre Muster
                      („immer“ oder „nie“) wird sofort durchschaut — deshalb wählt man feste{' '}
                      <strong>Wahrscheinlichkeiten</strong>.
                    </>
                  ),
                },
              ]}
            />
          </div>
        </Reveal>

        {/* Step 2: Clean Jargon-Free Strategy Tables */}
        <Reveal step={step} at={2}>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <div className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#0f766e] mb-2">
                Spieler 1 · Optimale Strategie (α* = 1/3)
              </div>
              <table className="booktabs-table text-[14px]">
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
                      <Latex tex="\tfrac{2}{3}" />{' '}
                      <span className="text-[#71717a] text-[12px]">(meist Call)</span>
                    </td>
                  </tr>
                  <tr>
                    <td className="font-serif font-semibold">König (K)</td>
                    <td className="text-right">
                      <Latex tex="1" />{' '}
                      <span className="text-[#71717a] text-[12px]">(immer Bet)</span>
                    </td>
                    <td className="text-right">
                      <Latex tex="1" /> <span className="text-[#71717a] text-[12px]">(immer Call)</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div>
              <div className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#b45309] mb-2">
                Spieler 2 · Eindeutige Gleichgewichtsstrategie
              </div>
              <table className="booktabs-table text-[14px]">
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
                      <span className="text-[#71717a] text-[12px]">(teils Call)</span>
                    </td>
                  </tr>
                  <tr>
                    <td className="font-serif font-semibold">König (K)</td>
                    <td className="text-right">
                      <Latex tex="1" /> <span className="text-[#71717a] text-[12px]">(immer Bet)</span>
                    </td>
                    <td className="text-right">
                      <Latex tex="1" /> <span className="text-[#71717a] text-[12px]">(immer Call)</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </Reveal>
      </div>

      {/* Step 3: Transition */}
      <Reveal step={step} at={3} collapse>
        <TransitionCue question="Und was passiert, wenn ein perfekter Gegner unsere Strategie kennt und gezielt ausnutzen will?" />
      </Reveal>
    </SlideFrame>
  );
};
