import React from 'react';
import type { Card } from '../engine/types';
import { CARD_NAME_DE } from '../engine/kuhn';

interface PlayingCardProps {
  card?: Card;
  hidden?: boolean;
  highlight?: 'win' | 'loss' | 'none';
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

const SUIT_META: Record<Card, { symbol: string; colorClass: string; badgeBg: string }> = {
  K: {
    symbol: '♠',
    colorClass: 'text-slate-900',
    badgeBg: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  Q: {
    symbol: '♥',
    colorClass: 'text-rose-600',
    badgeBg: 'bg-rose-50 text-rose-800 border-rose-200',
  },
  J: {
    symbol: '♣',
    colorClass: 'text-slate-800',
    badgeBg: 'bg-slate-100 text-slate-700 border-slate-200',
  },
};

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', { box: string; corner: string; center: string; rank: string }> = {
  sm: {
    box: 'w-14 h-20 rounded-lg p-1.5',
    corner: 'text-xs leading-none',
    center: 'text-2xl',
    rank: 'text-[10px]',
  },
  md: {
    box: 'w-24 h-36 sm:w-28 sm:h-40 rounded-2xl p-2.5',
    corner: 'text-base sm:text-lg leading-none',
    center: 'text-5xl sm:text-6xl',
    rank: 'text-xs',
  },
  lg: {
    box: 'w-28 h-40 sm:w-32 sm:h-48 rounded-2xl p-3',
    corner: 'text-lg sm:text-xl leading-none',
    center: 'text-6xl sm:text-7xl',
    rank: 'text-xs',
  },
};

export const PlayingCard: React.FC<PlayingCardProps> = ({
  card,
  hidden = false,
  highlight = 'none',
  size = 'md',
  label,
}) => {
  const dims = SIZE_CLASSES[size];

  const ringClass =
    highlight === 'win'
      ? 'ring-2 ring-emerald-400 shadow-[0_0_28px_rgba(52,211,153,0.45)]'
      : highlight === 'loss'
      ? 'ring-2 ring-rose-400/80 shadow-[0_0_24px_rgba(251,113,133,0.3)]'
      : 'ring-1 ring-white/20';

  if (hidden || !card) {
    return (
      <div className="flex flex-col items-center gap-2">
        <div
          className={`${dims.box} card-back-pattern relative select-none border-2 border-amber-400/50 shadow-card transition-all duration-300 flex items-center justify-center overflow-hidden animate-deal`}
          aria-label="Verdeckte Karte"
        >
          <div className="inset-1.5 absolute rounded-xl border border-amber-300/30 pointer-events-none" />
          <div className="w-10 h-10 rounded-full bg-emerald-950/90 border border-amber-400/50 flex items-center justify-center shadow-inner">
            <span className="font-serif text-amber-300 text-lg font-bold">K</span>
          </div>
        </div>
        {label && (
          <span className="text-xs font-medium tracking-wide text-slate-400">
            {label}
          </span>
        )}
      </div>
    );
  }

  const meta = SUIT_META[card];

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={`${dims.box} ${ringClass} relative overflow-hidden select-none bg-gradient-to-br from-white via-stone-50 to-stone-200 shadow-card transition-all duration-300 flex items-center justify-center animate-deal`}
        aria-label={`Karte ${CARD_NAME_DE[card]} (${card})`}
      >
        {/* Top-left corner */}
        <div
          className={`absolute top-2 left-2.5 flex flex-col items-center font-bold ${meta.colorClass} ${dims.corner}`}
        >
          <span>{card}</span>
          <span className="mt-0.5">{meta.symbol}</span>
        </div>

        {/* Center suit emblem */}
        <div className="flex flex-col items-center justify-center">
          <span className={`${dims.center} ${meta.colorClass} leading-none drop-shadow-sm`}>
            {meta.symbol}
          </span>
          {size !== 'sm' && (
            <span
              className={`mt-1 px-2 py-0.5 rounded-full border text-[10px] font-semibold uppercase tracking-wider ${meta.badgeBg}`}
            >
              {CARD_NAME_DE[card]}
            </span>
          )}
        </div>

        {/* Bottom-right corner */}
        <div
          className={`absolute bottom-2 right-2.5 flex flex-col items-center rotate-180 font-bold ${meta.colorClass} ${dims.corner}`}
        >
          <span>{card}</span>
          <span className="mt-0.5">{meta.symbol}</span>
        </div>
      </div>

      {label && (
        <span className="text-xs font-medium tracking-wide text-slate-300">
          {label}
        </span>
      )}
    </div>
  );
};
