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
  const isSoloStep1 = step <= 1;

  return (
    <SlideFrame subtitle="John L. Kelly Jr. (1956)">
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
                : 'grid grid-cols-[1fr_1.25fr] gap-8 items-center'
            }`}
          >
            <FormulaBox
              tone="emerald"
              label="Kelly-Kriterium · Optimaler Anteil & Bankroll"
              className={isSoloStep1 ? 'py-3.5 px-10' : 'py-2.5'}
            >
              <div className="space-y-1 text-center">
                <div className={isSoloStep1 ? 'text-[22px]' : 'text-[19px]'}>
                  <Latex tex="f^* = \max\!\left(0,\; \frac{b \cdot p - q}{b}\right)" block />
                </div>
                <div className={`${isSoloStep1 ? 'text-[18px]' : 'text-[16px]'} text-[#0f766e] font-medium`}>
                  <Latex tex="\text{Nötige Bankroll: } B = \frac{x}{f^*}" />
                </div>
              </div>
            </FormulaBox>

            <div className={isSoloStep1 ? 'w-fit mx-auto' : undefined}>
              <BulletList
                size={isSoloStep1 ? 'md' : 'sm'}
                items={[
                  {
                    id: 'kelly-v1',
                    content: (
                      <>
                        <Latex tex="f^*" /> : optimaler <strong>Kapitalanteil</strong> ·{' '}
                        <Latex tex="x" /> : Einsatz pro Runde · <Latex tex="B" /> :{' '}
                        <strong>Bankroll</strong>
                      </>
                    ),
                  },
                  {
                    id: 'kelly-v2',
                    content: (
                      <>
                        <Latex tex="p" /> : <strong>Gewinnchance</strong> (
                        <Latex tex="q = 1 - p" /> = Verlustchance)
                      </>
                    ),
                  },
                  {
                    id: 'kelly-v3',
                    content: (
                      <>
                        <Latex tex="b" /> : <strong>Netto-Quote</strong> (Reingewinn je{' '}
                        <Latex tex="1\,\text{€}" /> Einsatz, unten <Latex tex="b = 1{:}1" />)
                      </>
                    ),
                  },
                ]}
              />
            </div>
          </div>
        </Reveal>

        {/* Step 2: Concrete Bankroll Table for x = 10 € + Unboxed Practical Rules */}
        <Reveal step={step} at={2} collapse>
          <div className="grid grid-cols-[1.28fr_0.92fr] gap-8 items-start">
            <div className="space-y-1.5">
              <div className="text-[14px] font-semibold text-[#18181b]">
                Rechenbeispiel: Du willst <Latex tex="x = 10\,\text{€}" /> pro Runde setzen (Quote 1 : 1)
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

            <div className="border-l border-[#e4e2dc] pl-8 space-y-2.5">
              <h2 className="font-serif text-[18px] font-semibold text-[#b45309]">
                Praxisregel: Bankroll &amp; Börse
              </h2>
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
                        Ab ca. <Latex tex="2f^*" /> schrumpft das Kapital langfristig{' '}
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
      <Reveal step={step} at={3} collapse>
        <TransitionCue question="Wie greifen alle diese mathematischen Bausteine am Ende zusammen?" />
      </Reveal>
    </SlideFrame>
  );
};
