import React from 'react';
import { X } from '../components/Icons';
import type { SlideDefinition } from './types';

interface NotesOverlayProps {
  isOpen: boolean;
  slide: SlideDefinition;
  step: number;
  onClose: () => void;
}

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
        {/* 1. Sprechpunkte */}
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.13em] text-[#52525b] mb-1">
            Sprechpunkte
          </div>
          <ul className="space-y-1 text-[13px] leading-relaxed text-[#27272a] list-disc pl-4">
            {slide.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>

        {/* 2. Formel mündlich erklären */}
        {slide.formulaGuide && slide.formulaGuide.length > 0 && (
          <div className="bg-[#f3f1ec] border border-[#e4e2dc] rounded-lg px-3.5 py-2.5">
            <div className="text-[10px] font-semibold uppercase tracking-[0.13em] text-[#b45309] mb-1">
              Formel mündlich erklären
            </div>
            <ul className="space-y-1 text-[12.5px] leading-relaxed text-[#27272a] list-disc pl-4">
              {slide.formulaGuide.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {/* 3. Überleitung zur nächsten Folie */}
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
