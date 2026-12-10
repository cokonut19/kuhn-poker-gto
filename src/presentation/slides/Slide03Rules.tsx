import React from 'react';
import { Latex } from '../Latex';
import {
  BulletList,
  CardBadge,
  Reveal,
  SlideFrame,
  TransitionCue,
} from '../SlidePrimitives';

const TERMS = [
  { term: 'Ante', meaning: 'Pflicht-Grundeinsatz vor dem Spiel (1 Chip)' },
  { term: 'Check', meaning: 'Abwarten ohne Einsatz (0 Chips)' },
  { term: 'Bet', meaning: 'Ersten Einsatz setzen (+1 Chip)' },
  { term: 'Call', meaning: 'Einsatz des Gegners mitgehen (+1 Chip)' },
  { term: 'Fold', meaning: 'Aufgeben — der bisherige Pot geht an den Gegner' },
];

export const Slide03Rules: React.FC<{ step: number }> = ({ step }) => {
  return (
    <SlideFrame subtitle="Harold W. Kuhn (1950)">
      <div className="grid grid-cols-[1.1fr_1fr] gap-10 items-start">
        {/* Left: Compact Bullet Rules */}
        <div className="space-y-5">
          <Reveal step={step} at={1}>
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0f766e]">
                1. Karten &amp; Startsituation
              </div>
              <BulletList
                items={[
                  {
                    id: 'cards-1',
                    content: (
                      <>
                        Nur <strong>3 Karten</strong>: Bube (<Latex tex="J" />) &lt; Dame (
                        <Latex tex="Q" />) &lt; König (<Latex tex="K" />).
                      </>
                    ),
                  },
                  {
                    id: 'cards-2',
                    content: (
                      <>
                        2 Spieler (S1 und S2) erhalten verdeckt je 1 Karte → genau{' '}
                        <Latex tex="3 \cdot 2 = 6" /> gleichwahrscheinliche Paare (je{' '}
                        <Latex tex="\tfrac{1}{6}" />).
                      </>
                    ),
                  },
                ]}
              />
            </div>
          </Reveal>

          <Reveal step={step} at={2}>
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0f766e]">
                2. Einsätze &amp; Spielziel
              </div>
              <BulletList
                items={[
                  {
                    id: 'bet-1',
                    content: (
                      <>
                        Startpot: Beide zahlen <strong>1 Chip Ante</strong> (Pot = 2 Chips).
                      </>
                    ),
                  },
                  {
                    id: 'bet-2',
                    content: (
                      <>
                        Maximal <strong>ein Einsatz</strong> von <Latex tex="+1" /> Chip pro Runde.
                      </>
                    ),
                  },
                  {
                    id: 'bet-3',
                    content: (
                      <>
                        <strong>Nullsummenspiel:</strong> Gewinn von S1 = Verlust von S2 (
                        <Latex tex="\pm 1" /> oder <Latex tex="\pm 2" /> Chips).
                      </>
                    ),
                  },
                ]}
              />
            </div>
          </Reveal>

          <Reveal step={step} at={1}>
            <div className="flex items-center gap-5 pt-2">
              <CardBadge card="J" label="Bube" size="sm" />
              <span className="text-[#71717a] font-serif">&lt;</span>
              <CardBadge card="Q" label="Dame" size="sm" accent="gold" />
              <span className="text-[#71717a] font-serif">&lt;</span>
              <CardBadge card="K" label="König" size="sm" accent="emerald" />
            </div>
          </Reveal>
        </div>

        {/* Right: Clear Poker Vocabulary Card */}
        <Reveal step={step} at={2}>
          <div className="bg-[#f3f1ec] border border-[#e4e2dc] rounded-lg p-6 space-y-3">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#b45309]">
              Poker-Begriffe auf einen Blick
            </div>
            <div className="divide-y divide-[#e4e2dc]">
              {TERMS.map((item) => (
                <div key={item.term} className="py-2.5 flex items-baseline gap-4 text-[15px]">
                  <span className="font-mono font-semibold text-[#18181b] w-16 shrink-0">
                    {item.term}
                  </span>
                  <span className="text-[#3f3f46]">{item.meaning}</span>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>

      <Reveal step={step} at={3}>
        <TransitionCue question="Wie stellen wir alle möglichen Spielzüge übersichtlich dar?" />
      </Reveal>
    </SlideFrame>
  );
};
