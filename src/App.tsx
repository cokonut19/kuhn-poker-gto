import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  advance,
  computeOverallProgress,
  formatSlideHash,
  jumpToSlide,
  parseSlideHash,
  retreat,
  type NavigationState,
} from './presentation/navigation';
import { NotesOverlay } from './presentation/NotesOverlay';
import { OverviewModal } from './presentation/OverviewModal';
import { SlideMetaProvider } from './presentation/SlidePrimitives';
import { SlideStage } from './presentation/SlideStage';
import { PRESENTATION_SLIDES } from './presentation/slides';

export const App: React.FC = () => {
  const stepCounts = useMemo(
    () => PRESENTATION_SLIDES.map((s) => s.steps),
    []
  );

  const [nav, setNav] = useState<NavigationState>(() => ({
    slideIndex: parseSlideHash(
      typeof window !== 'undefined' ? window.location.hash : '',
      PRESENTATION_SLIDES.length
    ),
    step: 0,
  }));

  const [overviewOpen, setOverviewOpen] = useState<boolean>(false);
  const [notesOpen, setNotesOpen] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const handleAdvance = useCallback(() => {
    setNav((cur) => advance(cur, stepCounts));
  }, [stepCounts]);

  const handleRetreat = useCallback(() => {
    setNav((cur) => retreat(cur, stepCounts));
  }, [stepCounts]);

  const handleSelectSlide = useCallback(
    (index: number, revealAll: boolean = false) => {
      setNav(jumpToSlide(index, stepCounts, revealAll));
    },
    [stepCounts]
  );

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  // Sync URL hash with active slide
  useEffect(() => {
    const nextHash = formatSlideHash(nav.slideIndex);
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }, [nav.slideIndex]);

  useEffect(() => {
    const onHashChange = () => {
      const idx = parseSlideHash(
        window.location.hash,
        PRESENTATION_SLIDES.length
      );
      setNav({ slideIndex: idx, step: 0 });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onFsChange = () =>
      setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Presentation keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (e.key === 'Escape') {
        if (overviewOpen) {
          e.preventDefault();
          setOverviewOpen(false);
        } else if (notesOpen) {
          e.preventDefault();
          setNotesOpen(false);
        }
        return;
      }

      if (e.key === 'g' || e.key === 'G') {
        e.preventDefault();
        setOverviewOpen((v) => {
          const next = !v;
          if (next) setNotesOpen(false);
          return next;
        });
        return;
      }

      if (overviewOpen) {
        return;
      }

      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setNotesOpen((v) => !v);
        return;
      }

      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
        return;
      }

      const activeSlide = PRESENTATION_SLIDES[nav.slideIndex] ?? PRESENTATION_SLIDES[0];
      const isInteractive = Boolean(activeSlide.interactive);

      if (
        e.key === 'ArrowRight' ||
        e.key === 'PageDown' ||
        (!isInteractive && (e.key === ' ' || e.key === 'Enter'))
      ) {
        e.preventDefault();
        handleAdvance();
      } else if (
        e.key === 'ArrowLeft' ||
        e.key === 'PageUp' ||
        (!isInteractive && e.key === 'Backspace')
      ) {
        e.preventDefault();
        handleRetreat();
      } else if (e.key === 'Home') {
        e.preventDefault();
        handleSelectSlide(0, false);
      } else if (e.key === 'End') {
        e.preventDefault();
        handleSelectSlide(PRESENTATION_SLIDES.length - 1, true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleAdvance,
    handleRetreat,
    handleSelectSlide,
    nav.slideIndex,
    notesOpen,
    overviewOpen,
    toggleFullscreen,
  ]);

  const currentSlide = PRESENTATION_SLIDES[nav.slideIndex] ?? PRESENTATION_SLIDES[0];
  const SlideComponent = currentSlide.Component;
  const overallProgress = computeOverallProgress(nav, stepCounts);

  return (
    <div className="w-screen h-[100dvh] bg-[#1c1e22] overflow-hidden">
      <SlideStage
        slideIndex={nav.slideIndex}
        totalSlides={PRESENTATION_SLIDES.length}
        step={nav.step}
        maxSteps={currentSlide.steps}
        overallProgress={overallProgress}
        isFullscreen={isFullscreen}
        onAdvance={handleAdvance}
        onRetreat={handleRetreat}
        onToggleOverview={() =>
          setOverviewOpen((v) => {
            const next = !v;
            if (next) setNotesOpen(false);
            return next;
          })
        }
        onToggleNotes={() => setNotesOpen((v) => !v)}
        onToggleFullscreen={toggleFullscreen}
        notesOpen={notesOpen}
        interactive={Boolean(currentSlide.interactive)}
      >
        <SlideMetaProvider
          value={{
            slideNumber: nav.slideIndex + 1,
            totalSlides: PRESENTATION_SLIDES.length,
            section: currentSlide.section,
            title: currentSlide.title,
            step: nav.step,
            hasSteps: currentSlide.steps > 0,
          }}
        >
          <SlideComponent step={nav.step} />
        </SlideMetaProvider>
      </SlideStage>

      <OverviewModal
        isOpen={overviewOpen}
        slides={PRESENTATION_SLIDES}
        currentIndex={nav.slideIndex}
        onSelectSlide={(idx) => handleSelectSlide(idx, false)}
        onClose={() => setOverviewOpen(false)}
      />

      <NotesOverlay
        isOpen={notesOpen}
        slide={currentSlide}
        step={nav.step}
        onClose={() => setNotesOpen(false)}
      />
    </div>
  );
};

export default App;
