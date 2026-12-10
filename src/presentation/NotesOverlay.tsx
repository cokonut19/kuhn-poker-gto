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
      className="fixed bottom-16 right-6 z-40 w-[min(480px,calc(100vw-3rem))] bg-[#faf9f6]/95 backdrop-blur-md text-[#18181b] rounded-xl border border-[#d6d3cb] shadow-slide p-4"
      onClick={(e) => e.stopPropagation()}
      aria-label="Vortragsnotizen"
    >
      <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-[#e4e2dc]">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0f766e]">
            Vortragsnotizen · Folie {slide.id}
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

      <ul className="mt-2.5 space-y-1.5 text-[13px] leading-relaxed text-[#27272a] list-disc pl-4">
        {slide.notes.map((note, idx) => (
          <li key={idx}>{note}</li>
        ))}
      </ul>
    </aside>
  );
};
