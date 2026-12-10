import React from 'react';
import { Latex } from '../Latex';
import { FormulaBox, Reveal, SlideFrame } from '../SlidePrimitives';

const LLN_ROWS = [
  { n: '10', se: '0,428', ci: '[−0,894 ; +0,783]', verdict: 'Rauschen dominiert · oft im Plus' },
  { n: '100', se: '0,135', ci: '[−0,321 ; +0,210]', verdict: 'Starke Schwankung · Zufall spürbar' },
  { n: '1.000', se: '0,043', ci: '[−0,139 ; +0,028]', verdict: 'Trend sichtbar · noch nicht sicher < 0' },
  { n: '10.000', se: '0,014', ci: '[−0,082 ; −0,029]', verdict: 'Erwartungswert −0,0556 setzt sich durch' },
];

export const Slide08LawOfLargeNumbers: React.FC<{ step: number }> = ({ step }) => {
  return (
    <SlideFrame
      slideNumber={8}
      totalSlides={11}
      section="Prinzip 4 · Asymptotik & Varianz"
      title="Gesetz der großen Zahlen: Zufall vs. Strategie"
      subtitle="Warum eine einzelne Hand nichts beweist"
    >
      <div className="space-y-6">
        {/* Step 1: Formula */}
        <Reveal step={step} at={1}>
          <FormulaBox tone="emerald" label="Schwaches Gesetz der großen Zahlen & Standardfehler">
            <div className="grid grid-cols-[1.2fr_1fr] gap-8 items-center">
              <div className="text-[20px]">
                <Latex
                  tex="\overline{X}_n = \frac{1}{n}\sum_{k=1}^{n} X_k \;\xrightarrow{\;n \to \infty\;}\; \mu = -\frac{1}{18} \approx -0{,}0556"
                  block
                />
              </div>
              <div className="border-l border-[#b7dfd8] pl-6 space-y-1 text-[16px]">
                <div>
                  <Latex tex="\sigma = \frac{\sqrt{593}}{18} \approx 1{,}353 \text{ Chips/Hand}" />
                </div>
                <div className="text-[#3f3f46]">
                  Standardfehler des Mittels: <Latex tex="\operatorname{SE}_n = \frac{\sigma}{\sqrt{n}}" />
                </div>
              </div>
            </div>
          </FormulaBox>
        </Reveal>

        {/* Step 2: Analytical Convergence Table */}
        <Reveal step={step} at={2}>
          <div className="space-y-2">
            <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#52525b]">
              Typischer 95-%-Streubereich des Durchschnitts <Latex tex="\mu \pm 1{,}96 \cdot \operatorname{SE}_n" /> (Spieler 1 im Gleichgewicht)
            </div>
            <table className="booktabs-table text-[15px]">
              <thead>
                <tr>
                  <th>Hände <Latex tex="n" /></th>
                  <th className="text-right">Standardfehler <Latex tex="\operatorname{SE}_n" /></th>
                  <th className="text-center">95-%-Bereich um <Latex tex="\mu = -0{,}056" /></th>
                  <th>Statistische Aussage</th>
                </tr>
              </thead>
              <tbody>
                {LLN_ROWS.map((row) => (
                  <tr key={row.n}>
                    <td className="font-mono font-semibold">{row.n}</td>
                    <td className="text-right font-mono">{row.se}</td>
                    <td className="text-center font-mono text-[#18181b]">{row.ci}</td>
                    <td className="text-[#52525b]">{row.verdict}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>

        {/* Step 3: Core Takeaway */}
        <Reveal step={step} at={3}>
          <div className="bg-[#fdf6ea] border border-[#ead7b0] rounded-lg px-6 py-3.5 text-[16px] text-[#27272a]">
            <strong className="text-[#b45309]">Kernaussage:</strong> Kurzfristig (10–100 Hände)
            überdeckt die Standardabweichung (<Latex tex="\sigma \approx 1{,}35" />) den strategischen
            Vorteil oder Nachteil (<Latex tex="|\mu| \approx 0{,}056" />) um ein Vielfaches. Erst bei
            großem <Latex tex="n" /> konvergiert das Ergebnis zuverlässig gegen den Erwartungswert.
          </div>
        </Reveal>
      </div>
    </SlideFrame>
  );
};
