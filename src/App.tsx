import React, { useState } from 'react';
import { BookOpen, Cpu, Spade, Swords } from 'lucide-react';
import { DEFAULT_GTO_ALPHA } from './engine/kuhn';
import { PlayTab } from './components/PlayTab';
import { SimulationTab } from './components/SimulationTab';
import { TheoryTab } from './components/TheoryTab';

type TabId = 'play' | 'simulate' | 'theory';

const TABS: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
  { id: 'play', label: 'Mensch vs. Bot', icon: <Spade className="w-4 h-4" /> },
  { id: 'simulate', label: 'Simulation', icon: <Swords className="w-4 h-4" /> },
  { id: 'theory', label: 'Regeln & Mathe', icon: <BookOpen className="w-4 h-4" /> },
];

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>('play');
  const [gtoAlpha, setGtoAlpha] = useState<number>(DEFAULT_GTO_ALPHA);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-slate-950/80 border-b border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 border border-emerald-300/40 shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center justify-center">
              <Cpu className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-white leading-tight">
                Kuhn-Poker <span className="text-emerald-400">GTO</span>
              </h1>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Spieltheorie · Nash-Gleichgewicht & Minimax-Optimalstrategie
              </p>
            </div>
          </div>

          {/* 3 Main Tabs */}
          <nav
            className="flex items-center gap-1 rounded-xl bg-slate-900/90 border border-slate-800 p-1 w-full sm:w-auto"
            aria-label="Hauptnavigation"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all ${
                    active
                      ? 'bg-emerald-500 text-slate-950 shadow-[0_2px_12px_rgba(16,185,129,0.35)]'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'play' && <PlayTab gtoAlpha={gtoAlpha} />}
        {activeTab === 'simulate' && (
          <SimulationTab gtoAlpha={gtoAlpha} onAlphaChange={setGtoAlpha} />
        )}
        {activeTab === 'theory' && (
          <TheoryTab gtoAlpha={gtoAlpha} onAlphaChange={setGtoAlpha} />
        )}
      </main>

      {/* Subtle Footer */}
      <footer className="border-t border-slate-900 py-4 text-center text-xs text-slate-500">
        Kuhn-Poker GTO · Exakte Nash-Gleichgewichts-Engine (Spielwert P1 = −1/18 · P2 = +1/18 · Symmetrisch = 0)
      </footer>
    </div>
  );
};

export default App;
