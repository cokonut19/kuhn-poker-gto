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
  {
    scenario: 'Klarer Vorteil (60 %)',
    f: '20,0 %',
    bankroll: '50 €',
    mult: '5 × x',
  },
  {
    scenario: 'Kleiner Vorteil (55 %)',
    f: '10,0 %',
    bankroll: '100 €',
    mult: '10 × x',
  },
  {
    scenario: 'Realer Poker-Vorteil (52 %)',
    f: '4,0 %',
    bankroll: '250 €',
    mult: '25 × x',
  },
  {
    scenario: 'Kein Vorteil (50 %)',
    f: '0,0 %',
    bankroll: 'nicht spielen',
    mult: '—',
  },
];

export const Slide11Kelly: React.FC<{ step: number }> = ({ step }) => {
  return (
    <SlideFrame subtitle="John L. Kelly Jr. (1956)">
      <div className="space-y-3.5">
        {/* Step 1: Formula + Bankroll Inversion + Variable Legend */}
        <Reveal step={step} at={1}>
          <FormulaBox
            tone="emerald"
            label="Kelly-Kriterium · Optimaler Einsatzanteil & nötige Bankroll"
            className="py-2.5"
          >
            <div className="grid grid-cols-[1fr_1.25fr] gap-6 items-center">
              <div className="space-y-1 text-center">
                <div className="text-[19px]">
                  <Latex tex="f^* = \max\!\left(0,\; \frac{b \cdot p - q}{b}\right)" block />
                </div>
                <div className="text-[16px] text-[#0f766e] font-medium">
                  <Latex tex="\text{Nötige Bankroll: } B = \frac{x}{f^*}" />
                </div>
              </div>

              <div className="border-l border-[#b7dfd8] pl-5 text-[13.5px] space-y-1 text-[#27272a]">
                <div>
                  <Latex tex="f^*" /> : optimaler <strong>Kapitalanteil</strong> · <Latex tex="x" /> : Einsatz pro Runde · <Latex tex="B" /> : <strong>Bankroll</strong>
                </div>
                <div>
                  <Latex tex="p" /> : <strong>Gewinnchance</strong> (<Latex tex="q = 1 - p" /> = Verlustchance)
                </div>
                <div>
                  <Latex tex="b" /> : <strong>Netto-Quote</strong> (Reingewinn je <Latex tex="1\,\text{€}" /> Einsatz, unten <Latex tex="b = 1{:}1" />)
                </div>
              </div>
            </div>
          </FormulaBox>
        </Reveal>

        {/* Step 2: Concrete Bankroll Table for x = 10 € + Practical Rules */}
        <Reveal step={step} at={2}>
          <div className="grid grid-cols-[1.28fr_0.92fr] gap-6 items-center">
            <div className="space-y-1">
              <div className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-[#52525b]">
                Rechenbeispiel: Du willst x = 10 € pro Runde setzen (Quote 1 : 1)
              </div>
              <table className="booktabs-table text-[14px]">
                <thead>
                  <tr>
                    <th>Gewinnchance <Latex tex="p" /></th>
                    <th className="text-right">
                      Anteil <Latex tex="f^*" />
                    </th>
                    <th className="text-right">Bankroll <Latex tex="B" /></th>
                    <th className="text-right">Faktor</th>
                  </tr>
                </thead>
                <tbody>
                  {KELLY_ROWS.map((row) => (
                    <tr key={row.scenario}>
                      <td>{row.scenario}</td>
                      <td className="text-right font-mono text-[#0f766e] font-semibold">
                        {row.f}
                      </td>
                      <td className="text-right font-mono font-semibold text-[#18181b]">
                        {row.bankroll}
                      </td>
                      <td className="text-right font-mono text-[#52525b]">{row.mult}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-[#fdf6ea] border border-[#ead7b0] rounded-lg p-4 space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#b45309]">
                Praxisregel · Bankroll &amp; Börse
              </div>
              <BulletList
                size="sm"
                items={[
                  {
                    id: 'kelly-1',
                    content: (
                      <>
                        Bei 52 % Chance &amp; <strong>10 €</strong> Einsatz braucht man mind.{' '}
                        <strong>250 €</strong> — Vorsichtige spielen „Half-Kelly“ (<strong>500 €</strong>).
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
                        Genauso steuern Hedgefonds ihre Positionsgrößen an der <strong>Börse</strong>.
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
