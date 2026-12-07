import React from 'react';
import type { Card } from '../engine/types';
import { CARD_NAME_DE } from '../engine/kuhn';

interface PlayingCardProps {
  card?: Card;
  hidden?: boolean;
  highlight?: 'win' | 'loss' | 'none';
  size?: 'sm' | 'md';
}

const SUIT_META: Record<Card, { symbol: string; colorClass: string }> = {
  K: { symbol: '♠', colorClass: 'text-neutral-900' },
  Q: { symbol: '♥', colorClass: 'text-rose-600' },
  J: { symbol: '♣', colorClass: 'text-neutral-800' },
};

const SIZE_CLASSES: Record<'sm' | 'md', { box: string; corner: string; center: string }> = {
  sm: {
    box: 'w-14 h-20 rounded-lg',
    corner: 'text-xs leading-none',
    center: 'text-2xl',
  },
  md: {
    box: 'w-24 h-36 sm:w-28 sm:h-40 rounded-xl',
    corner: 'text-base leading-none',
    center: 'text-5xl',
  },
};

export const PlayingCard: React.FC<PlayingCardProps> = ({
  card,
  hidden = false,
  highlight = 'none',
  size = 'md',
}) => {
  const dims = SIZE_CLASSES[size];

  const ringClass =
    highlight === 'win'
      ? 'ring-2 ring-emerald-400'
      : highlight === 'loss'
      ? 'ring-2 ring-rose-400'
      : 'border border-neutral-200';

  if (hidden || !card) {
    return (
      <div
        className={`${dims.box} relative select-none bg-white border border-neutral-200 p-1.5 shadow-sm flex items-center justify-center animate-deal`}
        aria-label="Verdeckte Karte"
      >
        <div className="w-full h-full rounded-[7px] bg-[#13382b] border border-[#0f2c21]" />
      </div>
    );
  }

  const meta = SUIT_META[card];

  return (
    <div
      className={`${dims.box} ${ringClass} relative overflow-hidden select-none bg-white shadow-sm flex items-center justify-center animate-deal`}
      aria-label={`Karte ${CARD_NAME_DE[card]} (${card})`}
    >
      {/* Top-left corner */}
      <div
        className={`absolute top-2 left-2.5 flex flex-col items-center font-semibold ${meta.colorClass} ${dims.corner}`}
      >
        <span>{card}</span>
        <span className="mt-0.5 text-[0.85em]">{meta.symbol}</span>
      </div>

      {/* Center suit & label */}
      <div className="flex flex-col items-center justify-center">
        <span className={`${dims.center} ${meta.colorClass} leading-none`}>
          {meta.symbol}
        </span>
        {size !== 'sm' && (
          <span className="mt-1.5 text-[11px] font-medium text-neutral-500">
            {CARD_NAME_DE[card]}
          </span>
        )}
      </div>

      {/* Bottom-right corner */}
      <div
        className={`absolute bottom-2 right-2.5 flex flex-col items-center rotate-180 font-semibold ${meta.colorClass} ${dims.corner}`}
      >
        <span>{card}</span>
        <span className="mt-0.5 text-[0.85em]">{meta.symbol}</span>
      </div>
    </div>
  );
};
