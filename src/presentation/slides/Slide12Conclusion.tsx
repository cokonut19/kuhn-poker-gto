import React from 'react';
import { Latex } from '../Latex';
import { BulletList, FormulaBox, Reveal, SlideFrame } from '../SlidePrimitives';

const CHAIN_ROWS = [
  {
    num: '1',
    principle: 'Erwartungswert',
    tex: 'E = p_1 g_1 + p_2 g_2 + \\dots',
    link: 'Misst Entscheidungen am langfristigen Durchschnitt statt am Einzelglück.',
  },
  {
    num: '2',
    principle: 'Satz von Bayes',
    tex: 'P(K \\mid \\text{Bet}) = \\frac{1}{1+\\alpha}',
    link: 'Aktualisiert Kartenchancen anhand beobachteter Aktionen.',
  },
  {
    num: '3',
    principle: 'Indifferenzprinzip',
    tex: '\\alpha^* = \\frac{1}{3} \\;\\;(\\text{3:1})',
    link: 'Macht den Gegner unschlüssig — Bluffen wird mathematisch nötig.',
  },
  {
    num: '4',
    principle: 'Nash & Minimax',
    tex: '\\max\\min E = -\\frac{1}{18}\\;(\\text{fair: }0)',
    link: 'Garantiert ein stabiles, unausbeutbares Gleichgewicht im Worst Case.',
  },
  {
    num: '5',
    principle: 'Gesetz d. gr. Zahlen',
    tex: '\\varnothing_n \\to \\mu,\\; \\text{Fehler} \\propto \\frac{1}{\\sqrt{n}}',
    link: 'Erklärt, warum Strategie erst über viele Runden die Varianz schlägt.',
  },
  {
    num: '+',
    principle: 'Kelly-Kriterium',
    tex: 'f^* = \\max\\!\\left(0, \\frac{bp - q}{b}\\right)',
    link: 'Schützt vor Bankrott und maximiert Kapitalwachstum (Poker & Börse).',
  },
];

export const Slide12Conclusion: React.FC<{ step: number }> = ({ step }) => {
  return (
    <SlideFrame subtitle="Vom Spieltisch zur allgemeinen Entscheidungstheorie">
      <div className="space-y-4">
        <Reveal step={step} at={1}>
          <table className="booktabs-table text-[14.5px]">
            <thead>
              <tr>
                <th className="w-10">#</th>
                <th className="w-48">Prinzip</th>
                <th className="w-60">Kernformel</th>
                <th>Funktion in der Herleitung</th>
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
          <FormulaBox tone="emerald" label="Fazit">
            <BulletList
              items={[
                {
                  id: 'conc-1',
                  content: (
                    <>
                      Poker ist unter unvollständiger Information{' '}
                      <strong>kein reines Glücks- oder Bauchgefühl-Spiel</strong>.
                    </>
                  ),
                },
                {
                  id: 'conc-2',
                  content: (
                    <>
                      Dieselben Prinzipien — von Bayes bis Kelly — steuern Entscheidungen in{' '}
                      <strong>Wirtschaft, KI und Finanzmärkten</strong>.
                    </>
                  ),
                },
              ]}
            />
          </FormulaBox>
        </Reveal>
      </div>
    </SlideFrame>
  );
};
