import React from 'react';
import { Latex } from '../Latex';
import { Reveal, SlideFrame, TransitionCue } from '../SlidePrimitives';

interface FlowNode {
  num: string;
  title: string;
  tex: string;
  caption: string;
  tone: 'emerald' | 'gold' | 'neutral';
}

const ROW_1: readonly FlowNode[] = [
  {
    num: '1',
    title: 'Erwartungswert',
    tex: 'E = p_1 g_1 + p_2 g_2 + \\dots',
    caption: 'Bewertet Entscheidungen im Schnitt',
    tone: 'emerald',
  },
  {
    num: '2',
    title: 'Satz von Bayes',
    tex: 'P(K \\mid \\text{Bet}) = \\tfrac{1}{1+\\alpha}',
    caption: 'Aktionen liefern neue Information',
    tone: 'emerald',
  },
  {
    num: '3',
    title: 'Indifferenzprinzip',
    tex: '\\alpha^* = \\tfrac{1}{3} \\;\\; (3:1)',
    caption: 'Macht den Gegner unschlüssig',
    tone: 'gold',
  },
];

const ROW_2: readonly FlowNode[] = [
  {
    num: '4',
    title: 'Nash & Minimax',
    tex: '\\max\\min E = -\\tfrac{1}{18}',
    caption: 'Unausbeutbares Gleichgewicht',
    tone: 'gold',
  },
  {
    num: '5',
    title: 'Gesetz d. gr. Zahlen',
    tex: '\\varnothing_n \\to \\mu,\\; \\tfrac{\\sigma}{\\sqrt{n}}',
    caption: 'Strategie schlägt Einzelglück',
    tone: 'emerald',
  },
  {
    num: '6',
    title: 'Kelly-Kriterium',
    tex: 'f^* = \\max\\!\\left(0, \\tfrac{bp-q}{b}\\right)',
    caption: 'Optimaler Kapitalanteil',
    tone: 'emerald',
  },
];

const NODE_STYLE: Record<FlowNode['tone'], string> = {
  emerald: 'bg-[#edf7f5] border-[#b7dfd8] border-t-[#0f766e]',
  gold: 'bg-[#fdf6ea] border-[#ead7b0] border-t-[#b45309]',
  neutral: 'bg-[#f3f1ec] border-[#d6d3cb] border-t-[#3f3f46]',
};

const NUM_STYLE: Record<FlowNode['tone'], string> = {
  emerald: 'text-[#0f766e]',
  gold: 'text-[#b45309]',
  neutral: 'text-[#52525b]',
};

const FlowCard: React.FC<{ node: FlowNode }> = ({ node }) => (
  <div
    className={`rounded-lg border border-t-4 px-4 py-3.5 flex flex-col justify-between h-[132px] ${NODE_STYLE[node.tone]}`}
  >
    <div className="flex items-baseline justify-between gap-2">
      <span className="font-serif text-[17px] font-semibold text-[#18181b]">
        {node.title}
      </span>
      <span className={`font-mono text-[13px] font-bold ${NUM_STYLE[node.tone]}`}>
        #{node.num}
      </span>
    </div>

    <div className="text-[16px] text-[#18181b] my-auto">
      <Latex tex={node.tex} />
    </div>

    <div className="text-[13px] text-[#3f3f46] leading-tight">
      {node.caption}
    </div>
  </div>
);

const RightArrow: React.FC<{ label: string }> = ({ label }) => (
  <div className="flex flex-col items-center justify-center px-1">
    <span className="text-[11px] font-medium text-[#52525b] text-center leading-tight mb-1.5">
      {label}
    </span>
    <svg
      viewBox="0 0 100 18"
      className="w-full h-[18px]"
      aria-hidden="true"
    >
      <line x1="2" y1="9" x2="88" y2="9" stroke="#0f766e" strokeWidth="2.2" />
      <polygon points="86,4 97,9 86,14" fill="#0f766e" />
    </svg>
  </div>
);

export const Slide12DerivationFlow: React.FC<{ step: number }> = ({ step }) => {
  return (
    <SlideFrame subtitle="Wie jedes Prinzip das nächste erzwingt">
      <div className="my-auto space-y-0">
        {/* Row 1: Principles 1 -> 2 -> 3 */}
        <Reveal step={step} at={1}>
          <div className="grid grid-cols-[1fr_112px_1fr_112px_1fr] items-center">
            <FlowCard node={ROW_1[0]} />
            <RightArrow label="Ändert Bet 50/50?" />
            <FlowCard node={ROW_1[1]} />
            <RightArrow label="Welches α?" />
            <FlowCard node={ROW_1[2]} />
          </div>
        </Reveal>

        {/* Orthogonal Connector from Card 3 (right) -> Card 4 (left) */}
        <Reveal step={step} at={2}>
          <div className="relative w-full h-[58px]">
            <svg
              viewBox="0 0 1152 58"
              preserveAspectRatio="none"
              className="w-full h-full block"
              aria-hidden="true"
            >
              <path
                d="M 997 0 L 997 29 L 155 29 L 155 49"
                fill="none"
                stroke="#0f766e"
                strokeWidth="2.2"
              />
              <polygon points="149,47 155,57 161,47" fill="#0f766e" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="bg-[#faf9f6] border border-[#c4e3dc] text-[#0f766e] rounded-full px-3.5 py-0.5 text-[12px] font-medium">
                Beide Spieler optimal?
              </span>
            </div>
          </div>

          {/* Row 2: Principles 4 -> 5 -> 6 */}
          <div className="grid grid-cols-[1fr_112px_1fr_112px_1fr] items-center">
            <FlowCard node={ROW_2[0]} />
            <RightArrow label="Einzelne Verluste?" />
            <FlowCard node={ROW_2[1]} />
            <RightArrow label="Kein Bankrott?" />
            <FlowCard node={ROW_2[2]} />
          </div>
        </Reveal>
      </div>

      <Reveal step={step} at={3}>
        <TransitionCue question="Welche Bedeutung haben diese Prinzipien weit über Kuhn-Poker hinaus?" />
      </Reveal>
    </SlideFrame>
  );
};
