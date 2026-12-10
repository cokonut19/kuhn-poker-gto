import React from 'react';
import { X } from '../components/Icons';
import { Latex } from './Latex';
import type { SlideDefinition } from './types';

interface OverviewModalProps {
  isOpen: boolean;
  slides: readonly SlideDefinition[];
  currentIndex: number;
  onSelectSlide: (index: number) => void;
  onClose: () => void;
}

export const OverviewModal: React.FC<OverviewModalProps> = ({
  isOpen,
  slides,
  currentIndex,
  onSelectSlide,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Folienübersicht"
    >
      <div
        className="w-full max-w-5xl max-h-[88vh] bg-[#faf9f6] text-[#18181b] rounded-xl shadow-slide border border-[#d6d3cb] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#e4e2dc] flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#0f766e]">
              Folienübersicht
            </div>
            <h2 className="font-serif text-xl font-semibold text-[#18181b]">
              Spieltheorie am Beispiel von Poker · {slides.length} Folien
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-[#52525b] hover:bg-[#efede7] hover:text-[#18181b] transition-colors"
          >
            <X className="w-4 h-4" />
            <span>Schließen (Esc)</span>
          </button>
        </div>

        <div className="p-6 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {slides.map((slide, idx) => {
            const active = idx === currentIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => {
                  onSelectSlide(idx);
                  onClose();
                }}
                className={`text-left rounded-lg border p-3.5 transition-all flex flex-col justify-between min-h-[124px] ${
                  active
                    ? 'border-[#0f766e] bg-[#edf7f5] ring-2 ring-[#0f766e]/25'
                    : 'border-[#e4e2dc] bg-white hover:border-[#0f766e]/60 hover:bg-[#f7f6f2]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.12em]">
                    <span className="text-[#0f766e] truncate pr-2">
                      {slide.section}
                    </span>
                    <span className="font-mono text-[#71717a] shrink-0">
                      {slide.id}
                    </span>
                  </div>
                  <div className="mt-1.5 font-serif text-[15px] font-semibold leading-snug text-[#18181b]">
                    {slide.title}
                  </div>
                </div>

                {slide.previewFormula && (
                  <div className="mt-2 pt-2 border-t border-[#eceae4] text-[12px] text-[#3f3f46] truncate">
                    <Latex tex={slide.previewFormula} />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
