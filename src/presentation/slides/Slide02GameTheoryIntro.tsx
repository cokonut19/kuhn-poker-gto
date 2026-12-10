import React from 'react';
import { BulletList, CardBadge, Reveal, SlideFrame, TransitionCue } from '../SlidePrimitives';

export const Slide02GameTheoryIntro: React.FC<{ step: number }> = ({ step }) => {
  return (
    <SlideFrame subtitle="Strategische Entscheidungen unter Unsicherheit">
      <div className="flex-1 min-h-0 flex flex-col justify-evenly">
        <Reveal step={step} at={1}>
          <div className="space-y-3">
            <h2 className="font-serif text-[21px] font-semibold text-[#18181b]">
              Was untersucht die Spieltheorie?
            </h2>
            <BulletList
              items={[
                {
                  id: 'gt-interaktion',
                  content: (
                    <>
                      <strong>Strategische Interaktion:</strong> Mein optimales Verhalten hängt
                      davon ab, was mein Gegenüber tut.
                    </>
                  ),
                },
                {
                  id: 'gt-modell',
                  content: (
                    <>
                      <strong>Mathematische Modellierung:</strong> Regeln, mögliche Züge und
                      Auszahlungen werden exakt berechnet.
                    </>
                  ),
                },
                {
                  id: 'gt-praxis',
                  content: (
                    <>
                      <strong>Praxisbezug:</strong> Wirtschaft (Auktionen, Preiskämpfe), Informatik
                      (KI) und Politik.
                    </>
                  ),
                },
              ]}
            />
          </div>
        </Reveal>

        <Reveal step={step} at={2}>
          <div className="border-t border-[#e4e2dc] pt-6 grid grid-cols-2 gap-10 items-stretch">
            <div className="flex flex-col justify-between gap-6">
              <div className="space-y-2.5">
                <h3 className="font-serif text-[19px] font-semibold text-[#18181b]">
                  Vollständige Information (z. B. Schach)
                </h3>
                <BulletList
                  items={[
                    { id: 'full-1', content: 'Alle Figuren und Züge sind für beide offen sichtbar.' },
                    { id: 'full-2', content: 'Kein Zufall, keine geheimen Informationen.' },
                  ]}
                />
              </div>
              <div
                className="h-[116px] flex items-center justify-center gap-8 text-[72px] leading-none text-[#18181b] select-none"
                aria-label="Schachsymbole: Läufer, Turm, Springer"
              >
                <span>♗</span>
                <span>♖</span>
                <span>♘</span>
              </div>
            </div>

            <div className="border-l border-[#e4e2dc] pl-10 flex flex-col justify-between gap-6">
              <div className="space-y-2.5">
                <h3 className="font-serif text-[19px] font-semibold text-[#b45309]">
                  Unvollständige Information (z. B. Poker)
                </h3>
                <BulletList
                  items={[
                    { id: 'inc-1', content: 'Verdeckte Karten — man kennt das Blatt des Gegners nicht.' },
                    { id: 'inc-2', content: 'Aktionen verraten Hinweise; Täuschung (Bluffen) wird möglich.' },
                  ]}
                />
              </div>
              <div
                className="h-[116px] flex items-center justify-center select-none"
                aria-label="Drei gefächerte Pokerkarten: Bube, Dame, König"
              >
                <div className="-rotate-[16deg] translate-y-2 translate-x-5 z-10 shadow-md rounded-lg">
                  <CardBadge card="J" size="md" />
                </div>
                <div className="-translate-y-1 z-20 shadow-md rounded-lg">
                  <CardBadge card="Q" size="md" />
                </div>
                <div className="rotate-[16deg] translate-y-2 -translate-x-5 z-30 shadow-md rounded-lg">
                  <CardBadge card="K" size="md" />
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      <Reveal step={step} at={3} collapse>
        <TransitionCue question="Warum reduzieren wir echtes Poker für die Mathematik auf ein Mini-Modell — und wie sieht es aus?" />
      </Reveal>
    </SlideFrame>
  );
};
