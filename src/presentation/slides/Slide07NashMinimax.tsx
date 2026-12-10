import React from 'react';
import { Latex } from '../Latex';
import { FormulaBox, Reveal, SlideFrame } from '../SlidePrimitives';

export const Slide07NashMinimax: React.FC<{ step: number }> = ({ step }) => {
  return (
    <SlideFrame
      slideNumber={7}
      totalSlides={11}
      section="Prinzip 3b · Spieltheorie"
      title="Nash-Gleichgewicht & Minimax-Optimalität"
      subtitle="Vollständige Lösung (Kuhn, 1950)"
    >
      <div className="space-y-6">
        {/* Step 1: Complete Strategy Booktabs Table */}
        <Reveal step={step} at={1}>
          <div className="grid grid-cols-2 gap-8">
            <div>
              <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0f766e] mb-2">
                Spieler 1 · Gleichgewichts-Familie (α = 1/3)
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
                      <Latex tex="0" />
                    </td>
                  </tr>
                  <tr>
                    <td className="font-serif font-semibold">Dame (Q)</td>
                    <td className="text-right">
                      <Latex tex="0" />
                    </td>
                    <td className="text-right">
                      <Latex tex="\alpha + \tfrac{1}{3} = \tfrac{2}{3}" />
                    </td>
                  </tr>
                  <tr>
                    <td className="font-serif font-semibold">König (K)</td>
                    <td className="text-right">
                      <Latex tex="3\alpha = 1" />{' '}
                      <span className="text-[#71717a] text-[12px]">(Value)</span>
                    </td>
                    <td className="text-right">
                      <Latex tex="1" />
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
                      <Latex tex="0" />
                    </td>
                  </tr>
                  <tr>
                    <td className="font-serif font-semibold">Dame (Q)</td>
                    <td className="text-right">
                      <Latex tex="0" />
                    </td>
                    <td className="text-right">
                      <Latex tex="\tfrac{1}{3}" />{' '}
                      <span className="text-[#71717a] text-[12px]">(Bluffcatcher)</span>
                    </td>
                  </tr>
                  <tr>
                    <td className="font-serif font-semibold">König (K)</td>
                    <td className="text-right">
                      <Latex tex="1" />{' '}
                      <span className="text-[#71717a] text-[12px]">(Value)</span>
                    </td>
                    <td className="text-right">
                      <Latex tex="1" />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </Reveal>

        {/* Steps 2 & 3: Nash & Minimax */}
        <div className="grid grid-cols-2 gap-8">
          <Reveal step={step} at={2}>
            <FormulaBox tone="emerald" label="Nash-Gleichgewicht (1950)">
              <p className="text-[16px] leading-relaxed text-[#18181b]">
                Kein Spieler kann seinen Erwartungswert durch <strong>einseitiges Abweichen</strong>{' '}
                verbessern. Weil reine Strategien („immer“ oder „nie“) sofort ausnutzbar wären,
                sind <strong>gemischte Strategien</strong> zwingend.
              </p>
            </FormulaBox>
          </Reveal>

          <Reveal step={step} at={3}>
            <FormulaBox tone="gold" label="Minimax-Theorem (von Neumann, 1928)">
              <div className="text-[17px] mb-1.5">
                <Latex tex="\max_{\sigma_1} \min_{\sigma_2} \operatorname{EV}(\sigma_1, \sigma_2) = -\frac{1}{18} \quad (\text{fair: } 0)" />
              </div>
              <p className="text-[15px] leading-snug text-[#27272a]">
                Selbst gegen einen allwissenden Gegner (<em>Best Response</em>) ist die
                GTO-Strategie mathematisch <strong>unausbeutbar</strong>.
              </p>
            </FormulaBox>
          </Reveal>
        </div>
      </div>
    </SlideFrame>
  );
};
