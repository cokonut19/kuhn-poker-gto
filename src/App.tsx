import React, { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, Minimize2 } from './components/Icons';
import { Slide1Play } from './components/slides/Slide1Play';
import { Slide4Simulation } from './components/slides/Slide4Simulation';
import { Slide2GameTree } from './components/slides/Slide2GameTree';
import { Slide3BayesProof } from './components/slides/Slide3BayesProof';
import { Slide5HoldemTransfer } from './components/slides/Slide5HoldemTransfer';
import { Slide6ConclusionKelly } from './components/slides/Slide6ConclusionKelly';

const SLIDES = [
  { id: 1, title: 'Live-Match' },
  { id: 2, title: 'Simulation' },
  { id: 3, title: 'Spielbaum' },
  { id: 4, title: 'Bayes-Beweis' },
  { id: 5, title: "Hold'em" },
  { id: 6, title: 'Fazit & Kelly' },
];

export const App: React.FC = () => {
  const [slideIdx, setSlideIdx] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const goPrev = useCallback(() => {
    setSlideIdx((i) => Math.max(0, i - 1));
  }, []);

  const goNext = useCallback(() => {
    setSlideIdx((i) => Math.min(SLIDES.length - 1, i + 1));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <div className="min-h-[100dvh] lg:h-[100dvh] flex flex-col bg-[#0e1116] text-zinc-100 lg:overflow-hidden">
      {/* Simple Top Bar */}
      <header className="shrink-0 border-b border-zinc-800/80">
        <div className="max-w-6xl mx-auto px-6 h-12 flex items-center justify-between">
          <div className="flex items-baseline gap-3">
            <span className="text-base font-semibold text-zinc-100">
              Kuhn-Poker
            </span>
            <span className="text-sm text-zinc-500 hidden sm:inline">
              Mathematik-LK
            </span>
          </div>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
            <span>{isFullscreen ? 'Beenden' : 'Vollbild'}</span>
          </button>
        </div>
      </header>

      {/* Main Slide Area (fits 16:9 when dropdowns are closed, scrolls smoothly when opened) */}
      <main className="flex-1 min-h-0 max-w-6xl w-full mx-auto px-6 py-4 overflow-y-auto">
        <div className={slideIdx === 0 ? 'h-full' : 'hidden'}>
          <Slide1Play gtoAlpha={1 / 3} isActive={slideIdx === 0} />
        </div>
        {slideIdx === 1 && <Slide4Simulation />}
        {slideIdx === 2 && <Slide2GameTree />}
        {slideIdx === 3 && <Slide3BayesProof />}
        {slideIdx === 4 && <Slide5HoldemTransfer />}
        {slideIdx === 5 && <Slide6ConclusionKelly />}
      </main>

      {/* Simple Bottom Slide Navigation */}
      <footer className="shrink-0 border-t border-zinc-800/80">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={goPrev}
            disabled={slideIdx === 0}
            className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Zurück</span>
          </button>

          <nav className="flex items-center gap-1.5" aria-label="Folien-Navigation">
            {SLIDES.map((s, idx) => {
              const active = idx === slideIdx;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
                    active
                      ? 'bg-zinc-100 text-zinc-950 font-semibold'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70'
                  }`}
                >
                  <span className="font-mono">{s.id}</span>
                  <span className="hidden md:inline ml-1.5">{s.title}</span>
                </button>
              );
            })}
            <span className="ml-3 pl-3 border-l border-zinc-800 font-mono text-sm text-zinc-400 tabular-nums">
              {slideIdx + 1} / {SLIDES.length}
            </span>
          </nav>

          <button
            type="button"
            onClick={goNext}
            disabled={slideIdx === SLIDES.length - 1}
            className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium bg-zinc-100 text-zinc-950 hover:bg-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            <span>Weiter</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </footer>
    </div>
  );
};

export default App;
