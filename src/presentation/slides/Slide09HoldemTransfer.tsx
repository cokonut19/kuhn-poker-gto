import React from 'react';
import { Latex } from '../Latex';
import { FormulaBox, Reveal, SlideFrame } from '../SlidePrimitives';

const SIZING_ROWS = [
  {
    label: '½ Pot (wie Kuhn-Poker: P = 2, B = 1)',
    bluffShare: '25,0 %',
    ratio: '3 : 1',
    mdf: '66,7 % (2/3)',
    highlight: true,
  },
  {
    label: '1× Pot-Bet (P = 100, B = 100)',
    bluffShare: '33,3 %',
    ratio: '2 : 1',
    mdf: '50,0 % (1/2)',
    highlight: false,
  },
  {
    label: '2× Overbet (P = 100, B = 200)',
    bluffShare: '40,0 %',
    ratio: '3 : 2',
    mdf: '33,3 % (1/3)',
    highlight: false,
  },
];

export const Slide09HoldemTransfer: React.FC<{ step: number }> = ({ step }) => {
  return (
    <SlideFrame
      slideNumber={9}
      totalSlides={11}
      section="Prinzip 5 · Transfer in echtes Poker"
      title="Texas Hold'em am River: Pot Odds & MDF"
      subtitle="Identische Indifferenz-Mathematik für beliebige Einsätze"
    >
      <div className="space-y-5">
        {/* Step 1: Context */}
        <Reveal step={step} at={1}>
          <p className="text-[17px] leading-relaxed text-[#27272a]">
            Am <strong>River</strong> liegen alle 5 Gemeinschaftskarten — keine weiteren Ziehungen.
            Bei Pot-Größe <Latex tex="P" /> und Einsatz <Latex tex="B" /> entsteht exakt dieselbe
            Call-vs.-Fold-Entscheidung wie in Kuhn-Poker.
          </p>
        </Reveal>

        {/* Step 2: Two side-by-side derived formulas */}
        <Reveal step={step} at={2}>
          <div className="grid grid-cols-2 gap-6">
            <FormulaBox tone="emerald" label="1. Optimaler Bluff-Anteil (aus Pot Odds)">
              <div className="text-[20px] py-0.5">
                <Latex tex="b^* = \frac{B}{P + 2B}" block />
              </div>
              <p className="mt-1.5 text-[14px] text-[#3f3f46] leading-snug">
                Der Verteidiger zahlt <Latex tex="B" />, um den Endpot <Latex tex="P + 2B" /> zu
                gewinnen. Bei genau diesem Bluff-Anteil ist sein Call <Latex tex="\operatorname{EV} = 0" />.
              </p>
            </FormulaBox>

            <FormulaBox tone="gold" label="2. Minimum Defense Frequency (MDF)">
              <div className="text-[20px] py-0.5">
                <Latex tex="\operatorname{MDF} = \frac{P}{P + B}" block />
              </div>
              <p className="mt-1.5 text-[14px] text-[#3f3f46] leading-snug">
                Herleitung aus <Latex tex="(1-c)P - cB = 0" />: Verteidiger muss mindestens diesen
                Anteil callen, sonst wird jeder Bluff des Angreifers profitabel.
              </p>
            </FormulaBox>
          </div>
        </Reveal>

        {/* Step 3: Booktabs Sizing Table */}
        <Reveal step={step} at={3}>
          <div className="space-y-2">
            <table className="booktabs-table text-[15px]">
              <thead>
                <tr>
                  <th>Einsatzgröße am River</th>
                  <th className="text-right">Bluff-Anteil <Latex tex="b^*" /></th>
                  <th className="text-right">Value : Bluff</th>
                  <th className="text-right">MDF (Call-Quote)</th>
                </tr>
              </thead>
              <tbody>
                {SIZING_ROWS.map((row) => (
                  <tr
                    key={row.label}
                    className={row.highlight ? 'bg-[#edf7f5] font-semibold' : undefined}
                  >
                    <td className={row.highlight ? 'text-[#0f766e]' : undefined}>{row.label}</td>
                    <td className="text-right font-mono">{row.bluffShare}</td>
                    <td className="text-right font-mono">{row.ratio}</td>
                    <td className="text-right font-mono">{row.mdf}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-[13px] text-[#52525b]">
              <strong>Exakte Übereinstimmung:</strong> Für <Latex tex="P=2, B=1" /> (Kuhn-Poker)
              liefern die Formeln <Latex tex="3:1" /> (<Latex tex="\alpha^* = \tfrac{1}{3}" />) und{' '}
              <Latex tex="\operatorname{MDF} = \tfrac{2}{3}" /> (Durchschnitt der Call-Quoten von K
              und Q).
            </p>
          </div>
        </Reveal>
      </div>
    </SlideFrame>
  );
};
