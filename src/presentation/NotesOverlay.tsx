import React from 'react';
import { X } from '../components/Icons';
import type { SlideDefinition } from './types';

interface NotesOverlayProps {
  isOpen: boolean;
  slide: SlideDefinition;
  step: number;
  onClose: () => void;
}

const NoteBulletSection: React.FC<{
  heading: string;
  headingClass?: string;
  items: readonly string[];
  textClass?: string;
}> = ({
  heading,
  headingClass = 'text-[#52525b]',
  items,
  textClass = 'text-[13px]',
}) => (
  <div>
    <div
      className={`text-[10px] font-semibold uppercase tracking-[0.13em] mb-1 ${headingClass}`}
    >
      {heading}
    </div>
    <ul className={`space-y-1 leading-relaxed text-[#27272a] list-disc pl-4 ${textClass}`}>
      {items.map((item, idx) => (
        <li key={`${heading}-${idx}-${item.slice(0, 16)}`}>{item}</li>
      ))}
    </ul>
  </div>
);

export const NotesOverlay: React.FC<NotesOverlayProps> = ({
  isOpen,
  slide,
  step,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <aside
      className="fixed bottom-16 right-6 z-40 w-[min(560px,calc(100vw-3rem))] max-h-[72vh] overflow-y-auto bg-[#faf9f6]/95 backdrop-blur-md text-[#18181b] rounded-xl border border-[#d6d3cb] shadow-slide p-4"
      onClick={(e) => e.stopPropagation()}
      aria-label="Vortragsnotizen"
    >
      <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-[#e4e2dc]">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0f766e]">
            Sprecher-Leitfaden · Folie {slide.id}
          </span>
          {slide.steps > 0 && (
            <span className="text-[11px] font-mono text-[#71717a]">
              Schritt {step}/{slide.steps}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 text-[#52525b] hover:bg-[#efede7] hover:text-[#18181b] transition-colors"
          aria-label="Notizen schließen"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="mt-3 space-y-3">
        <NoteBulletSection heading="Sprechpunkte" items={slide.notes} />

        {slide.formulaGuide && slide.formulaGuide.length > 0 && (
          <div className="bg-[#f3f1ec] border border-[#e4e2dc] rounded-lg px-3.5 py-2.5">
            <NoteBulletSection
              heading="Formel mündlich erklären"
              headingClass="text-[#b45309]"
              items={slide.formulaGuide}
              textClass="text-[12.5px]"
            />
          </div>
        )}

        {slide.transition && (
          <div className="bg-[#edf7f5] border border-[#c4e3dc] rounded-lg px-3.5 py-2.5">
            <div className="text-[10px] font-semibold uppercase tracking-[0.13em] text-[#0f766e] mb-0.5">
              Überleitung zur nächsten Folie
            </div>
            <p className="text-[13px] leading-relaxed text-[#18181b] italic">
              „{slide.transition}“
            </p>
          </div>
        )}
      </div>
    </aside>
  );
};
