import React from 'react';
import { SlideCanvas } from '../SlidePrimitives';

export const Slide01Title: React.FC<{ step: number }> = () => {
  const chain = [
    'Spieltheorie',
    'Erwartungswert',
    'Satz von Bayes',
    'Indifferenz',
    'Nash & Minimax',
    'Gesetz d. gr. Zahlen',
    'Kelly-Kriterium',
  ];

  return (
    <SlideCanvas className="justify-between px-20 py-14">
      {/* Top Meta Bar */}
      <div className="flex items-center justify-between text-[12px] font-sans font-semibold uppercase tracking-[0.18em] text-[#0f766e]">
        <span>Mathematik-Leistungskurs</span>
        <span className="text-[#71717a] font-medium">Spieltheorie &amp; Stochastik</span>
      </div>

      {/* Center Hero Title */}
      <div className="my-auto max-w-4xl">
        <div className="text-[13px] font-sans font-semibold uppercase tracking-[0.16em] text-[#b45309] mb-4">
          Mathematische Entscheidungsmodelle
        </div>

        <h1 className="font-serif text-[58px] leading-[1.08] font-semibold tracking-tight text-[#18181b]">
          Spieltheorie am Beispiel von Poker
        </h1>
        <p className="mt-5 font-serif text-[26px] leading-snug text-[#3f3f46] font-normal">
          Wie Mathematik optimale Entscheidungen unter Unsicherheit erklärt
        </p>

        <div className="mt-8 w-24 h-[3px] bg-[#0f766e]" />

        <p className="mt-6 text-[17px] leading-relaxed text-[#52525b] max-w-2xl">
          Warum rationales Spielen manchmal genau das Gegenteil von „ehrlich spielen“
          verlangt — und wie sich das exakte Verhältnis aus Wahrheit und Bluff berechnen lässt.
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
    </SlideCanvas>
  );
};
