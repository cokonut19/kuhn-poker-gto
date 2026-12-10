import React from 'react';
import { BulletList, FormulaBox, Reveal, SlideFrame, TransitionCue } from '../SlidePrimitives';

export const Slide13Conclusion: React.FC<{ step: number }> = ({ step }) => {
  return (
    <SlideFrame subtitle="Von der Spieltheorie in die reale Welt">
      <div className="space-y-5 my-auto">
        {/* Step 1: 3-Column Transfer Cards */}
        <Reveal step={step} at={1}>
          <div className="grid grid-cols-3 gap-6">
            {/* 1. Richtiges Poker */}
            <div className="bg-[#edf7f5] border border-[#c4e3dc] border-t-4 border-t-[#0f766e] rounded-lg p-5 space-y-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0f766e]">
                1. Richtiges Poker
              </div>
              <h2 className="font-serif text-[20px] font-semibold text-[#18181b]">
                Texas Hold&apos;em &amp; KI
              </h2>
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
            <div className="bg-[#fdf6ea] border border-[#ead7b0] border-t-4 border-t-[#b45309] rounded-lg p-5 space-y-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#b45309]">
                2. Wirtschaft &amp; Börse
              </div>
              <h2 className="font-serif text-[20px] font-semibold text-[#18181b]">
                Märkte &amp; Risiko
              </h2>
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
            <div className="bg-[#f3f1ec] border border-[#e4e2dc] border-t-4 border-t-[#3f3f46] rounded-lg p-5 space-y-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#52525b]">
                3. Politik &amp; Gesellschaft
              </div>
              <h2 className="font-serif text-[20px] font-semibold text-[#18181b]">
                Verhandlung &amp; Strategie
              </h2>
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

        {/* Step 2: Written Final Summary Box */}
        <Reveal step={step} at={2}>
          <FormulaBox tone="emerald" label="Schriftliches Fazit">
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
          </FormulaBox>
        </Reveal>
      </div>

      {/* Step 3: Transition to Live Testing */}
      <Reveal step={step} at={3}>
        <TransitionCue question="Genug Theorie — auf den nächsten zwei Folien könnt ihr die Prinzipien jetzt selbst live testen!" />
      </Reveal>
    </SlideFrame>
  );
};
