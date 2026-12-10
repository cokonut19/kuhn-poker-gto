import React from 'react';
import { Latex } from '../Latex';
import { CardBadge, FormulaBox, Reveal, SlideFrame } from '../SlidePrimitives';

export const Slide02Rules: React.FC<{ step: number }> = ({ step }) => {
  return (
    <SlideFrame
      slideNumber={2}
      totalSlides={11}
      section="Motivation & Modell"
      title="Warum Kuhn-Poker? Regeln & Aufbau"
      subtitle="Harold W. Kuhn (1950)"
    >
      <div className="grid grid-cols-[1.15fr_1fr] gap-10 items-start">
        {/* Left: Structured Rules */}
        <div className="space-y-5">
          <p className="text-[18px] leading-relaxed text-[#27272a]">
            Das kleinste analytisch lösbare Pokerspiel — ein{' '}
            <strong className="font-semibold text-[#18181b]">
              Zwei-Personen-Nullsummenspiel mit unvollständiger Information
            </strong>
            .
          </p>

          <Reveal step={step} at={1}>
            <div className="border-l-2 border-[#0f766e] pl-4 space-y-1">
              <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0f766e]">
                1. Karten &amp; Startverteilung
              </div>
              <p className="text-[17px] text-[#27272a] leading-snug">
                Nur 3 Karten (<Latex tex="J < Q < K" />). Jeder Spieler erhält verdeckt eine Karte
                — es gibt exakt <Latex tex="3 \cdot 2 = 6" /> gleichwahrscheinliche Verteilungen (
                <Latex tex="P = \tfrac{1}{6}" />).
              </p>
            </div>
          </Reveal>

          <Reveal step={step} at={2}>
            <div className="border-l-2 border-[#0f766e] pl-4 space-y-1">
              <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0f766e]">
                2. Einsätze &amp; Zugfolge
              </div>
              <p className="text-[17px] text-[#27272a] leading-snug">
                Beide zahlen <Latex tex="1" /> Chip Ante (Startpot{' '}
                <Latex tex="P = 2" />). Höchstens ein Einsatz von{' '}
                <Latex tex="B = +1" /> Chip: <span className="font-mono text-[15px]">Check</span>{' '}
                oder <span className="font-mono text-[15px]">Bet</span>, darauf{' '}
                <span className="font-mono text-[15px]">Call</span> oder{' '}
                <span className="font-mono text-[15px]">Fold</span>.
              </p>
            </div>
          </Reveal>

          <Reveal step={step} at={3}>
            <FormulaBox tone="gold" label="Leitfrage des Vortrags">
              <p className="font-serif text-[19px] leading-snug text-[#18181b]">
                Ist Bluffen reine Psychologie — oder lässt sich eine exakte, unangreifbare
                Bluff-Wahrscheinlichkeit mathematisch beweisen?
              </p>
            </FormulaBox>
          </Reveal>
        </div>

        {/* Right: Minimal Visual Summary */}
        <div className="bg-[#f3f1ec] border border-[#e4e2dc] rounded-lg p-7 space-y-6">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#52525b] mb-3">
              Kartendeck (Rangfolge)
            </div>
            <div className="flex items-center justify-around py-2">
              <CardBadge card="J" label="Bube (0)" size="lg" />
              <span className="text-2xl text-[#71717a] font-serif">&lt;</span>
              <CardBadge card="Q" label="Dame (1)" size="lg" accent="gold" />
              <span className="text-2xl text-[#71717a] font-serif">&lt;</span>
              <CardBadge card="K" label="König (2)" size="lg" accent="emerald" />
            </div>
          </div>

          <div className="border-t border-[#e4e2dc] pt-4 space-y-2.5 text-[15px] text-[#27272a]">
            <div className="flex justify-between">
              <span className="text-[#52525b]">Startpot (Ante je 1)</span>
              <span className="font-mono font-semibold">2 Chips</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#52525b]">Erlaubter Einsatz (Bet)</span>
              <span className="font-mono font-semibold">+1 Chip (½ Pot)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#52525b]">Netto-Gewinn / -Verlust</span>
              <span className="font-mono font-semibold">±1 oder ±2 Chips</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#52525b]">Nullsummen-Eigenschaft</span>
              <span className="font-mono font-semibold">
                <Latex tex="u_1 + u_2 = 0" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </SlideFrame>
  );
};
