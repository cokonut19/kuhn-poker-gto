import React, { useState } from 'react';
import { DEFAULT_GTO_ALPHA } from './engine/kuhn';
import { PlayTab } from './components/PlayTab';
import { SimulationTab } from './components/SimulationTab';
import { TheoryTab } from './components/TheoryTab';

type TabId = 'play' | 'simulate' | 'theory';

const TABS: Array<{ id: TabId; label: string }> = [
  { id: 'play', label: 'Spielen' },
  { id: 'simulate', label: 'Simulation' },
  { id: 'theory', label: 'Regeln & Mathe' },
];

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>('play');
  const [gtoAlpha, setGtoAlpha] = useState<number>(DEFAULT_GTO_ALPHA);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F7F8FA] text-neutral-900">
      {/* Minimalist Top Bar */}
      <header className="bg-white border-b border-neutral-200 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-12 sm:h-13 flex items-center justify-between gap-4">
          <div className="flex items-baseline gap-2.5">
            <h1 className="text-base font-semibold tracking-tight text-neutral-900">
              Kuhn-Poker
            </h1>
            <span className="text-xs text-neutral-400 hidden sm:inline">
              Nash-Gleichgewicht
            </span>
          </div>

          <nav className="flex items-center gap-1" aria-label="Hauptnavigation">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-neutral-900 text-white'
                      : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-4 md:py-5">
        {activeTab === 'play' && <PlayTab gtoAlpha={gtoAlpha} />}
        {activeTab === 'simulate' && (
          <SimulationTab gtoAlpha={gtoAlpha} onAlphaChange={setGtoAlpha} />
        )}
        {activeTab === 'theory' && (
          <TheoryTab gtoAlpha={gtoAlpha} onAlphaChange={setGtoAlpha} />
        )}
      </main>
    </div>
  );
};

export default App;
