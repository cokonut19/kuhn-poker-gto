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
  emerald: 'bg-white border-[#d6d3cb] border-t-[#0f766e]',
  gold: 'bg-white border-[#d6d3cb] border-t-[#b45309]',
  neutral: 'bg-white border-[#d6d3cb] border-t-[#3f3f46]',
};

const NUM_STYLE: Record<FlowNode['tone'], string> = {
  emerald: 'text-[#0f766e]',
  gold: 'text-[#b45309]',
  neutral: 'text-[#52525b]',
};

const FlowCard: React.FC<{ node: FlowNode }> = ({ node }) => (
  <div
    className={`rounded-md border border-t-[3px] px-4 py-4 flex flex-col justify-between h-[158px] ${NODE_STYLE[node.tone]}`}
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
      <div className="flex-1 min-h-0 flex flex-col justify-center">
        {/* Row 1: Principles 1 -> 2 -> 3 (revealed one box per click) */}
        <div className="grid grid-cols-[1fr_96px_1fr_96px_1fr] items-center">
          <Reveal step={step} at={1}>
            <FlowCard node={ROW_1[0]} />
          </Reveal>
          <Reveal step={step} at={2}>
            <RightArrow label="Ändert Bet 50/50?" />
          </Reveal>
          <Reveal step={step} at={2}>
            <FlowCard node={ROW_1[1]} />
          </Reveal>
          <Reveal step={step} at={3}>
            <RightArrow label="Welches α?" />
          </Reveal>
          <Reveal step={step} at={3}>
            <FlowCard node={ROW_1[2]} />
          </Reveal>
        </div>

        {/* Orthogonal Connector from Card 3 (right) -> Card 4 (left) */}
        <Reveal step={step} at={4}>
          <div className="relative w-full h-[76px]">
            <svg
              viewBox="0 0 1056 76"
              preserveAspectRatio="none"
              className="w-full h-full block"
              aria-hidden="true"
            >
              <path
                d="M 912 0 L 912 38 L 144 38 L 144 66"
                fill="none"
                stroke="#0f766e"
                strokeWidth="2.2"
              />
              <polygon points="138,64 144,74 150,64" fill="#0f766e" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="bg-[#faf9f6] border border-[#c4e3dc] text-[#0f766e] rounded-full px-3.5 py-0.5 text-[12px] font-medium">
                Beide Spieler optimal?
              </span>
            </div>
          </div>
        </Reveal>

        {/* Row 2: Principles 4 -> 5 -> 6 (revealed one box per click) */}
        <div className="grid grid-cols-[1fr_96px_1fr_96px_1fr] items-center">
          <Reveal step={step} at={4}>
            <FlowCard node={ROW_2[0]} />
          </Reveal>
          <Reveal step={step} at={5}>
            <RightArrow label="Einzelne Verluste?" />
          </Reveal>
          <Reveal step={step} at={5}>
            <FlowCard node={ROW_2[1]} />
          </Reveal>
          <Reveal step={step} at={6}>
            <RightArrow label="Kein Bankrott?" />
          </Reveal>
          <Reveal step={step} at={6}>
            <FlowCard node={ROW_2[2]} />
          </Reveal>
        </div>
      </div>

      <Reveal step={step} at={7} collapse>
        <TransitionCue question="Welche Bedeutung haben diese Prinzipien weit über Kuhn-Poker hinaus?" />
      </Reveal>
    </SlideFrame>
  );
};
