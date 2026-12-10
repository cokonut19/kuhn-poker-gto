import React, { createContext, useContext, useLayoutEffect, useRef, useState } from 'react';

export type Tone = 'emerald' | 'gold' | 'neutral';

export interface SlideMeta {
  slideNumber: number;
  totalSlides: number;
  section: string;
  title: string;
  step?: number;
  hasSteps?: boolean;
}

const SlideMetaContext = createContext<SlideMeta>({
  slideNumber: 1,
  totalSlides: 1,
  section: '',
  title: '',
  step: 0,
  hasSteps: false,
});

export const SlideMetaProvider: React.FC<{
  value: SlideMeta;
  children: React.ReactNode;
}> = ({ value, children }) => (
  <SlideMetaContext.Provider value={value}>
    {children}
  </SlideMetaContext.Provider>
);

interface SlideCanvasProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Shared 1152x864 (4:3 iPad-optimized) warm Beamer slide surface used by both cover and content slides.
 */
export const SlideCanvas: React.FC<SlideCanvasProps> = ({
  children,
  className = '',
}) => (
  <div
    className={`slide-canvas w-[1152px] h-[864px] bg-[#faf9f6] text-[#18181b] flex flex-col relative select-none overflow-hidden ${className}`}
  >
    {children}
  </div>
);

interface SlideFrameProps {
  subtitle?: string;
  children: React.ReactNode;
}

/**
 * Standard 1152x864 (4:3) LaTeX-Beamer / Keynote slide layout reading slide metadata from context.
 * When a slide has steps, the title starts centered at step 0 and glides to top-left at step >= 1.
 */
export const SlideFrame: React.FC<SlideFrameProps> = ({
  children,
}) => {
  const { slideNumber, totalSlides, title, step = 0, hasSteps = false } =
    useContext(SlideMetaContext);
  const isIntroTitle = hasSteps && step === 0;

  const headerRowRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [introOffset, setIntroOffset] = useState<{ dx: number; dy: number }>({
    dx: 0,
    dy: 330,
  });

  useLayoutEffect(() => {
    const row = headerRowRef.current;
    const h1 = titleRef.current;
    if (!row || !h1) return;

    const scale = 1.24;
    const availW = row.clientWidth;
    const scaledW = h1.offsetWidth * scale;
    const dx = Math.max(0, (availW - scaledW) / 2);
    const dy = 330;
    setIntroOffset({ dx, dy });
  }, [title, slideNumber]);

  return (
    <SlideCanvas className="px-12 pt-10 pb-7">
      {/* Header (no gray subtitle in top-right) */}
      <header
        className={`shrink-0 border-b pb-4 transition-colors duration-300 ${
          isIntroTitle ? 'border-transparent' : 'border-[#e4e2dc]'
        }`}
      >
        <div ref={headerRowRef} className="flex items-baseline justify-between gap-6">
          <h1
            key={slideNumber}
            ref={titleRef}
            className="inline-block font-serif text-[34px] leading-[1.14] font-semibold tracking-tight text-[#18181b] origin-left transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
            style={{
              transform: isIntroTitle
                ? `translate(${introOffset.dx.toFixed(1)}px, ${introOffset.dy}px) scale(1.24)`
                : 'translate(0px, 0px) scale(1)',
            }}
          >
            {title}
          </h1>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 min-h-0 flex flex-col justify-between py-3">
        {children}
      </div>

      {/* Footer */}
      <footer className="shrink-0 h-7 flex items-center justify-between text-[12px] text-[#71717a] border-t border-[#e8e6e0] pt-2.5 font-sans">
        <span>Spieltheorie am Beispiel von Poker · Mathematik-LK</span>
        <span className="font-mono tabular-nums text-[#52525b]">
          {slideNumber} / {totalSlides}
        </span>
      </footer>
    </SlideCanvas>
  );
};

interface RevealProps {
  step: number;
  at: number;
  collapse?: boolean;
  collapseMargin?: boolean;
  children: React.ReactNode;
  className?: string;
}

/**
 * Fragment reveal. Preserves space by default; when `collapse` is set,
 * takes 0 height until revealed and smoothly expands (pushing content up).
 */
export const Reveal: React.FC<RevealProps> = ({
  step,
  at,
  collapse = false,
  collapseMargin = true,
  children,
  className = '',
}) => {
  const visible = step >= at;

  if (collapse) {
    const marginCls = visible && collapseMargin ? 'mt-3' : 'mt-0';
    return (
      <div
        className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-out shrink-0 ${
          visible
            ? `grid-rows-[1fr] opacity-100 ${marginCls}`
            : 'grid-rows-[0fr] opacity-0 mt-0 pointer-events-none'
        } ${className}`}
      >
        <div className="overflow-hidden min-h-0">{children}</div>
      </div>
    );
  }

  return (
    <div
      className={`reveal-fragment ${
        visible ? 'reveal-visible' : 'reveal-hidden'
      } ${className}`}
    >
      {children}
    </div>
  );
};

export interface BulletItem {
  id: string;
  content: React.ReactNode;
  at?: number;
}

interface BulletListProps {
  items: readonly BulletItem[];
  size?: 'md' | 'sm';
  revealStep?: number;
  className?: string;
}

/**
 * Crisp Beamer-style bullet list with subtle emerald markers.
 */
export const BulletList: React.FC<BulletListProps> = ({
  items,
  size = 'md',
  revealStep,
  className = '',
}) => {
  const isCollapsible = revealStep !== undefined;
  const sizeCls =
    size === 'sm'
      ? isCollapsible
        ? 'text-[14px]'
        : 'space-y-1.5 text-[14px]'
      : isCollapsible
      ? 'text-[17px]'
      : 'space-y-2.5 text-[17px]';

  return (
    <ul className={`leading-snug text-[#27272a] ${sizeCls} ${className}`}>
      {items.map((item, idx) => {
        const row = (
          <span className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-[0.52em] w-1.5 h-1.5 rounded-full bg-[#0f766e] shrink-0"
            />
            <span>{item.content}</span>
          </span>
        );

        if (isCollapsible && item.at !== undefined) {
          return (
            <li key={item.id} className="list-none">
              <Reveal step={revealStep} at={item.at} collapse collapseMargin={false}>
                <div className={idx > 0 ? 'pt-2' : undefined}>{row}</div>
              </Reveal>
            </li>
          );
        }

        return (
          <li key={item.id} className={isCollapsible && idx > 0 ? 'pt-2' : undefined}>
            {row}
          </li>
        );
      })}
    </ul>
  );
};

/**
 * Prominent bottom bridge question leading verbally into the next slide.
 */
export const TransitionCue: React.FC<{ question: string }> = ({ question }) => (
  <div className="border-t-2 border-[#0f766e]/25 pt-3.5 pb-0.5 flex items-start gap-3 text-[19px] leading-snug text-[#0f766e] font-semibold">
    <span aria-hidden="true" className="font-mono font-bold text-[21px] leading-snug shrink-0">
      →
    </span>
    <span>{question}</span>
  </div>
);

interface FormulaBoxProps {
  label?: React.ReactNode;
  tone?: Tone;
  children: React.ReactNode;
  className?: string;
}

const TONE_STYLES: Record<Tone, string> = {
  emerald: 'bg-[#edf7f5] border-[#c4e3dc] border-l-[#0f766e]',
  gold: 'bg-[#fdf6ea] border-[#ead7b0] border-l-[#b45309]',
  neutral: 'bg-[#f3f1ec] border-[#e4e2dc] border-l-[#3f3f46]',
};

const LABEL_STYLES: Record<Tone, string> = {
  emerald: 'text-[#0f766e]',
  gold: 'text-[#b45309]',
  neutral: 'text-[#52525b]',
};

/**
 * Beamer-inspired theorem / equation callout box.
 */
export const FormulaBox: React.FC<FormulaBoxProps> = ({
  label,
  tone = 'emerald',
  children,
  className = '',
}) => (
  <div
    className={`border border-l-4 rounded-r-md px-6 py-3.5 ${TONE_STYLES[tone]} ${className}`}
  >
    {label && (
      <div
        className={`text-[11px] font-sans font-semibold uppercase tracking-[0.14em] mb-1.5 ${LABEL_STYLES[tone]}`}
      >
        {label}
      </div>
    )}
    <div className="text-[#18181b]">{children}</div>
  </div>
);

interface CardBadgeProps {
  card?: 'J' | 'Q' | 'K';
  hidden?: boolean;
  label?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const POKER_CARD_SUIT: Record<'J' | 'Q' | 'K', { symbol: string; colorCls: string }> = {
  J: { symbol: '♣', colorCls: 'text-[#18181b]' },
  Q: { symbol: '♥', colorCls: 'text-[#dc2626]' },
  K: { symbol: '♠', colorCls: 'text-[#18181b]' },
};

const CARD_DIMS: Record<
  'sm' | 'md' | 'lg' | 'xl',
  { box: string; topLeft: string; bottomRight: string; center: string; inset: string }
> = {
  sm: {
    box: 'w-12 h-[68px] rounded-md',
    topLeft: 'top-1 left-1.5 text-[10px]',
    bottomRight: 'bottom-1 right-1.5 text-[10px]',
    center: 'text-[22px]',
    inset: 'inset-2',
  },
  md: {
    box: 'w-[68px] h-24 rounded-lg',
    topLeft: 'top-1.5 left-2 text-[12px]',
    bottomRight: 'bottom-1.5 right-2 text-[12px]',
    center: 'text-[30px]',
    inset: 'inset-2.5',
  },
  lg: {
    box: 'w-[84px] h-[120px] rounded-lg',
    topLeft: 'top-2 left-2 text-[14px]',
    bottomRight: 'bottom-2 right-2 text-[14px]',
    center: 'text-[38px]',
    inset: 'inset-3',
  },
  xl: {
    box: 'w-[104px] h-[148px] rounded-xl',
    topLeft: 'top-2 left-2.5 text-[17px]',
    bottomRight: 'bottom-2 right-2.5 text-[17px]',
    center: 'text-[52px]',
    inset: 'inset-3.5',
  },
};

/**
 * Authentic poker playing card (J♣, Q♥, K♠, or face-down) with corner indices and center suit symbol.
 */
export const CardBadge: React.FC<CardBadgeProps> = ({
  card,
  hidden = false,
  label,
  size = 'md',
}) => {
  const dims = CARD_DIMS[size];
  const labelEl = label ? (
    <span
      className={`font-sans text-[#52525b] font-medium ${
        size === 'xl' ? 'text-[14px]' : 'text-[12px]'
      }`}
    >
      {label}
    </span>
  ) : null;

  if (hidden || !card) {
    return (
      <div className="inline-flex flex-col items-center gap-2 shrink-0">
        <div
          className={`bg-white border border-[#d4d1c8] p-1.5 shadow-sm flex items-center justify-center ${dims.box}`}
          aria-label="Verdeckte Pokerkarte"
        >
          <div className="w-full h-full rounded-[5px] bg-[#103226] border border-[#0c261d] flex items-center justify-center">
            <span className="text-[28px] font-serif font-bold text-[#faf9f6]/90 select-none">
              ?
            </span>
          </div>
        </div>
        {labelEl}
      </div>
    );
  }

  const suit = POKER_CARD_SUIT[card];

  return (
    <div className="inline-flex flex-col items-center gap-2 shrink-0">
      <div
        className={`relative bg-white border border-[#d4d1c8] shadow-sm flex items-center justify-center overflow-hidden ${dims.box}`}
        aria-label={`Pokerkarte ${card} ${suit.symbol}`}
      >
        {(size === 'lg' || size === 'xl') && (
          <div
            aria-hidden="true"
            className={`absolute ${dims.inset} border border-[#efede7] rounded pointer-events-none`}
          />
        )}

        <div
          className={`absolute ${dims.topLeft} flex flex-col items-center leading-none font-serif font-bold ${suit.colorCls}`}
        >
          <span>{card}</span>
          <span className="mt-0.5 text-[0.82em]">{suit.symbol}</span>
        </div>

        <span className={`${dims.center} ${suit.colorCls} leading-none select-none`}>
          {suit.symbol}
        </span>

        <div
          className={`absolute ${dims.bottomRight} flex flex-col items-center leading-none font-serif font-bold rotate-180 ${suit.colorCls}`}
        >
          <span>{card}</span>
          <span className="mt-0.5 text-[0.82em]">{suit.symbol}</span>
        </div>
      </div>

      {labelEl}
    </div>
  );
};
