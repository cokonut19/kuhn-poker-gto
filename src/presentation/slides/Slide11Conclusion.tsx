import React from 'react';
import { Latex } from '../Latex';
import { FormulaBox, Reveal, SlideFrame } from '../SlidePrimitives';

const CHAIN_ROWS = [
  {
    num: '1',
    principle: 'Erwartungswert',
    tex: '\\operatorname{EV} = \\sum P(E_i)\\cdot x_i',
    link: 'Bewertet alle Spielbaum-Pfade durch ihren langfristigen Durchschnitt (−1/18 pro Hand als S1).',
  },
  {
    num: '2',
    principle: 'Satz von Bayes',
    tex: 'P(K \\mid \\text{Bet}) = \\frac{1}{1+\\alpha}',
    link: 'Aktualisiert Kartenwahrscheinlichkeiten (50/50 → 75/25) anhand gegnerischer Aktionen.',
  },
  {
    num: '3',
    principle: 'Indifferenz & Nash',
    tex: '\\alpha^* = \\frac{1}{3} \\;\\;(\\text{3:1})',
    link: 'Macht die Dame indifferent und garantiert ein unausbeutbares Minimax-Gleichgewicht.',
  },
  {
    num: '4',
    principle: 'Gesetz d. großen Zahlen',
    tex: '\\overline{X}_n \\to \\mu',
    link: 'Zeigt, warum erst über viele Wiederholungen die Strategie über Varianz (Glück) siegt.',
  },
  {
    num: '5',
    principle: "Hold'em-Transfer",
    tex: 'b^* = \\frac{B}{P+2B},\\; \\operatorname{MDF} = \\frac{P}{P+B}',
    link: 'Verallgemeinert Kuhn-Poker (½ Pot) auf jede Einsatzgröße am River.',
  },
  {
    num: '+',
    principle: 'Kelly-Kriterium',
    tex: 'f^* = \\frac{bp - q}{b}',
    link: 'Ergänzt das „Ob“ (EV > 0) um das optimale „Wie viel“ für Poker-Bankroll & Börse.',
  },
];

export const Slide11Conclusion: React.FC<{ step: number }> = ({ step }) => {
  return (
    <SlideFrame
      slideNumber={11}
      totalSlides={11}
      section="Fazit & Zusammenfassung"
      title="Die mathematische Herleitungskette im Überblick"
    >
      <div className="space-y-5">
        <Reveal step={step} at={1}>
          <table className="booktabs-table text-[15px]">
            <thead>
              <tr>
                <th className="w-10">#</th>
                <th className="w-48">Prinzip</th>
                <th className="w-60">Kernformel</th>
                <th>Beitrag in der Herleitung</th>
              </tr>
            </thead>
            <tbody>
              {CHAIN_ROWS.map((row) => (
                <tr key={row.principle}>
                  <td className="font-mono font-semibold text-[#0f766e]">{row.num}</td>
                  <td className="font-semibold text-[#18181b]">{row.principle}</td>
                  <td className="text-[#18181b]">
                    <Latex tex={row.tex} />
                  </td>
                  <td className="text-[#3f3f46] text-[14px]">{row.link}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>

        <Reveal step={step} at={2}>
          <FormulaBox tone="emerald" label="Schlussgedanke">
            <p className="font-serif text-[20px] leading-snug text-[#18181b]">
              Poker ist kein reines Glücks- oder Psychologiespiel: Unter unvollständiger
              Information erzwingt die Mathematik selbst das Bluffen — im exakt berechenbaren
              Gleichgewicht.
            </p>
          </FormulaBox>
        </Reveal>
      </div>
    </SlideFrame>
  );
};
