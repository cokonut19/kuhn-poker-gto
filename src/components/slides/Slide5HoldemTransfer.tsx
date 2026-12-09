import React, { useState } from 'react';
import { Frac, MVar, MathLine } from '../MathFormula';
import { ExplainDropdown } from '../ExplainDropdown';

export const Slide5HoldemTransfer: React.FC = () => {
  const [pot, setPot] = useState<number>(100);
  const [bet, setBet] = useState<number>(100);

  const bluffFreq = bet / (pot + 2 * bet);
  const valueFreq = 1 - bluffFreq;
  const mdf = pot / (pot + bet);
  const foldFreq = 1 - mdf;
  const isPotBet = pot === bet;

  const pct = (v: number) => `${(v * 100).toFixed(1).replace('.', ',')} %`;

  return (
    <div className="min-h-full flex flex-col gap-3.5">
      {/* Big Beamer Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 shrink-0">
        <div>
          <h2 className="text-2xl lg:text-3xl font-semibold tracking-tight text-zinc-100">
            Transfer in echtes Poker: Hold&apos;em am River
          </h2>
          <p className="text-sm lg:text-base text-zinc-400 mt-1">
            Alle 5 Gemeinschaftskarten liegen → reine Call-vs.-Fold-Entscheidung wie in Kuhn-Poker.
          </p>
        </div>

        <div className="flex items-center gap-1 panel rounded-lg p-1 shrink-0">
          {[
            { label: '½ Pot', p: 100, b: 50 },
            { label: 'Pot-Bet', p: 100, b: 100 },
            { label: '2× Pot', p: 100, b: 200 },
          ].map((preset) => {
            const active = pot === preset.p && bet === preset.b;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setPot(preset.p);
                  setBet(preset.b);
                }}
                className={`rounded-md px-3 py-1.5 text-xs lg:text-sm font-medium transition-colors ${
                  active
                    ? 'bg-zinc-100 text-zinc-950 font-semibold'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 2-Column Calculator */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_1.3fr] gap-4 min-h-0">
        {/* Left: Big Sliders & Range Bar */}
        <div className="panel rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-5">
            <h3 className="text-base lg:text-lg font-semibold text-zinc-100">
              Hold&apos;em River-Rechner
            </h3>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-base">
                <span className="text-zinc-300">
                  Pot-Größe <MVar>P</MVar>
                </span>
                <span className="font-mono text-xl font-semibold text-zinc-100">
                  {pot} €
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={500}
                step={10}
                value={pot}
                onChange={(e) => setPot(parseInt(e.target.value, 10))}
                className="w-full"
                aria-label="Pot-Größe P"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-base">
                <span className="text-zinc-300">
                  Einsatz / Bet <MVar>B</MVar>
                </span>
                <span className="font-mono text-xl font-semibold text-zinc-100">
                  {bet} €
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={500}
                step={10}
                value={bet}
                onChange={(e) => setBet(parseInt(e.target.value, 10))}
                className="w-full"
                aria-label="Einsatz B"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-800 space-y-2.5">
            <div className="flex items-center justify-between text-sm lg:text-base">
              <span className="text-zinc-100 font-medium">
                Value: <span className="font-mono">{pct(valueFreq)}</span>
              </span>
              <span className="text-zinc-400 font-medium">
                Bluff: <span className="font-mono text-zinc-200">{pct(bluffFreq)}</span>
              </span>
            </div>
            <div className="h-11 w-full rounded-lg overflow-hidden flex bg-zinc-800">
              <div
                style={{ width: `${valueFreq * 100}%` }}
                className="bg-emerald-500 flex items-center justify-center text-sm font-mono font-semibold text-zinc-950 transition-all duration-150 overflow-hidden whitespace-nowrap"
              >
                Value {pct(valueFreq)}
              </div>
              <div
                style={{ width: `${bluffFreq * 100}%` }}
                className="bg-zinc-600 flex items-center justify-center text-sm font-mono font-semibold text-zinc-100 transition-all duration-150 overflow-hidden whitespace-nowrap"
              >
                {bluffFreq >= 0.16 && `Bluff ${pct(bluffFreq)}`}
              </div>
            </div>
            <div className="flex justify-between text-xs lg:text-sm text-zinc-400">
              <span>Verhältnis Value : Bluff</span>
              <span className="font-mono text-zinc-200">
                {(valueFreq / bluffFreq).toFixed(2).replace('.', ',')} : 1
              </span>
            </div>
          </div>
        </div>

        {/* Right: Big Clean Formulas + Expandable Explanations */}
        <div className="panel rounded-xl p-6 flex flex-col justify-between divide-y divide-zinc-800">
          {/* 1. Pot Odds & Bluff Frequency */}
          <div className="pb-5 flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-base lg:text-lg font-semibold text-zinc-100">
                1. Optimale Bluff-Frequenz
              </h3>
              <span className="text-2xl lg:text-3xl font-mono font-semibold text-emerald-400 tabular-nums">
                {pct(bluffFreq)}
              </span>
            </div>

            <div className="bg-[#0e1116] border border-zinc-800 rounded-lg px-4 py-3 flex justify-center text-lg lg:text-xl text-zinc-100">
              <MathLine>
                <MVar>α*</MVar> ={' '}
                <Frac
                  num={<MVar>B</MVar>}
                  den={
                    <span>
                      <MVar>P</MVar> + 2<MVar>B</MVar>
                    </span>
                  }
                  size="sm"
                />
                <span>=</span>
                <Frac num={bet} den={pot + 2 * bet} size="sm" />
                <span>≈ {pct(bluffFreq)}</span>
              </MathLine>
            </div>

            {isPotBet && (
              <div className="text-sm text-emerald-400 font-medium">
                Bei Pot-Bet exakt 1/3 Bluffs &amp; 2/3 Value — derselbe Bruch wie in Kuhn-Poker.
              </div>
            )}

            <ExplainDropdown title="Herleitung & Erklärung (Pot Odds)">
              <p>
                Der Verteidiger muss <strong>{bet} €</strong> zahlen, um am Ende den Gesamtpot von{' '}
                <strong>{pot + 2 * bet} €</strong> (Pot {pot} € + Bet {bet} € + eigener Call {bet} €)
                zu gewinnen.
              </p>
              <p>
                Ein Call ist genau dann neutral (<span className="font-mono">EV = 0</span>), wenn
                der Angreifer genau zu{' '}
                <span className="font-mono text-zinc-100">
                  {bet} / {pot + 2 * bet} = {pct(bluffFreq)}
                </span>{' '}
                blufft. Bei einer Pot-Bet ({pot} € in {pot} €) ergibt das exakt{' '}
                <strong className="text-emerald-400">1/3</strong> — identisch zum Kuhn-Poker-Beweis!
              </p>
            </ExplainDropdown>
          </div>

          {/* 2. MDF */}
          <div className="pt-5 flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-base lg:text-lg font-semibold text-zinc-100">
                2. Minimum Defense Frequency (MDF)
              </h3>
              <span className="text-2xl lg:text-3xl font-mono font-semibold text-zinc-100 tabular-nums">
                {pct(mdf)}
              </span>
            </div>

            <div className="bg-[#0e1116] border border-zinc-800 rounded-lg px-4 py-3 flex justify-center text-lg lg:text-xl text-zinc-100">
              <MathLine>
                <MVar italic={false}>MDF</MVar> ={' '}
                <Frac
                  num={<MVar>P</MVar>}
                  den={
                    <span>
                      <MVar>P</MVar> + <MVar>B</MVar>
                    </span>
                  }
                  size="sm"
                />
                <span>=</span>
                <Frac num={pot} den={pot + bet} size="sm" />
                <span>≈ {pct(mdf)}</span>
              </MathLine>
            </div>

            <ExplainDropdown title="Herleitung & Erklärung (MDF)">
              <p>
                Stell dir vor, der Angreifer blufft mit einer völlig wertlosen Hand: Wenn der
                Verteidiger mit Anteil <span className="math-font italic">c</span> callt (und mit{' '}
                <span className="font-mono">1 − c</span> foldet), gilt für den Bluff:
              </p>
              <p className="font-mono text-zinc-100">
                EV(Bluff) = (1 − c) · P − c · B = 0  ⇒  c = P / (P + B)
              </p>
              <p>
                Hier muss der Verteidiger mindestens <strong>{pct(mdf)}</strong> seiner Hände callen
                (höchstens <strong>{pct(foldFreq)}</strong> folden), sonst macht der Angreifer mit
                jedem beliebigen Bluff automatisch Gewinn.
              </p>
            </ExplainDropdown>
          </div>
        </div>
      </div>
    </div>
  );
};
