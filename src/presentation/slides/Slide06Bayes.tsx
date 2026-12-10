import React from 'react';
import { Latex } from '../Latex';
import {
  BulletList,
  CardBadge,
  Reveal,
  SlideFrame,
  TransitionCue,
} from '../SlidePrimitives';

export const Slide06Bayes: React.FC<{ step: number }> = ({ step }) => {
  const isSoloStep1 = step <= 1;

  return (
    <SlideFrame subtitle="Wahrscheinlichkeiten durch neue Information aktualisieren">
      <div className="flex-1 min-h-0 flex flex-col justify-evenly">
        {/* Step 1: Centered (diagram + centered bullets below) when solo at step 1; shifts to consistent 2-col grid at step >= 2 */}
        <Reveal
          step={step}
          at={1}
          className={isSoloStep1 ? 'flex-1 flex items-center justify-center' : ''}
        >
          <div
            className={`transition-all duration-300 ${
              isSoloStep1
                ? 'flex flex-col items-center gap-6'
                : 'grid grid-cols-[1.18fr_1fr] gap-10 items-center'
            }`}
          >
            <div className="flex items-center justify-center gap-5">
              <CardBadge hidden label="Spieler 1" size="lg" />

              <div className="flex flex-col items-center gap-1 px-2 pb-5">
                <svg
                  width="38"
                  height="38"
                  viewBox="0 0 38 38"
                  aria-hidden="true"
                >
                  <circle cx="19" cy="19" r="17" fill="#b45309" />
                  <circle
                    cx="19"
                    cy="19"
                    r="13"
                    fill="none"
                    stroke="#fef3c7"
                    strokeWidth="1.5"
                    strokeDasharray="3 2.5"
                  />
                  <text
                    x="19"
                    y="23.5"
                    textAnchor="middle"
                    className="fill-white text-[13px] font-mono font-bold"
                  >
                    +1
                  </text>
                </svg>
                <svg
                  viewBox="0 0 110 16"
                  className="w-[110px] h-[16px]"
                  aria-hidden="true"
                >
                  <line
                    x1="2"
                    y1="8"
                    x2="98"
                    y2="8"
                    stroke="#b45309"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <polygon points="96,3 108,8 96,13" fill="#b45309" />
                </svg>
                <span className="font-mono text-[12.5px] font-semibold text-[#b45309]">
                  Bet (+1 Chip)
                </span>
              </div>

              <CardBadge card="Q" label="Spieler 2" size="lg" />
            </div>

            <div
              className={
                isSoloStep1
                  ? 'w-fit mx-auto'
                  : 'border-l border-[#e4e2dc] pl-10'
              }
            >
              <BulletList
                size={isSoloStep1 ? 'md' : 'sm'}
                items={[
                  {
                    id: 'var-prior',
                    content: (
                      <>
                        <Latex tex="P(K) = P(J) = \tfrac{1}{2}" /> — Startchance <strong>vor</strong>{' '}
                        der Bet (50/50)
                      </>
                    ),
                  },
                  {
                    id: 'var-king',
                    content: (
                      <>
                        <Latex tex="P(\text{Bet} \mid K) = 1" /> — mit dem König setzt S1 immer (100 %)
                      </>
                    ),
                  },
                  {
                    id: 'var-alpha',
                    content: (
                      <>
                        <Latex tex="\alpha = P(\text{Bet} \mid J)" /> — unbekannte Bluff-Rate mit
                        dem Buben
                      </>
                    ),
                  },
                ]}
              />
            </div>
          </div>
        </Reveal>

        {/* Step 2: Matching 2-column grid (aligned divider with Step 1) */}
        <Reveal step={step} at={2} collapse>
          <div className="border-t border-[#e4e2dc] pt-4 grid grid-cols-[1.18fr_1fr] gap-10 items-center">
            <div className="bg-[#edf7f5] border border-[#c4e3dc] border-l-4 border-l-[#0f766e] rounded-r-md px-5 py-3">
              <div className="text-[11px] font-sans font-semibold uppercase tracking-[0.14em] text-[#0f766e] mb-1">
                Satz von Bayes · Wie wahrscheinlich ist König bzw. Bube?
              </div>
              <div className="text-[15.5px] text-[#18181b]">
                <Latex
                  tex="\begin{aligned} P(K \mid \text{Bet}) &= \frac{P(\text{Bet} \mid K) \cdot P(K)}{P(\text{Bet} \mid K) \cdot P(K) + P(\text{Bet} \mid J) \cdot P(J)} \\[6pt] &= \frac{1 \cdot \frac{1}{2}}{1 \cdot \frac{1}{2} + \alpha \cdot \frac{1}{2}} = \frac{1}{1 + \alpha} \\[8pt] P(J \mid \text{Bet}) &= 1 - \frac{1}{1 + \alpha} = \frac{1 + \alpha}{1 + \alpha} - \frac{1}{1 + \alpha} = \frac{\alpha}{1 + \alpha} \end{aligned}"
                  block
                />
              </div>
            </div>

            <div className="border-l border-[#e4e2dc] pl-10 space-y-2.5">
              <h2 className="font-serif text-[18px] font-semibold text-[#18181b]">
                Aufbau der Formel
              </h2>
              <BulletList
                size="sm"
                items={[
                  {
                    id: 'bayes-num',
                    content: (
                      <>
                        <strong>Zähler:</strong> Fall „S1 hat König <em>und</em> setzt“.
                      </>
                    ),
                  },
                  {
                    id: 'bayes-den',
                    content: (
                      <>
                        <strong>Nenner:</strong> Alle Fälle, in denen S1 überhaupt setzt (König +
                        Bluff).
                      </>
                    ),
                  },
                  {
                    id: 'bayes-comp',
                    content: (
                      <>
                        <strong>Gegenwahrscheinlichkeit:</strong> Erweitern von{' '}
                        <Latex tex="1 = \tfrac{1+\alpha}{1+\alpha}" /> ergibt im Zähler{' '}
                        <Latex tex="(1+\alpha) - 1 = \alpha" />.
                      </>
                    ),
                  },
                ]}
              />
            </div>
          </div>
        </Reveal>

        {/* Step 3: Key Takeaways */}
        <Reveal step={step} at={3} collapse>
          <div className="border-t border-[#e4e2dc] pt-3">
            <BulletList
              size="sm"
              items={[
                {
                  id: 'bayes-1',
                  content: (
                    <>
                      Der Startwert <Latex tex="\tfrac{1}{2}" /> kürzt sich im Bruch heraus.
                    </>
                  ),
                },
                {
                  id: 'bayes-2',
                  content: (
                    <>
                      Die <span className="font-mono text-[13px]">Bet</span> verschiebt das Wissen
                      weg von 50/50 — beide Wahrscheinlichkeiten hängen nur noch von{' '}
                      <Latex tex="\alpha" /> ab.
                    </>
                  ),
                },
              ]}
            />
          </div>
        </Reveal>
      </div>

      <Reveal step={step} at={4} collapse>
        <TransitionCue question="Wie groß sollte Spieler 1 seine Bluff-Wahrscheinlichkeit α genau wählen?" />
      </Reveal>
    </SlideFrame>
  );
};
