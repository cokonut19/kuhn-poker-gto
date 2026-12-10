import React from 'react';
import { BulletList, Reveal, SlideFrame, TransitionCue } from '../SlidePrimitives';

export const Slide13Conclusion: React.FC<{ step: number }> = ({ step }) => {
  return (
    <SlideFrame subtitle="Von der Spieltheorie in die reale Welt">
      <div className="flex-1 min-h-0 flex flex-col justify-evenly">
        {/* Step 1: 3 Unboxed Columns */}
        <Reveal step={step} at={1}>
          <div className="grid grid-cols-3 gap-8">
            {/* 1. Richtiges Poker */}
            <div className="space-y-3">
              <div>
                <div className="text-[12px] font-semibold text-[#0f766e]">
                  1. Richtiges Poker
                </div>
                <h2 className="font-serif text-[20px] font-semibold text-[#18181b]">
                  Texas Hold&apos;em &amp; KI
                </h2>
              </div>
              <BulletList
                size="sm"
                items={[
                  {
                    id: 'poker-1',
                    content: (
                      <>
                        Dieselben Regeln (<strong>Bayes, Indifferenz, Nash</strong>) gelten bei
                        beliebigen Einsatzgrößen.
                      </>
                    ),
                  },
                  {
                    id: 'poker-2',
                    content: (
                      <>
                        Moderne Poker-KIs (z. B. <em>Pluribus</em>) lösen riesige Spielbäume nach
                        exakt diesem Gleichgewichtsprinzip.
                      </>
                    ),
                  },
                ]}
              />
            </div>

            {/* 2. Wirtschaft & Börse */}
            <div className="border-l border-[#e4e2dc] pl-8 space-y-3">
              <div>
                <div className="text-[12px] font-semibold text-[#b45309]">
                  2. Wirtschaft &amp; Börse
                </div>
                <h2 className="font-serif text-[20px] font-semibold text-[#18181b]">
                  Märkte &amp; Risiko
                </h2>
              </div>
              <BulletList
                size="sm"
                items={[
                  {
                    id: 'econ-1',
                    content: (
                      <>
                        <strong>Auktionen &amp; Preiskämpfe:</strong> Bieten unter Unsicherheit
                        über die Zahlungsbereitschaft der Konkurrenz.
                      </>
                    ),
                  },
                  {
                    id: 'econ-2',
                    content: (
                      <>
                        <strong>Finanzmärkte:</strong> Positionsgrößen per{' '}
                        <strong>Kelly-Kriterium</strong> statt All-In-Spekulation.
                      </>
                    ),
                  },
                ]}
              />
            </div>

            {/* 3. Politik & Gesellschaft */}
            <div className="border-l border-[#e4e2dc] pl-8 space-y-3">
              <div>
                <div className="text-[12px] font-semibold text-[#52525b]">
                  3. Politik &amp; Gesellschaft
                </div>
                <h2 className="font-serif text-[20px] font-semibold text-[#18181b]">
                  Verhandlung &amp; Strategie
                </h2>
              </div>
              <BulletList
                size="sm"
                items={[
                  {
                    id: 'pol-1',
                    content: (
                      <>
                        <strong>Signale deuten (Bayes):</strong> Drohungen und Zugeständnisse
                        verändern die Einschätzung des Gegners.
                      </>
                    ),
                  },
                  {
                    id: 'pol-2',
                    content: (
                      <>
                        <strong>Gleichgewichte:</strong> Verträge und Abschreckung bleiben stabil,
                        wenn Abweichen niemandem nützt.
                      </>
                    ),
                  },
                ]}
              />
            </div>
          </div>
        </Reveal>

        {/* Step 2: Written Final Summary as plain bullets (no box) */}
        <Reveal step={step} at={2}>
          <div className="border-t border-[#e4e2dc] pt-5 space-y-2.5">
            <h2 className="font-serif text-[19px] font-semibold text-[#18181b]">
              Fazit
            </h2>
            <BulletList
              items={[
                {
                  id: 'fin-1',
                  content: (
                    <>
                      <strong>Kuhn-Poker als Labor:</strong> Selbst ein 3-Karten-Spiel zeigt, wie
                      Wahrscheinlichkeitsrechnung und Spieltheorie zusammenwirken — und sogar das
                      Bluffen mathematisch erzwingen.
                    </>
                  ),
                },
                {
                  id: 'fin-2',
                  content: (
                    <>
                      <strong>Übertragbare Werkzeuge:</strong> Wer Informationen per{' '}
                      <strong>Bayes</strong> aktualisiert, im <strong>Gleichgewicht</strong>{' '}
                      unausbeutbar bleibt und Kapital nach <strong>Kelly</strong> steuert, trifft
                      bessere Entscheidungen unter Unsicherheit.
                    </>
                  ),
                },
              ]}
            />
          </div>
        </Reveal>
      </div>

      {/* Step 3: Transition to Live Testing */}
      <Reveal step={step} at={3} collapse>
        <TransitionCue question="Genug Theorie — auf den nächsten zwei Folien könnt ihr die Prinzipien jetzt selbst live testen!" />
      </Reveal>
    </SlideFrame>
  );
};
