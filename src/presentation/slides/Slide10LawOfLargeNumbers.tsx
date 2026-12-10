import React from 'react';
import { Latex } from '../Latex';
import {
  FormulaBox,
  Reveal,
  SlideFrame,
  TransitionCue,
} from '../SlidePrimitives';

const LLN_ROWS = [
  { n: '10', se: '0,428', ci: '[−0,894 ; +0,783]', verdict: 'Zufall dominiert — oft sogar im Plus' },
  { n: '100', se: '0,135', ci: '[−0,321 ; +0,210]', verdict: 'Starke Schwankung noch spürbar' },
  { n: '1.000', se: '0,043', ci: '[−0,139 ; +0,028]', verdict: 'Trend sichtbar — noch knapp an der 0' },
  { n: '10.000', se: '0,014', ci: '[−0,082 ; −0,029]', verdict: 'Theoretischer Wert −0,056 setzt sich durch' },
];

export const Slide10LawOfLargeNumbers: React.FC<{ step: number }> = ({ step }) => {
  return (
    <SlideFrame subtitle="Warum eine einzelne Hand nichts über die Strategie beweist">
      <div className="space-y-3">
        {/* Step 1: Simple Convergence Formula + Variable Legend */}
        <Reveal step={step} at={1}>
          <FormulaBox
            tone="emerald"
            label="Gesetz der großen Zahlen · Zufall glättet sich über die Zeit"
            className="py-2.5"
          >
            <div className="grid grid-cols-[1.05fr_1.2fr] gap-6 items-center">
              <div className="space-y-1 text-center">
                <div className="text-[19px]">
                  <Latex tex="\varnothing_n \;\xrightarrow{\;n \to \infty\;}\; \mu = -\frac{1}{18} \approx -0{,}056" block />
                </div>
                <div className="text-[15px] text-[#3f3f46]">
                  <Latex tex="\text{Typische Abweichung} \approx \frac{\sigma}{\sqrt{n}}" />
                </div>
              </div>

              <div className="border-l border-[#b7dfd8] pl-5 text-[13.5px] space-y-1 text-[#27272a]">
                <div>
                  <Latex tex="\varnothing_n" /> : eigener <strong>Durchschnittsgewinn</strong> nach <Latex tex="n" /> Händen
                </div>
                <div>
                  <Latex tex="\mu" /> : theoretischer <strong>Erwartungswert</strong> (<Latex tex="-0{,}056" /> Chips/Hand)
                </div>
                <div>
                  <Latex tex="\sigma" /> : <strong>Streuung</strong> je Hand (<Latex tex="\approx 1{,}35" /> Chips — <Latex tex="24\times" /> größer als <Latex tex="|\mu|" />)
                </div>
              </div>
            </div>
          </FormulaBox>
        </Reveal>

        {/* Step 2: Convergence Table + Concrete Sample-Size Example */}
        <Reveal step={step} at={2}>
          <div className="space-y-2.5">
            <div className="space-y-1">
              <div className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-[#52525b]">
                Typischer 95-%-Streubereich nach n Händen (Spieler 1 im Gleichgewicht)
              </div>
              <table className="booktabs-table text-[13.5px]">
                <thead>
                  <tr>
                    <th>Anzahl Hände <Latex tex="n" /></th>
                    <th className="text-right">Streuung <Latex tex="\sigma / \sqrt{n}" /></th>
                    <th className="text-center">95-%-Bereich um <Latex tex="-0{,}056" /></th>
                    <th>Was man am Tisch erlebt</th>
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

            <div className="bg-[#fdf6ea] border border-[#ead7b0] rounded-lg px-4 py-2.5 flex items-center justify-between gap-6 text-[13.5px]">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#b45309] mr-2">
                  Rechenbeispiel · Mindest-Stichprobe:
                </span>
                <span className="text-[#27272a]">
                  Ab wann ist der Effekt (<Latex tex="\tfrac{1}{18}" />) mit 95 % Sicherheit kein Zufall mehr?
                </span>
              </div>
              <div className="shrink-0 font-medium text-[#18181b]">
                <Latex tex="1{,}96\cdot\frac{\sigma}{\sqrt{n}} < |\mu| \;\Longrightarrow\; n \ge 2.279 \approx \mathbf{2.300\text{ Hände}}" />
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      {/* Step 3: User's Exact Bridge Question */}
      <Reveal step={step} at={3}>
        <TransitionCue question="Wir haben jetzt eine optimale Strategie — aber wie verhindern wir, dass eine einzige Pechsträhne uns bankrott macht?" />
      </Reveal>
    </SlideFrame>
  );
};
