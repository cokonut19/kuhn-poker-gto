import React from 'react';
import type { Card } from '../engine/types';
import { CARD_NAME_DE } from '../engine/kuhn';

interface PlayingCardProps {
  card?: Card;
  hidden?: boolean;
  highlight?: 'win' | 'loss' | 'none';
  size?: 'sm' | 'md' | 'lg';
}

const SUIT_META: Record<Card, { symbol: string; colorClass: string }> = {
  K: { symbol: '♠', colorClass: 'text-zinc-900' },
  Q: { symbol: '♥', colorClass: 'text-rose-600' },
  J: { symbol: '♣', colorClass: 'text-zinc-800' },
};

const SIZE_CLASSES: Record<
  'sm' | 'md' | 'lg',
  { box: string; corner: string; center: string }
> = {
  sm: {
    box: 'w-14 h-20 rounded-lg',
    corner: 'text-xs leading-none',
    center: 'text-2xl',
  },
  md: {
    box: 'w-24 h-36 rounded-xl',
    corner: 'text-base leading-none',
    center: 'text-5xl',
  },
  lg: {
    box: 'w-28 h-40 rounded-xl',
    corner: 'text-base leading-none',
    center: 'text-5xl',
  },
};

export const PlayingCard: React.FC<PlayingCardProps> = ({
  card,
  hidden = false,
  highlight = 'none',
  size = 'lg',
}) => {
  const dims = SIZE_CLASSES[size];

  const ringClass =
    highlight === 'win'
      ? 'ring-2 ring-emerald-400'
      : highlight === 'loss'
      ? 'ring-2 ring-rose-400'
      : 'border border-zinc-200';

  if (hidden || !card) {
    return (
      <div
        className={`${dims.box} relative select-none bg-white p-1.5 shadow-sm flex items-center justify-center animate-deal`}
        aria-label="Verdeckte Karte"
      >
        <div className="w-full h-full rounded-[7px] bg-[#103226] border border-[#0c261d]" />
      </div>
    );
  }

  const meta = SUIT_META[card];

  return (
    <div
      className={`${dims.box} ${ringClass} relative overflow-hidden select-none bg-white shadow-sm flex items-center justify-center animate-deal`}
      aria-label={`Karte ${CARD_NAME_DE[card]} (${card})`}
    >
      <div
        className={`absolute top-2.5 left-2.5 flex flex-col items-center font-semibold ${meta.colorClass} ${dims.corner}`}
      >
        <span>{card}</span>
        <span className="mt-0.5 text-[0.85em]">{meta.symbol}</span>
      </div>

      <div className="flex flex-col items-center justify-center">
        <span className={`${dims.center} ${meta.colorClass} leading-none`}>
          {meta.symbol}
        </span>
        {size !== 'sm' && (
          <span className="mt-1.5 text-xs font-medium text-zinc-500">
            {CARD_NAME_DE[card]}
          </span>
        )}
      </div>

      <div
        className={`absolute bottom-2.5 right-2.5 flex flex-col items-center rotate-180 font-semibold ${meta.colorClass} ${dims.corner}`}
      >
        <span>{card}</span>
        <span className="mt-0.5 text-[0.85em]">{meta.symbol}</span>
      </div>
    </div>
  );
};
