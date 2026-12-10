import React from 'react';
import { Latex } from '../Latex';
import { FormulaBox, Reveal, SlideFrame } from '../SlidePrimitives';

const DEAL_ROWS = [
  { deal: '(J, Q)', note: 'S1 blufft mit α = 1/3; S2 callt 1/3', ev: '-\\tfrac{2}{3}', approx: '−0,667' },
  { deal: '(J, K)', note: 'S1 blufft mit α = 1/3; K callt immer', ev: '-\\tfrac{4}{3}', approx: '−1,333' },
  { deal: '(Q, J)', note: 'S1 checkt; J blufft 1/3, Q callt 2/3', ev: '+1', approx: '+1,000' },
  { deal: '(Q, K)', note: 'S1 checkt; K setzt, Q callt 2/3', ev: '-\\tfrac{5}{3}', approx: '−1,667' },
  { deal: '(K, J)', note: 'S1 setzt immer; J foldet immer', ev: '+1', approx: '+1,000' },
  { deal: '(K, Q)', note: 'S1 setzt immer; Q callt 1/3', ev: '+\\tfrac{4}{3}', approx: '+1,333' },
];

export const Slide04ExpectedValue: React.FC<{ step: number }> = ({ step }) => {
  return (
    <SlideFrame
      slideNumber={4}
      totalSlides={11}
      section="Prinzip 1 · Stochastik"
      title="Erwartungswert im Entscheidungsbaum"
      subtitle="Bewertung unter Unsicherheit"
    >
      <div className="grid grid-cols-[1fr_1.15fr] gap-10 items-center">
        {/* Left: Formula + Connection to Game Tree */}
        <div className="space-y-5">
          <Reveal step={step} at={1}>
            <FormulaBox tone="emerald" label="Definition · Erwartungswert">
              <div className="py-1 text-center text-[21px]">
                <Latex tex="\operatorname{EV}(X) = \sum_{i} P(E_i) \cdot x_i" block />
              </div>
              <p className="mt-2 text-[15px] text-[#3f3f46] leading-snug">
                Entscheidungen werden am <strong>langfristigen Durchschnitt</strong> gemessen —
                nicht am zufälligen Ausgang einer einzelnen Hand.
              </p>
            </FormulaBox>
          </Reveal>

          <Reveal step={step} at={2}>
            <div className="space-y-3 text-[16px] leading-relaxed text-[#27272a]">
              <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0f766e]">
                Berechnung am Spielbaum
              </div>
              <p>
                Für jedes Kartenpaar <Latex tex="(c_1, c_2)" /> liefert der Spielbaum über die
                Pfadwahrscheinlichkeiten (Multiplikationssatz) einen bedingten Erwartungswert{' '}
                <Latex tex="\operatorname{EV}(S_1 \mid c_1, c_2)" />.
              </p>
              <p>
                Da alle 6 Kartenpaare gleich wahrscheinlich sind, gilt für das gesamte Spiel:
              </p>
              <div className="bg-[#f3f1ec] border border-[#e4e2dc] rounded-md px-4 py-2.5 text-center text-[18px]">
                <Latex tex="\operatorname{EV}(S_1) = \frac{1}{6} \sum_{(c_1, c_2)} \operatorname{EV}(S_1 \mid c_1, c_2)" />
              </div>
            </div>
          </Reveal>
        </div>

        {/* Right: Exact 6-Deal Table in Equilibrium */}
        <Reveal step={step} at={3}>
          <div className="space-y-3">
            <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#52525b]">
              Alle 6 Kartenverteilungen im Gleichgewicht (α = 1/3)
            </div>
            <table className="booktabs-table text-[14px]">
              <thead>
                <tr>
                  <th>Blatt (S1, S2)</th>
                  <th>Verlauf im Gleichgewicht</th>
                  <th className="text-right">Exakt</th>
                  <th className="text-right">Dezimal</th>
                </tr>
              </thead>
              <tbody>
                {DEAL_ROWS.map((row) => (
                  <tr key={row.deal}>
                    <td className="font-mono font-semibold text-[#18181b]">{row.deal}</td>
                    <td className="text-[#52525b] text-[13px]">{row.note}</td>
                    <td className="text-right font-medium">
                      <Latex tex={row.ev} />
                    </td>
                    <td className="text-right font-mono text-[#52525b]">{row.approx}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-[#18181b] bg-[#edf7f5] font-semibold">
                  <td colSpan={2} className="text-[#0f766e]">
                    Gesamt-Erwartungswert (Summe ÷ 6)
                  </td>
                  <td className="text-right text-[#0f766e]">
                    <Latex tex="-\tfrac{1}{18}" />
                  </td>
                  <td className="text-right font-mono text-[#0f766e]">−0,0556</td>
                </tr>
              </tfoot>
            </table>
            <p className="text-[13px] text-[#52525b] leading-snug">
              <strong>Positionsnachteil:</strong> Spieler 1 verliert im Gleichgewicht{' '}
              <Latex tex="\tfrac{1}{18}" /> Chip/Hand. Bei abwechselnden Positionen ist der
              Spielwert exakt <Latex tex="0" />.
            </p>
          </div>
        </Reveal>
      </div>
    </SlideFrame>
  );
};
