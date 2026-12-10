import React from 'react';
import { Latex } from '../Latex';
import {
  BulletList,
  FormulaBox,
  Reveal,
  SlideFrame,
  TransitionCue,
} from '../SlidePrimitives';

const WORST_CASE_CARDS = [
  {
    title: 'Nie bluffen',
    alphaTex: '\\alpha = 0',
    counter: 'Gegner gibt mit der Dame gegen Bet immer auf (Fold).',
    explanation:
      'S1 gewinnt mit dem König gegen die Dame nur noch +1 statt im Schnitt +4/3 Chips — auf alle 6 Kartenpaare gerechnet verdoppelt sich der Verlust.',
    evTex: '-\\tfrac{2}{18}',
    approx: '−0,111',
    optimal: false,
  },
  {
    title: 'Immer bluffen',
    alphaTex: '\\alpha = 1',
    counter: 'Gegner geht mit der Dame gegen Bet immer mit (Call).',
    explanation:
      'Jeder Bluff mit dem Buben gegen Dame und König wird bezahlt (−2 Chips) — auf alle 6 Kartenpaare gerechnet verfünffacht sich der Verlust.',
    evTex: '-\\tfrac{5}{18}',
    approx: '−0,278',
    optimal: false,
  },
  {
    title: 'Optimal / Minimax',
    alphaTex: '\\alpha^* = \\tfrac{1}{3}',
    counter: 'Gegner bleibt unschlüssig — kein Angriff möglich.',
    explanation:
      'Gewinne mit dem König und einzelne Bluffs mit dem Buben halten sich die Waage — es bleibt nur der unvermeidbare Startnachteil.',
    evTex: '-\\tfrac{1}{18}',
    approx: '−0,056',
    optimal: true,
  },
] as const;

export const Slide09Minimax: React.FC<{ step: number }> = ({ step }) => {
  const isSoloStep1 = step <= 1;

  return (
    <SlideFrame subtitle="John von Neumann (1928)">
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
              tone="gold"
              label="Minimax-Prinzip · Worst Case absichern"
              className={isSoloStep1 ? 'py-3.5 px-10' : 'py-2.5'}
            >
              <div className="space-y-1.5 text-center">
                <div className={isSoloStep1 ? 'text-[22px]' : 'text-[19px]'}>
                  <Latex tex="\max_{\sigma_1} \min_{\sigma_2} E(\sigma_1, \sigma_2) = -\frac{1}{18}" block />
                </div>
                <div className={`${isSoloStep1 ? 'text-[15px]' : 'text-[13px]'} text-[#52525b]`}>
                  <Latex tex="\sigma_1, \sigma_2" /> : Strategien von Spieler 1 und Spieler 2
                </div>
              </div>
            </FormulaBox>

            <div className={isSoloStep1 ? 'w-fit mx-auto max-w-2xl' : undefined}>
              <BulletList
                size={isSoloStep1 ? 'md' : 'sm'}
                items={[
                  {
                    id: 'mm-1',
                    content: (
                      <>
                        <strong>Idee:</strong> Wähle die Strategie <Latex tex="\sigma_1" />, die auch
                        gegen den <strong>stärksten Gegenspieler</strong> („min“) am wenigsten
                        verliert („max“).
                      </>
                    ),
                  },
                  {
                    id: 'mm-2',
                    content: (
                      <>
                        <strong>Wie entsteht −1/18?</strong> Weil S1 zuerst handeln muss, verliert er
                        im Optimum über alle 6 Kartenpaare zusammen genau <Latex tex="\tfrac{1}{3}" />{' '}
                        Chip — pro Hand also <Latex tex="-\tfrac{1}{3} \div 6 = -\tfrac{1}{18}" />{' '}
                        Chip (mit Positionswechsel: fair = <Latex tex="0" />).
                      </>
                    ),
                  },
                ]}
              />
            </div>
          </div>
        </Reveal>

        {/* Step 2: 3 Side-by-Side Counter-Strategy Boxes */}
        <Reveal step={step} at={2} collapse>
          <div className="space-y-3">
            <h2 className="font-serif text-[19px] font-semibold text-[#18181b]">
              Wie der Worst-Case-Verlust bei verschiedenen Bluff-Raten entsteht
            </h2>
            <div className="grid grid-cols-3 gap-6 items-stretch">
              {WORST_CASE_CARDS.map((card) => (
                <div
                  key={card.title}
                  className={`rounded-lg border border-t-[3px] p-5 flex flex-col justify-between gap-4 ${
                    card.optimal
                      ? 'bg-[#edf7f5] border-[#0f766e]/40 border-t-[#0f766e]'
                      : 'bg-white border-[#d6d3cb] border-t-[#b45309]'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3
                        className={`font-serif text-[19px] font-semibold ${
                          card.optimal ? 'text-[#0f766e]' : 'text-[#18181b]'
                        }`}
                      >
                        {card.title}
                      </h3>
                      <span
                        className={`text-[15px] font-semibold shrink-0 ${
                          card.optimal ? 'text-[#0f766e]' : 'text-[#b45309]'
                        }`}
                      >
                        <Latex tex={card.alphaTex} />
                      </span>
                    </div>

                    <div className="text-[14px] leading-snug text-[#3f3f46]">
                      <span className="font-semibold text-[#18181b]">Gegenantwort S2: </span>
                      {card.counter}
                    </div>

                    <div className="text-[14px] leading-snug text-[#27272a]">
                      <span className="font-semibold text-[#18181b]">Folge: </span>
                      {card.explanation}
                    </div>
                  </div>

                  <div
                    className={`border-t pt-3 flex items-baseline justify-between ${
                      card.optimal ? 'border-[#b7dfd8]' : 'border-[#eceae4]'
                    }`}
                  >
                    <span className="text-[12.5px] font-medium text-[#52525b]">
                      Worst-Case-EV
                    </span>
                    <div
                      className={`flex items-baseline gap-2.5 font-semibold ${
                        card.optimal ? 'text-[#0f766e]' : 'text-[#b45309]'
                      }`}
                    >
                      <span className="text-[18px]">
                        <Latex tex={card.evTex} />
                      </span>
                      <span className="font-mono text-[14px] opacity-85">({card.approx})</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>

      {/* Step 3: Transition */}
      <Reveal step={step} at={3} collapse>
        <TransitionCue question="Wenn unsere Strategie mathematisch optimal ist — warum verlieren wir trotzdem einzelne Runden?" />
      </Reveal>
    </SlideFrame>
  );
};
