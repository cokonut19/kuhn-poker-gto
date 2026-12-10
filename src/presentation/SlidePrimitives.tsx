import React, { createContext, useContext } from 'react';

export type Tone = 'emerald' | 'gold' | 'neutral';

export interface SlideMeta {
  slideNumber: number;
  totalSlides: number;
  section: string;
  title: string;
}

const SlideMetaContext = createContext<SlideMeta>({
  slideNumber: 1,
  totalSlides: 1,
  section: '',
  title: '',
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
 * Shared 1280x720 warm Beamer slide surface used by both cover and content slides.
 */
export const SlideCanvas: React.FC<SlideCanvasProps> = ({
  children,
  className = '',
}) => (
  <div
    className={`slide-canvas w-[1280px] h-[720px] bg-[#faf9f6] text-[#18181b] flex flex-col relative select-none overflow-hidden ${className}`}
  >
    {children}
  </div>
);

interface SlideFrameProps {
  subtitle?: string;
  children: React.ReactNode;
}

/**
 * Standard 1280x720 LaTeX-Beamer / Keynote slide layout reading slide metadata from context.
 */
export const SlideFrame: React.FC<SlideFrameProps> = ({
  subtitle,
  children,
}) => {
  const { slideNumber, totalSlides, section, title } =
    useContext(SlideMetaContext);

  return (
    <SlideCanvas className="px-16 pt-11 pb-8">
      {/* Header */}
      <header className="shrink-0 border-b border-[#e4e2dc] pb-4">
        <div className="text-[11px] font-sans font-semibold uppercase tracking-[0.16em] text-[#0f766e]">
          {section}
        </div>
        <div className="mt-1 flex items-baseline justify-between gap-6">
          <h1 className="font-serif text-[34px] leading-[1.14] font-semibold tracking-tight text-[#18181b]">
            {title}
          </h1>
          {subtitle && (
            <span className="text-[15px] text-[#52525b] font-sans shrink-0">
              {subtitle}
            </span>
          )}
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 min-h-0 flex flex-col justify-between py-4">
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
  children: React.ReactNode;
  className?: string;
}

/**
 * Fragment reveal that preserves layout space so revealed builds never cause page jumps.
 */
export const Reveal: React.FC<RevealProps> = ({
  step,
  at,
  children,
  className = '',
}) => {
  const visible = step >= at;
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
}

interface BulletListProps {
  items: readonly BulletItem[];
  size?: 'md' | 'sm';
  className?: string;
}

/**
 * Crisp Beamer-style bullet list with subtle emerald markers.
 */
export const BulletList: React.FC<BulletListProps> = ({
  items,
  size = 'md',
  className = '',
}) => {
  const sizeCls =
    size === 'sm' ? 'space-y-1.5 text-[14px]' : 'space-y-2.5 text-[17px]';
  return (
    <ul className={`leading-snug text-[#27272a] ${sizeCls} ${className}`}>
      {items.map((item) => (
        <li key={item.id} className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-[0.52em] w-1.5 h-1.5 rounded-full bg-[#0f766e] shrink-0"
          />
          <span>{item.content}</span>
        </li>
      ))}
    </ul>
  );
};

/**
 * Clean bottom bridge question leading verbally into the next slide.
 */
export const TransitionCue: React.FC<{ question: string }> = ({ question }) => (
  <div className="border-t border-[#e4e2dc] pt-3 flex items-center gap-2.5 text-[15px] text-[#0f766e] font-medium">
    <span aria-hidden="true" className="font-mono font-bold text-[16px]">
      →
    </span>
    <span>{question}</span>
  </div>
);

interface FormulaBoxProps {
  label?: string;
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
  card: 'J' | 'Q' | 'K';
  label?: string;
  accent?: Tone;
  size?: 'sm' | 'md' | 'lg';
}

const CARD_RING: Record<Tone, string> = {
  emerald: 'border-[#0f766e] text-[#0f766e] bg-[#edf7f5]',
  gold: 'border-[#b45309] text-[#b45309] bg-[#fdf6ea]',
  neutral: 'border-[#d4d1c8] text-[#18181b] bg-white',
};

/**
 * Minimal typographic playing card token (J, Q, K) without casino ornament.
 */
export const CardBadge: React.FC<CardBadgeProps> = ({
  card,
  label,
  accent = 'neutral',
  size = 'md',
}) => {
  const sizeCls =
    size === 'lg'
      ? 'w-14 h-20 text-2xl'
      : size === 'sm'
      ? 'w-8 h-11 text-sm'
      : 'w-10 h-14 text-lg';

  return (
    <div className="inline-flex flex-col items-center gap-1">
      <span
        className={`inline-flex items-center justify-center rounded-md border-2 font-serif font-bold shadow-sm ${sizeCls} ${CARD_RING[accent]}`}
      >
        {card}
      </span>
      {label && (
        <span className="text-[12px] font-sans text-[#52525b] font-medium">
          {label}
        </span>
      )}
    </div>
  );
};
