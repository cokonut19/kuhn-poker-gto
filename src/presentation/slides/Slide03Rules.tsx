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
      <div className="flex-1 min-h-0 flex flex-col justify-evenly">
        {/* Top-Center: Large Prominent Card Hierarchy J < Q < K */}
        <Reveal step={step} at={1}>
          <div className="flex items-center justify-center gap-12 py-2">
            <CardBadge card="J" label="Bube (niedrigste)" size="xl" />
            <span className="text-[#52525b] font-serif text-[38px] font-semibold pb-6">&lt;</span>
            <CardBadge card="Q" label="Dame (mittlere)" size="xl" />
            <span className="text-[#52525b] font-serif text-[38px] font-semibold pb-6">&lt;</span>
            <CardBadge card="K" label="König (höchste)" size="xl" />
          </div>
        </Reveal>

        {/* Bottom: Balanced 2-Column Rules & Vocabulary */}
        <div
          className={`border-t pt-6 grid grid-cols-[1.15fr_1fr] gap-10 items-start transition-colors duration-300 ${
            step >= 1 ? 'border-[#e4e2dc]' : 'border-transparent'
          }`}
        >
          {/* Left: Compact Bullet Rules */}
          <div className="space-y-5">
            <Reveal step={step} at={1}>
              <div className="space-y-2.5">
                <h2 className="font-serif text-[19px] font-semibold text-[#18181b]">
                  1. Karten &amp; Startsituation
                </h2>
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
              <div className="space-y-2.5">
                <h2 className="font-serif text-[19px] font-semibold text-[#18181b]">
                  2. Einsätze &amp; Spielziel
                </h2>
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
          </div>

          {/* Right: Clear Poker Vocabulary List (no box) */}
          <Reveal step={step} at={2}>
            <div className="border-l border-[#e4e2dc] pl-10 space-y-3">
              <h2 className="font-serif text-[19px] font-semibold text-[#18181b]">
                Poker-Begriffe auf einen Blick
              </h2>
              <div className="divide-y divide-[#e4e2dc]">
                {TERMS.map((item) => (
                  <div key={item.term} className="py-2.5 flex items-baseline gap-4 text-[16px]">
                    <span className="font-mono font-semibold text-[#0f766e] w-16 shrink-0">
                      {item.term}
                    </span>
                    <span className="text-[#27272a]">{item.meaning}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>

      <Reveal step={step} at={3} collapse>
        <TransitionCue question="Wie stellen wir alle möglichen Spielzüge übersichtlich dar?" />
      </Reveal>
    </SlideFrame>
  );
};
