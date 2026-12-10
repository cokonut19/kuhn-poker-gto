import React from 'react';
import { BulletList, FormulaBox, Reveal, SlideFrame, TransitionCue } from '../SlidePrimitives';

export const Slide02GameTheoryIntro: React.FC<{ step: number }> = ({ step }) => {
  return (
    <SlideFrame subtitle="Strategische Entscheidungen unter Unsicherheit">
      <div className="space-y-5">
        <Reveal step={step} at={1}>
          <FormulaBox tone="emerald" label="Was untersucht die Spieltheorie?">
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
          </FormulaBox>
        </Reveal>

        <Reveal step={step} at={2}>
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white border border-[#e4e2dc] rounded-lg px-6 py-4 space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#52525b]">
                Vollständige Information (z. B. Schach)
              </div>
              <BulletList
                items={[
                  { id: 'full-1', content: 'Alle Figuren und Züge sind für beide offen sichtbar.' },
                  { id: 'full-2', content: 'Kein Zufall, keine geheimen Informationen.' },
                ]}
              />
            </div>

            <div className="bg-[#fdf6ea] border border-[#ead7b0] rounded-lg px-6 py-4 space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#b45309]">
                Unvollständige Information (z. B. Poker)
              </div>
              <BulletList
                items={[
                  { id: 'inc-1', content: 'Verdeckte Karten — man kennt das Blatt des Gegners nicht.' },
                  { id: 'inc-2', content: 'Aktionen verraten Hinweise; Täuschung (Bluffen) wird möglich.' },
                ]}
              />
            </div>
          </div>
        </Reveal>
      </div>

      <Reveal step={step} at={3}>
        <TransitionCue question="Warum reduzieren wir echtes Poker für die Mathematik auf ein Mini-Modell — und wie sieht es aus?" />
      </Reveal>
    </SlideFrame>
  );
};
