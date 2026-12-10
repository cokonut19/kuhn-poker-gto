import React from 'react';
import { Latex } from '../Latex';
import { FormulaBox, Reveal, SlideFrame } from '../SlidePrimitives';

const KELLY_ROWS = [
  { scenario: 'Fairer Vorteil (60 % bei Quote 1:1)', p: '0,60', b: '1 : 1', f: '20,0 %' },
  { scenario: 'Kleiner Vorteil (55 % bei Quote 1:1)', p: '0,55', b: '1 : 1', f: '10,0 %' },
  { scenario: 'Faires Spiel ohne Vorteil', p: '0,50', b: '1 : 1', f: '0,0 %' },
  { scenario: 'Starke Quote (60 % bei Quote 2:1)', p: '0,60', b: '2 : 1', f: '40,0 %' },
];

export const Slide10Kelly: React.FC<{ step: number }> = ({ step }) => {
  return (
    <SlideFrame
      slideNumber={10}
      totalSlides={11}
      section="Ausblick · Kapital-Management"
      title="Kelly-Kriterium: Von der Spieltheorie an die Börse"
      subtitle="John L. Kelly Jr. (1956)"
    >
      <div className="space-y-5">
        {/* Step 1: Bridge */}
        <Reveal step={step} at={1}>
          <p className="text-[17px] leading-relaxed text-[#27272a]">
            Der Erwartungswert beantwortet nur, <strong>ob</strong> man spielen sollte (
            <Latex tex="\operatorname{EV} > 0" />). Setzt man aber sein gesamtes Kapital, führt
            ein einziger Verlust zum Ruin. Das Kelly-Kriterium bestimmt,{' '}
            <strong>wie viel</strong> Kapitalanteil <Latex tex="f^*" /> optimal eingesetzt wird.
          </p>
        </Reveal>

        {/* Step 2: Formula */}
        <Reveal step={step} at={2}>
          <FormulaBox tone="emerald" label="Maximierung des logarithmischen Wachstums g(f)">
            <div className="grid grid-cols-[1fr_1.1fr] gap-8 items-center">
              <div className="text-[22px] text-center">
                <Latex tex="f^* = \frac{b \cdot p - q}{b}" block />
              </div>
              <div className="border-l border-[#b7dfd8] pl-6 text-[15px] text-[#27272a] space-y-1">
                <div>
                  <Latex tex="p" />: Gewinnwahrscheinlichkeit (<Latex tex="q = 1 - p" />)
                </div>
                <div>
                  <Latex tex="b" />: Netto-Quote (Reingewinn je <Latex tex="1\,\text{€}" /> Einsatz)
                </div>
                <div className="text-[#52525b] text-[13px] pt-0.5">
                  Maximiert <Latex tex="g(f) = p\ln(1+bf) + q\ln(1-f)" />
                </div>
              </div>
            </div>
          </FormulaBox>
        </Reveal>

        {/* Step 3: Examples & Finance Bridge */}
        <Reveal step={step} at={3}>
          <div className="grid grid-cols-[1.25fr_0.9fr] gap-7 items-center">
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

            <div className="bg-[#fdf6ea] border border-[#ead7b0] rounded-lg p-4 space-y-2 text-[14px] text-[#27272a] leading-snug">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#b45309]">
                Overbetting &amp; Praxis
              </div>
              <p>
                Setzt man mehr als <Latex tex="2f^*" />, schrumpft das Kapital langfristig{' '}
                <strong>trotz positivem Erwartungswert</strong>.
              </p>
              <p className="text-[#52525b]">
                Anwendung: Poker-Bankroll-Management, Optionspreis-Modelle &amp; Positionsgrößen
                quantitativer Fonds.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </SlideFrame>
  );
};
