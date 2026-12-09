import React, { useState } from 'react';
import { ChevronDown } from '../Icons';
import { Frac, MVar, MathLine } from '../MathFormula';
import { ExplainDropdown } from '../ExplainDropdown';

export const Slide3BayesProof: React.FC = () => {
  const [step, setStep] = useState<number>(1);
  const [alpha, setAlpha] = useState<number>(1 / 3);
  const [openExplain, setOpenExplain] = useState<Record<number, boolean>>({});

  const pKingGivenBet = 1 / (1 + alpha);
  const pJackGivenBet = alpha / (1 + alpha);
  const evCall = (2 * alpha - 2) / (alpha + 1);
  const isAtOptimum = Math.abs(alpha - 1 / 3) < 0.008;

  const pct = (v: number) => `${(v * 100).toFixed(1).replace('.', ',')} %`;
  const fmtNum = (v: number) =>
    `${v > 0 ? '+' : ''}${v.toFixed(2).replace('.', ',')}`;

  const toggleExplain = (num: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenExplain((prev) => ({ ...prev, [num]: !prev[num] }));
  };

  return (
    <div className="min-h-full flex flex-col gap-3.5">
      {/* Big Beamer Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <h2 className="text-2xl lg:text-3xl font-semibold tracking-tight text-zinc-100">
          Warum Bluffen Mathematik ist: Bayes &amp; Nash (α = 1/3)
        </h2>

        <div className="flex items-center gap-2">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="rounded-lg px-3 py-2 text-sm text-zinc-300 border border-zinc-700 hover:text-white transition-colors"
            >
              Zurück
            </button>
          )}
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(4, s + 1))}
            disabled={step === 4}
            className="rounded-lg px-4 py-2 text-sm lg:text-base font-semibold bg-zinc-100 text-zinc-950 hover:bg-white disabled:opacity-35 transition-colors"
          >
            {step < 4
              ? `Nächster Beweisschritt (${step}/4)`
              : 'Beweis vollständig (4/4)'}
          </button>
        </div>
      </div>

      {/* Main 2-Column Stage */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1.28fr_1fr] gap-4 min-h-0">
        {/* Left: Ultra-clean Beamer Proof Steps + Optional Dropdown Explanation per Step */}
        <div className="panel rounded-xl px-5 py-2 flex flex-col justify-between divide-y divide-zinc-800">
          {/* Step 1 */}
          <ProofRow
            num={1}
            title="Ausgangslage"
            visible={step >= 1}
            current={step === 1}
            onReveal={() => setStep(1)}
            explainOpen={Boolean(openExplain[1])}
            onToggleExplain={(e) => toggleExplain(1, e)}
            explanation={
              <>
                <p>
                  Im Spiel gibt es nur drei Karten: <strong>Bube (J) &lt; Dame (Q) &lt; König (K)</strong>.
                  Spieler 2 sieht seine eigene Dame (Q) — damit kann Spieler 1 nur noch den König
                  oder den Buben haben.
                </p>
                <p>
                  Vor dem ersten Zug sind beide Karten gleich wahrscheinlich (je <strong>50 %</strong>).
                  Wenn Spieler 2 callt, verliert er gegen K (<strong>−2 Chips</strong>) und gewinnt
                  gegen J (<strong>+2 Chips</strong>).
                </p>
              </>
            }
          >
            <div className="text-base lg:text-lg text-zinc-100 font-medium">
              Spieler 1 setzt (Bet +1) · Spieler 2 hält die Dame (Q)
            </div>
          </ProofRow>

          {/* Step 2 */}
          <ProofRow
            num={2}
            title="Satz von Bayes"
            visible={step >= 2}
            current={step === 2}
            onReveal={() => setStep(Math.max(step, 2))}
            explainOpen={Boolean(openExplain[2])}
            onToggleExplain={(e) => toggleExplain(2, e)}
            explanation={
              <>
                <p>
                  Nach dem Setzen wissen wir mehr als vorher! Spieler 1 setzt mit dem König immer
                  (<span className="font-mono">P(Bet|K) = 1</span>) und blufft mit dem Buben mit
                  Wahrscheinlichkeit <span className="math-font italic">α</span> (
                  <span className="font-mono">P(Bet|J) = α</span>).
                </p>
                <p>
                  Eingesetzt in den <strong>Satz von Bayes</strong> kürzt sich die Startwahrscheinlichkeit
                  50 % (<span className="font-mono">1/2</span>) weg:
                  <br />
                  <span className="font-mono text-zinc-100">
                    P(K | Bet) = (1 · 1/2) / (1 · 1/2 + α · 1/2) = 1 / (1 + α)
                  </span>
                </p>
                <p>
                  Setzt man <span className="font-mono">α = 1/3</span> ein, hält Spieler 1 nach
                  einer Bet zu <strong className="text-emerald-400">75 %</strong> den König und zu{' '}
                  <strong>25 %</strong> den Buben.
                </p>
              </>
            }
          >
            <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-lg lg:text-xl text-zinc-100">
              <MathLine>
                <MVar>P</MVar>(K | Bet) ={' '}
                <Frac num="1" den={<span>1 + <MVar>α</MVar></span>} />
              </MathLine>
              <MathLine>
                <MVar>P</MVar>(J | Bet) ={' '}
                <Frac num={<MVar>α</MVar>} den={<span>1 + <MVar>α</MVar></span>} />
              </MathLine>
            </div>
          </ProofRow>

          {/* Step 3 */}
          <ProofRow
            num={3}
            title="Indifferenzprinzip"
            visible={step >= 3}
            current={step === 3}
            onReveal={() => setStep(Math.max(step, 3))}
            explainOpen={Boolean(openExplain[3])}
            onToggleExplain={(e) => toggleExplain(3, e)}
            explanation={
              <>
                <p>
                  Wenn Spieler 2 foldet, verliert er genau seinen 1 Chip Ante:{' '}
                  <span className="font-mono text-zinc-100">EV(Fold) = −1</span>.
                </p>
                <p>
                  Warum will Spieler 1 den Gegner genau <strong>indifferent</strong> machen?
                  <br />• Wäre <span className="font-mono">EV(Call) &gt; −1</span>, würde Spieler 2
                  immer callen und jeden Bluff bestrafen.
                  <br />• Wäre <span className="font-mono">EV(Call) &lt; −1</span>, würde Spieler 2
                  immer folden und keinen König mehr auszahlen.
                  <br />Nur bei <span className="font-mono text-emerald-400">EV(Call) = −1</span>{' '}
                  kann Spieler 2 Spieler 1 nicht ausbeuten.
                </p>
              </>
            }
          >
            <MathLine className="text-lg lg:text-xl text-zinc-100 font-medium">
              <MVar>EV</MVar>(Call) = <MVar>EV</MVar>(Fold) = −1
            </MathLine>
          </ProofRow>

          {/* Step 4 */}
          <ProofRow
            num={4}
            title="Herleitung von α"
            visible={step >= 4}
            current={step === 4}
            onReveal={() => setStep(4)}
            explainOpen={Boolean(openExplain[4])}
            onToggleExplain={(e) => toggleExplain(4, e)}
            explanation={
              <>
                <p>
                  Wir setzen die beiden Ausgänge beim Call (+2 gegen Bube, −2 gegen König) mit ihren
                  Bayes-Wahrscheinlichkeiten aus Schritt 2 in die Gleichung ein:
                </p>
                <p className="font-mono text-xs lg:text-sm text-zinc-200 space-y-1">
                  <span className="block">1. Zusammenfassen: (2α − 2) / (α + 1) = −1</span>
                  <span className="block">2. Mal (α + 1): 2α − 2 = −α − 1</span>
                  <span className="block">3. Nach α auflösen (+α, +2): 3α = 1  ⇒  α = 1/3</span>
                </p>
                <p>
                  Ergebnis: Auf 3 Value-Bets mit dem König kommt exakt <strong>1 Bluff mit dem Buben</strong>{' '}
                  (<span className="font-mono">33,3 %</span>).
                </p>
              </>
            }
          >
            <div className="space-y-1.5 text-base lg:text-xl text-zinc-100">
              <MathLine>
                <span>(+2) ·</span>
                <Frac num={<MVar>α</MVar>} den={<span><MVar>α</MVar> + 1</span>} size="sm" />
                <span>+ (−2) ·</span>
                <Frac num="1" den={<span><MVar>α</MVar> + 1</span>} size="sm" />
                <span>= −1</span>
              </MathLine>
              <MathLine>
                <span>⇒</span>
                <Frac
                  num={<span>2<MVar>α</MVar> − 2</span>}
                  den={<span><MVar>α</MVar> + 1</span>}
                  size="sm"
                />
                <span>= −1</span>
                <span>⇒</span>
                <span>3<MVar>α</MVar> = 1</span>
                <span>⇒</span>
                <span className="text-emerald-400 font-semibold">
                  <MVar>α</MVar> = <Frac num="1" den="3" size="sm" />
                </span>
              </MathLine>
            </div>
          </ProofRow>
        </div>

        {/* Right: Clean Large Belief-Balken & Fazit */}
        <div className="panel rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base lg:text-lg font-semibold text-zinc-100">
                Bayes Belief-Balken
              </h3>
              <button
                type="button"
                onClick={() => setAlpha(1 / 3)}
                className={`rounded-lg px-3 py-1 text-xs lg:text-sm font-mono border transition-colors ${
                  isAtOptimum
                    ? 'border-emerald-500/50 text-emerald-400'
                    : 'border-zinc-700 text-zinc-300 hover:text-white'
                }`}
              >
                α = 1/3
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm lg:text-base">
                <span className="text-zinc-300">
                  Bluff-Rate <MVar>α</MVar> (Bube)
                </span>
                <span className="font-mono font-semibold text-zinc-100">
                  {pct(alpha)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={alpha}
                onChange={(e) => setAlpha(parseFloat(e.target.value))}
                className="w-full"
                aria-label="Bluff-Wahrscheinlichkeit Alpha"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm lg:text-base">
                <span className="text-zinc-100 font-medium">
                  König: <span className="font-mono">{pct(pKingGivenBet)}</span>
                </span>
                <span className="text-zinc-400 font-medium">
                  Bube: <span className="font-mono text-zinc-200">{pct(pJackGivenBet)}</span>
                </span>
              </div>
              <div className="h-11 w-full rounded-lg overflow-hidden flex bg-zinc-800">
                <div
                  style={{ width: `${pKingGivenBet * 100}%` }}
                  className="bg-emerald-500 flex items-center justify-center text-sm font-mono font-semibold text-zinc-950 transition-all duration-150 overflow-hidden whitespace-nowrap"
                >
                  {pKingGivenBet >= 0.2 && `K ${pct(pKingGivenBet)}`}
                </div>
                <div
                  style={{ width: `${pJackGivenBet * 100}%` }}
                  className="bg-zinc-600 flex items-center justify-center text-sm font-mono font-semibold text-zinc-100 transition-all duration-150 overflow-hidden whitespace-nowrap"
                >
                  {pJackGivenBet >= 0.18 && `J ${pct(pJackGivenBet)}`}
                </div>
              </div>
            </div>

            {/* Clean Live EV Check */}
            <div className="pt-3 border-t border-zinc-800 flex items-baseline justify-between">
              <span className="text-sm lg:text-base text-zinc-400">
                <MVar>EV</MVar>(Call) vs. −1,00:
              </span>
              <span
                className={`font-mono text-xl lg:text-2xl font-semibold ${
                  isAtOptimum
                    ? 'text-emerald-400'
                    : evCall > -1
                    ? 'text-zinc-100'
                    : 'text-rose-400'
                }`}
              >
                {fmtNum(evCall)}
              </span>
            </div>
          </div>

          {/* Short Beamer Fazit + Dropdown */}
          <div
            className={`pt-3 border-t border-zinc-800 space-y-2.5 transition-opacity ${
              step === 4 ? 'opacity-100' : 'opacity-45'
            }`}
          >
            <div className="text-base lg:text-lg font-semibold text-zinc-100">
              Fazit: Bube blufft exakt in{' '}
              <span className="text-emerald-400 font-mono">1/3</span> der Fälle.
            </div>
            <ExplainDropdown title="Was ist eine gemischte Strategie?">
              <p>
                Eine <strong>reine Strategie</strong> tut mit einer Karte immer dasselbe (z. B. mit
                Bube nie bluffen). Das ist vorhersehbar und ausbeutbar.
              </p>
              <p>
                Eine <strong>gemischte Strategie</strong> wählt per Zufall mit festen Wahrscheinlichkeiten
                (hier 1/3 Bet, 2/3 Check). Dadurch bleibt der Gegner genau an der Kippe zwischen
                Call und Fold — keine Gegenstrategie kann dich langfristig schlagen.
              </p>
            </ExplainDropdown>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ProofRowProps {
  num: number;
  title: string;
  visible: boolean;
  current: boolean;
  onReveal: () => void;
  explainOpen: boolean;
  onToggleExplain: (e: React.MouseEvent) => void;
  explanation: React.ReactNode;
  children: React.ReactNode;
}

const ProofRow: React.FC<ProofRowProps> = ({
  num,
  title,
  visible,
  current,
  onReveal,
  explainOpen,
  onToggleExplain,
  explanation,
  children,
}) => (
  <div
    onClick={onReveal}
    className={`py-3 transition-opacity ${
      visible ? 'opacity-100' : 'opacity-30 hover:opacity-50 cursor-pointer'
    }`}
  >
    <div className="flex items-center justify-between gap-2 mb-1.5">
      <div className="flex items-center gap-2.5">
        <span
          className={`font-mono text-sm font-semibold ${
            current ? 'text-emerald-400' : 'text-zinc-500'
          }`}
        >
          0{num}
        </span>
        <h3 className="text-sm lg:text-base font-semibold text-zinc-300">
          {title}
        </h3>
      </div>

      {visible && (
        <button
          type="button"
          onClick={onToggleExplain}
          className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-100 transition-colors"
        >
          <span>Erklärung</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${
              explainOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
      )}
    </div>

    {visible ? (
      <div className="pl-7 space-y-2 animate-deal">
        {children}
        {explainOpen && (
          <div className="mt-2 pt-2 border-t border-zinc-800/80 text-sm text-zinc-300 leading-relaxed space-y-1.5">
            {explanation}
          </div>
        )}
      </div>
    ) : (
      <div className="pl-7 text-xs text-zinc-600">
        Klicken oder „Nächster Beweisschritt“
      </div>
    )}
  </div>
);
