import React from 'react';
import { Latex } from '../Latex';
import {
  BulletList,
  FormulaBox,
  Reveal,
  SlideFrame,
  TransitionCue,
} from '../SlidePrimitives';

const KELLY_ROWS = [
  { scenario: 'Klarer Vorteil (60 % bei Quote 1:1)', p: '0,60', b: '1 : 1', f: '20,0 %' },
  { scenario: 'Kleiner Vorteil (55 % bei Quote 1:1)', p: '0,55', b: '1 : 1', f: '10,0 %' },
  { scenario: 'Faires Spiel ohne Vorteil', p: '0,50', b: '1 : 1', f: '0,0 %' },
  { scenario: 'Starke Quote (60 % bei Quote 2:1)', p: '0,60', b: '2 : 1', f: '40,0 %' },
];

export const Slide11Kelly: React.FC<{ step: number }> = ({ step }) => {
  return (
    <SlideFrame subtitle="John L. Kelly Jr. (1956)">
      <div className="space-y-4">
        {/* Step 1: Formula + Variable Legend */}
        <Reveal step={step} at={1}>
          <FormulaBox tone="emerald" label="Kelly-Kriterium · Optimaler Einsatzanteil am Gesamtkapital">
            <div className="grid grid-cols-[0.95fr_1.25fr] gap-8 items-center">
              <div className="text-[20px] text-center">
                <Latex tex="f^* = \max\!\left(0,\; \frac{b \cdot p - q}{b}\right)" block />
              </div>

              <div className="border-l border-[#b7dfd8] pl-6 text-[14px] space-y-1 text-[#27272a]">
                <div>
                  <Latex tex="f^*" /> : optimaler <strong>Anteil des Gesamtkapitals</strong> je Runde
                </div>
                <div>
                  <Latex tex="p" /> : eigene <strong>Gewinnchance</strong> (<Latex tex="q = 1 - p" /> = Verlustchance)
                </div>
                <div>
                  <Latex tex="b" /> : <strong>Netto-Quote</strong> (Reingewinn je <Latex tex="1\,\text{€}" /> Einsatz)
                </div>
              </div>
            </div>
          </FormulaBox>
        </Reveal>

        {/* Step 2: Examples + Overbetting & Stock Market Bullets */}
        <Reveal step={step} at={2}>
          <div className="grid grid-cols-[1.25fr_0.95fr] gap-7 items-center">
            <table className="booktabs-table text-[14px]">
              <thead>
                <tr>
                  <th>Szenario</th>
                  <th className="text-right">
                    <Latex tex="p" />
                  </th>
                  <th className="text-right">Quote <Latex tex="b" /></th>
                  <th className="text-right">
                    Optimal <Latex tex="f^*" />
                  </th>
                </tr>
              </thead>
              <tbody>
                {KELLY_ROWS.map((row) => (
                  <tr key={row.scenario}>
                    <td>{row.scenario}</td>
                    <td className="text-right font-mono">{row.p}</td>
                    <td className="text-right font-mono">{row.b}</td>
                    <td className="text-right font-mono font-semibold text-[#0f766e]">
                      {row.f}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="bg-[#fdf6ea] border border-[#ead7b0] rounded-lg p-4 space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#b45309]">
                Warum nicht All-In? &amp; Transfer
              </div>
              <BulletList
                size="sm"
                items={[
                  {
                    id: 'kelly-1',
                    content: (
                      <>
                        100 % Einsatz bedeutet: ein einziger Verlust → <strong>Bankrott</strong>.
                      </>
                    ),
                  },
                  {
                    id: 'kelly-2',
                    content: (
                      <>
                        Über <Latex tex="2f^*" /> schrumpft das Kapital langfristig{' '}
                        <strong>trotz Vorteil</strong>.
                      </>
                    ),
                  },
                  {
                    id: 'kelly-3',
                    content: (
                      <>
                        Praxis: Poker-Bankroll &amp; Positionsgrößen an der <strong>Börse</strong>.
                      </>
                    ),
                  },
                ]}
              />
            </div>
          </div>
        </Reveal>
      </div>

      {/* Step 3: Transition */}
      <Reveal step={step} at={3}>
        <TransitionCue question="Wie greifen alle diese mathematischen Bausteine am Ende zusammen?" />
      </Reveal>
    </SlideFrame>
  );
};
