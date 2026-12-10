import React from 'react';
import { CardBadge } from '../SlidePrimitives';

export const Slide01Title: React.FC<{ step: number }> = () => {
  const chain = [
    '1. Erwartungswert',
    '2. Satz von Bayes',
    '3. Nash & Indifferenz',
    '4. Gesetz d. großen Zahlen',
    "5. Hold'em-Transfer",
    'Ausblick: Kelly',
  ];

  return (
    <div className="w-[1280px] h-[720px] bg-[#faf9f6] text-[#18181b] flex flex-col justify-between px-20 py-14 relative select-none overflow-hidden">
      {/* Top Meta Bar */}
      <div className="flex items-center justify-between text-[12px] font-sans font-semibold uppercase tracking-[0.18em] text-[#0f766e]">
        <span>Mathematik-Leistungskurs</span>
        <span className="text-[#71717a] font-medium">Spieltheorie &amp; Stochastik</span>
      </div>

      {/* Center Hero Title */}
      <div className="my-auto max-w-4xl">
        <div className="flex items-center gap-3 mb-7">
          <CardBadge card="J" size="sm" />
          <CardBadge card="Q" size="sm" accent="gold" />
          <CardBadge card="K" size="sm" accent="emerald" />
          <span className="ml-2 text-sm text-[#71717a] font-sans">
            Harold W. Kuhn (1950) · 3 Karten · 2 Spieler
          </span>
        </div>

        <h1 className="font-serif text-[64px] leading-[1.06] font-semibold tracking-tight text-[#18181b]">
          Kuhn-Poker
        </h1>
        <p className="mt-4 font-serif text-[28px] leading-snug text-[#3f3f46] font-normal">
          Spieltheorie, bedingte Wahrscheinlichkeit &amp; die Mathematik des Bluffens
        </p>

        <div className="mt-8 w-24 h-[3px] bg-[#0f766e]" />

        <p className="mt-6 text-[17px] leading-relaxed text-[#52525b] max-w-2xl">
          Wie sich am kleinsten nicht-trivialen Kartenspiel eine durchgängige mathematische
          Kette von der einzelnen Entscheidung bis zum Kapital-Management herleiten lässt.
        </p>
      </div>

      {/* Bottom Roadmap Strip */}
      <div className="border-t border-[#e4e2dc] pt-4 flex items-center justify-between gap-2 text-[13px] font-sans text-[#52525b]">
        {chain.map((item) => (
          <span key={item} className="font-medium tracking-tight">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
};
