import React from 'react';
import { Latex } from '../Latex';
import {
  BulletList,
  Reveal,
  SlideFrame,
  TransitionCue,
} from '../SlidePrimitives';

interface StrategyLine {
  card: string;
  symbol: string;
  symbolColor: string;
  summary: React.ReactNode;
}

const P1_LINES: readonly StrategyLine[] = [
  {
    card: 'Bube (J)',
    symbol: '♣',
    symbolColor: 'text-[#18181b]',
    summary: (
      <>
        In <strong>33,3 %</strong> (<Latex tex="\tfrac{1}{3}" />) bluffen (<em>Bet</em>), sonst{' '}
        <em>Check</em>. Gegen Einsatz des Gegners immer <em>Fold</em>.
      </>
    ),
  },
  {
    card: 'Dame (Q)',
    symbol: '♥',
    symbolColor: 'text-[#dc2626]',
    summary: (
      <>
        Immer zuerst abwarten (<em>Check</em>). Setzt Spieler 2 danach, in <strong>66,7 %</strong> (
        <Latex tex="\tfrac{2}{3}" />) mitgehen (<em>Call</em>).
      </>
    ),
  },
  {
    card: 'König (K)',
    symbol: '♠',
    symbolColor: 'text-[#18181b]',
    summary: (
      <>
        In <strong>100 %</strong> der Fälle direkt setzen (<em>Bet</em>) — maximaler Value-Einsatz
        mit der stärksten Karte.
      </>
    ),
  },
];

const P2_LINES: readonly StrategyLine[] = [
  {
    card: 'Bube (J)',
    symbol: '♣',
    symbolColor: 'text-[#18181b]',
    summary: (
      <>
        Nach <em>Check</em> in <strong>33,3 %</strong> (<Latex tex="\tfrac{1}{3}" />) bluffen (
        <em>Bet</em>). Nach <em>Bet</em> von S1 immer aufgeben (<em>Fold</em>).
      </>
    ),
  },
  {
    card: 'Dame (Q)',
    symbol: '♥',
    symbolColor: 'text-[#dc2626]',
    summary: (
      <>
        Nach <em>Check</em> ebenfalls <em>Check</em>. Nach <em>Bet</em> von S1 in{' '}
        <strong>33,3 %</strong> (<Latex tex="\tfrac{1}{3}" />) mitgehen (<em>Call</em>).
      </>
    ),
  },
  {
    card: 'König (K)',
    symbol: '♠',
    symbolColor: 'text-[#18181b]',
    summary: (
      <>
        Nach <em>Check</em> immer setzen (<strong>100 %</strong> <em>Bet</em>), nach <em>Bet</em>{' '}
        immer mitgehen (<strong>100 %</strong> <em>Call</em>).
      </>
    ),
  },
];

export const Slide08Nash: React.FC<{ step: number }> = ({ step }) => {
  return (
    <SlideFrame subtitle="John F. Nash (1950)">
      <div className="flex-1 min-h-0 flex flex-col justify-evenly">
        {/* Step 1: General & Thorough Explanation */}
        <Reveal step={step} at={1}>
          <div className="space-y-2.5">
            <h2 className="font-serif text-[20px] font-semibold text-[#18181b]">
              Was ist ein Nash-Gleichgewicht? (Allgemeine Spieltheorie)
            </h2>
            <BulletList
              items={[
                {
                  id: 'nash-1',
                  content: (
                    <>
                      <strong>Gegenseitig beste Antwort:</strong> Eine Kombination aus Strategien,
                      bei der jeder Spieler bereits die beste Wahl angesichts der Strategie aller
                      anderen trifft (z. B. beim Poker, bei Preiskämpfen oder Auktionen).
                    </>
                  ),
                },
                {
                  id: 'nash-2',
                  content: (
                    <>
                      <strong>Stabiler Zustand:</strong> <strong>Kein Spieler</strong> kann sich
                      durch einseitiges Ändern seiner Strategie verbessern — wer allein abweicht,
                      verliert im Schnitt oder gewinnt nichts dazu.
                    </>
                  ),
                },
                {
                  id: 'nash-3',
                  content: (
                    <>
                      <strong>Reine vs. gemischte Strategie (Nash, 1950):</strong> Reicht eine{' '}
                      <strong>reine Strategie</strong> (feste Aktion ohne Zufall, z. B. immer{' '}
                      <em>Bet</em>) nicht aus, existiert immer eine{' '}
                      <strong>gemischte Strategie</strong> (bewusster Zufall mit festen
                      Wahrscheinlichkeiten).
                    </>
                  ),
                },
              ]}
            />
          </div>
        </Reveal>

        {/* Step 2: Plain-Language Strategy Overviews */}
        <Reveal step={step} at={2}>
          <div className="border-t border-[#e4e2dc] pt-5 grid grid-cols-2 gap-10">
            <div className="space-y-2.5">
              <h3 className="font-serif text-[18px] font-semibold text-[#0f766e]">
                Spieler 1 (eröffnet die Runde)
              </h3>
              <div className="divide-y divide-[#e4e2dc]">
                {P1_LINES.map((row) => (
                  <div key={row.card} className="py-2.5 flex items-baseline gap-3 text-[15px]">
                    <span className="font-serif font-semibold text-[#18181b] w-24 shrink-0">
                      <span className={`mr-1.5 ${row.symbolColor}`}>{row.symbol}</span>
                      {row.card}
                    </span>
                    <span className="text-[#27272a] leading-snug">{row.summary}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-l border-[#e4e2dc] pl-10 space-y-2.5">
              <h3 className="font-serif text-[18px] font-semibold text-[#b45309]">
                Spieler 2 (reagiert auf Spieler 1)
              </h3>
              <div className="divide-y divide-[#e4e2dc]">
                {P2_LINES.map((row) => (
                  <div key={row.card} className="py-2.5 flex items-baseline gap-3 text-[15px]">
                    <span className="font-serif font-semibold text-[#18181b] w-24 shrink-0">
                      <span className={`mr-1.5 ${row.symbolColor}`}>{row.symbol}</span>
                      {row.card}
                    </span>
                    <span className="text-[#27272a] leading-snug">{row.summary}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      {/* Step 3: Transition */}
      <Reveal step={step} at={3} collapse>
        <TransitionCue question="Und was passiert, wenn ein perfekter Gegner unsere Strategie kennt und gezielt ausnutzen will?" />
      </Reveal>
    </SlideFrame>
  );
};
