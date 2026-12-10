import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
} from '../components/Icons';

const SLIDE_WIDTH = 1152;
const SLIDE_HEIGHT = 864;

interface SlideStageProps {
  slideIndex: number;
  totalSlides: number;
  step: number;
  maxSteps: number;
  overallProgress: number;
  isFullscreen: boolean;
  onAdvance: () => void;
  onRetreat: () => void;
  onToggleOverview: () => void;
  onToggleNotes: () => void;
  onToggleFullscreen: () => void;
  notesOpen: boolean;
  interactive?: boolean;
  children: React.ReactNode;
}

/**
 * Centered 4:3 (iPad-optimized) viewport scaler with click/swipe-to-advance,
 * subtle bottom progress hairline, and hover/touch control pill.
 */
export const SlideStage: React.FC<SlideStageProps> = ({
  slideIndex,
  totalSlides,
  step,
  maxSteps,
  overallProgress,
  isFullscreen,
  onAdvance,
  onRetreat,
  onToggleOverview,
  onToggleNotes,
  onToggleFullscreen,
  notesOpen,
  interactive = false,
  children,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [scale, setScale] = useState<number>(1);
  const [controlsVisible, setControlsVisible] = useState<boolean>(false);
  const [isTouchDevice, setIsTouchDevice] = useState<boolean>(false);

  useEffect(() => {
    const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    setIsTouchDevice(coarse || 'ontouchstart' in window);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const rect = el.getBoundingClientRect();
      const pad = isFullscreen ? 0 : 20;
      const availW = Math.max(320, rect.width - pad);
      const availH = Math.max(240, rect.height - pad);
      setScale(Math.min(availW / SLIDE_WIDTH, availH / SLIDE_HEIGHT));
    };

    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    window.addEventListener('resize', updateScale);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, [isFullscreen]);

  const atStart = slideIndex === 0 && step === 0;
  const atEnd = slideIndex === totalSlides - 1 && step >= maxSteps;

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-[#1c1e22] flex items-center justify-center overflow-hidden touch-manipulation"
      onMouseMove={(e) => {
        const bottom =
          containerRef.current?.getBoundingClientRect().bottom ??
          window.innerHeight;
        const nearBottom = bottom - e.clientY < 88;
        if (nearBottom !== controlsVisible) {
          setControlsVisible(nearBottom);
        }
      }}
      onMouseLeave={() => setControlsVisible(false)}
      onTouchStart={(e) => {
        if (e.touches.length !== 1) return;
        touchStartRef.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
        };
      }}
      onTouchEnd={(e) => {
        if (interactive || !touchStartRef.current || e.changedTouches.length !== 1) {
          touchStartRef.current = null;
          return;
        }
        const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
        const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
        touchStartRef.current = null;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) {
          if (dx < 0) onAdvance();
          else onRetreat();
        }
      }}
    >
      {/* Scaled 4:3 Slide Canvas */}
      <div
        className={`relative shrink-0 shadow-slide ${
          interactive ? 'cursor-default' : 'cursor-pointer'
        }`}
        style={{
          width: SLIDE_WIDTH,
          height: SLIDE_HEIGHT,
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
        }}
        onClick={interactive ? undefined : onAdvance}
      >
        {children}

        {/* Subtle 2px presentation progress bar at bottom edge of slide */}
        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#e4e2dc]/60 pointer-events-none">
          <div
            className="h-full bg-[#0f766e] transition-[width] duration-300 ease-out"
            style={{ width: `${Math.round(overallProgress * 1000) / 10}%` }}
          />
        </div>
      </div>

      {/* Hover / Touch Presentation Control Pill */}
      <div
        onClick={(e) => e.stopPropagation()}
        onMouseEnter={() => setControlsVisible(true)}
        className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1 rounded-full bg-[#18181b]/90 text-zinc-100 border border-white/10 px-2.5 py-1.5 shadow-xl backdrop-blur-md text-xs transition-opacity duration-200 ${
          controlsVisible
            ? 'opacity-100 pointer-events-auto'
            : interactive || isTouchDevice
            ? 'opacity-80 hover:opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      >
        <button
          type="button"
          onClick={onRetreat}
          disabled={atStart}
          className="rounded-full p-1.5 hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          title="Zurück (←)"
          aria-label="Zurück"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <span className="px-2 font-mono tabular-nums text-zinc-300">
          {slideIndex + 1}/{totalSlides}
          {maxSteps > 0 && (
            <span className="text-zinc-500 ml-1">· {step}/{maxSteps}</span>
          )}
        </span>

        <button
          type="button"
          onClick={onAdvance}
          disabled={atEnd}
          className="rounded-full p-1.5 hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          title="Weiter (→ / Leertaste)"
          aria-label="Weiter"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <span className="h-3.5 w-px bg-white/15 mx-1" />

        <button
          type="button"
          onClick={onToggleOverview}
          className="rounded-full px-2.5 py-1 hover:bg-white/10 text-zinc-200 font-medium transition-colors"
          title="Folienübersicht (G)"
        >
          Übersicht <kbd className="ml-1 text-[10px] text-zinc-400">G</kbd>
        </button>

        <button
          type="button"
          onClick={onToggleNotes}
          className={`rounded-full px-2.5 py-1 font-medium transition-colors ${
            notesOpen
              ? 'bg-[#0f766e] text-white'
              : 'hover:bg-white/10 text-zinc-200'
          }`}
          title="Vortragsnotizen (N)"
        >
          Notizen <kbd className="ml-1 text-[10px] opacity-75">N</kbd>
        </button>

        <button
          type="button"
          onClick={onToggleFullscreen}
          className="rounded-full p-1.5 hover:bg-white/10 text-zinc-200 transition-colors"
          title="Vollbild (F)"
          aria-label="Vollbild"
        >
          {isFullscreen ? (
            <Minimize2 className="w-3.5 h-3.5" />
          ) : (
            <Maximize2 className="w-3.5 h-3.5" />
          )}
        </button>
      </div>
    </div>
  );
};
