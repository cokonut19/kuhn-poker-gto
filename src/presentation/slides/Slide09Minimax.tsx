import React from 'react';
import { Latex } from '../Latex';
import {
  BulletList,
  FormulaBox,
  Reveal,
  SlideFrame,
  TransitionCue,
} from '../SlidePrimitives';

const WORST_CASE_ROWS = [
  {
    strategy: 'Nie bluffen (α = 0)',
    counter: 'Gegner foldet Dame immer gegen Bet',
    evTex: '-\\tfrac{2}{18}',
    approx: '−0,111',
    highlight: false,
  },
  {
    strategy: 'Immer bluffen (α = 1)',
    counter: 'Gegner callt Dame immer gegen Bet',
    evTex: '-\\tfrac{5}{18}',
    approx: '−0,278',
    highlight: false,
  },
  {
    strategy: 'Optimal / Minimax (α* = 1/3)',
    counter: 'Gegner bleibt indifferent — kein Angriff möglich',
    evTex: '-\\tfrac{1}{18}',
    approx: '−0,056',
    highlight: true,
  },
];

export const Slide09Minimax: React.FC<{ step: number }> = ({ step }) => {
  return (
    <SlideFrame subtitle="John von Neumann (1928)">
      <div className="space-y-4">
        {/* Step 1: Minimax Principle + Formula + Variable Legend */}
        <Reveal step={step} at={1}>
          <FormulaBox tone="gold" label="Minimax-Prinzip · Das Beste im schlechtesten Fall (Worst Case)">
            <div className="grid grid-cols-[1.1fr_1.15fr] gap-8 items-center">
              <div className="space-y-2">
                <div className="text-[19px]">
                  <Latex tex="\max_{\sigma_1} \min_{\sigma_2} E(\sigma_1, \sigma_2) = -\frac{1}{18}" block />
                </div>
                <div className="text-[13px] text-[#52525b]">
                  <Latex tex="\sigma_1, \sigma_2" /> : Strategien von Spieler 1 und Spieler 2
                </div>
              </div>

              <div className="border-l border-[#ead7b0] pl-6">
                <BulletList
                  size="sm"
                  items={[
                    {
                      id: 'mm-1',
                      content: (
                        <>
                          Wähle die Strategie <Latex tex="\sigma_1" />, die auch gegen den{' '}
                          <strong>perfekten Gegenspieler</strong> am wenigsten verliert.
                        </>
                      ),
                    },
                    {
                      id: 'mm-2',
                      content: (
                        <>
                          Positionsnachteil von S1 beträgt nur <Latex tex="\tfrac{1}{18}" /> Chip/Hand
                          (bei Positionswechsel: fair = <Latex tex="0" />).
                        </>
                      ),
                    },
                  ]}
                />
              </div>
            </div>
          </FormulaBox>
        </Reveal>

        {/* Step 2: Exact Counter-Strategy Comparison Table */}
        <Reveal step={step} at={2}>
          <div className="space-y-2">
            <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#52525b]">
              Spieler 1 gegen die mathematisch beste Gegenstrategie
            </div>
            <table className="booktabs-table text-[15px]">
              <thead>
                <tr>
                  <th>Strategie von Spieler 1</th>
                  <th>Beste Gegenantwort von Spieler 2</th>
                  <th className="text-right">Worst-Case-EV</th>
                  <th className="text-right">Dezimal</th>
                </tr>
              </thead>
              <tbody>
                {WORST_CASE_ROWS.map((row) => (
                  <tr
                    key={row.strategy}
                    className={row.highlight ? 'bg-[#edf7f5] font-semibold' : undefined}
                  >
                    <td className={row.highlight ? 'text-[#0f766e]' : undefined}>
                      {row.strategy}
                    </td>
                    <td className="text-[#52525b] text-[14px]">{row.counter}</td>
                    <td className={`text-right ${row.highlight ? 'text-[#0f766e]' : ''}`}>
                      <Latex tex={row.evTex} />
                    </td>
                    <td className={`text-right font-mono ${row.highlight ? 'text-[#0f766e]' : ''}`}>
                      {row.approx}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </div>

      {/* Step 3: Transition */}
      <Reveal step={step} at={3}>
        <TransitionCue question="Wenn unsere Strategie mathematisch optimal ist — warum verlieren wir trotzdem einzelne Runden?" />
      </Reveal>
    </SlideFrame>
  );
};
