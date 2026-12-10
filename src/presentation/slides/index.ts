import type { SlideDefinition } from '../types';
import { Slide01Title } from './Slide01Title';
import { Slide02Rules } from './Slide02Rules';
import { Slide03GameTree } from './Slide03GameTree';
import { Slide04ExpectedValue } from './Slide04ExpectedValue';
import { Slide05Bayes } from './Slide05Bayes';
import { Slide06Indifference } from './Slide06Indifference';
import { Slide07NashMinimax } from './Slide07NashMinimax';
import { Slide08LawOfLargeNumbers } from './Slide08LawOfLargeNumbers';
import { Slide09HoldemTransfer } from './Slide09HoldemTransfer';
import { Slide10Kelly } from './Slide10Kelly';
import { Slide11Conclusion } from './Slide11Conclusion';

export const PRESENTATION_SLIDES: readonly SlideDefinition[] = [
  {
    id: 1,
    section: 'Einstieg',
    title: 'Kuhn-Poker: Spieltheorie & Stochastik',
    previewFormula: 'J < Q < K',
    steps: 0,
    notes: [
      'Begrüßung & Thema einordnen: Warum untersuchen Mathematiker ein winziges 3-Karten-Pokerspiel?',
      'Leitidee: An Kuhn-Poker lässt sich die gesamte Kette von Erwartungswert bis Kelly-Kriterium exakt aufbauen.',
    ],
    Component: Slide01Title,
  },
  {
    id: 2,
    section: 'Modell & Regeln',
    title: 'Warum Kuhn-Poker? Regeln & Aufbau',
    previewFormula: 'u_1 + u_2 = 0',
    steps: 3,
    notes: [
      'Harold W. Kuhn entwickelte das Spiel 1950 als kleinstes Modell für unvollständige Information.',
      'Nur 6 Kartenverteilungen, Startpot 2 Chips, Einsatz +1 Chip (entspricht einer Half-Pot-Bet).',
      'Leitfrage an die Klasse: Muss man überhaupt bluffen, wenn man rational spielt?',
    ],
    Component: Slide02Rules,
  },
  {
    id: 3,
    section: 'Spielmodellierung',
    title: 'Der vollständige Spielbaum',
    previewFormula: 'x_i \\in \\{\\pm 1, \\pm 2\\}',
    steps: 3,
    notes: [
      'Schritt 1: S1 entscheidet zuerst (Check oder Bet), S2 reagiert.',
      'Schritt 2: Nur 5 Endknoten — extrem übersichtlich im Vergleich zu echtem Poker.',
      'Schritt 3: Verdeckte Karten bedeuten, dass Spieler ihre Strategie vorab als Wahrscheinlichkeit festlegen müssen.',
    ],
    Component: Slide03GameTree,
  },
  {
    id: 4,
    section: '1. Erwartungswert',
    title: 'Erwartungswert im Entscheidungsbaum',
    previewFormula: '\\operatorname{EV}(S_1) = -\\tfrac{1}{18}',
    steps: 3,
    notes: [
      'Erwartungswert trennt Glück der Einzelhand von der Qualität der Strategie.',
      'Multiplikationssatz entlang der Pfade, dann gleichmäßige Mittelung über alle 6 Kartenpaare (je 1/6).',
      'Ergebnis: −1/18 Chip Nachteil für S1 (First-Mover-Nachteil, weil S2 nach S1 reagieren darf).',
    ],
    Component: Slide04ExpectedValue,
  },
  {
    id: 5,
    section: '2. Satz von Bayes',
    title: 'Satz von Bayes: Information aus Aktionen',
    previewFormula: 'P(K \\mid \\text{Bet}) = \\tfrac{1}{1+\\alpha}',
    steps: 3,
    notes: [
      'Schlüsselstelle im Spiel: S1 setzt, S2 hat die mittlere Karte (Dame).',
      'Vor dem Zug war es 50/50 zwischen König und Bube. Die Bet liefert neue Information!',
      'Einsetzen in Bayes: Der Faktor 1/2 kürzt sich heraus, übrig bleibt 1/(1+α) und α/(1+α).',
    ],
    Component: Slide05Bayes,
  },
  {
    id: 6,
    section: '3a. Indifferenzprinzip',
    title: 'Indifferenzprinzip: Warum α* = 1/3?',
    previewFormula: '\\alpha^* = \\tfrac{1}{3}',
    steps: 4,
    notes: [
      'Warum setzt man EV(Call) = EV(Fold) = −1? Weil jede Abweichung dem Gegner ein kostenloses Gegenmittel gibt.',
      'Rechnung laut mitgehen: (2α − 2)/(α + 1) = −1 ⇒ 3α = 1 ⇒ α* = 1/3.',
      'Ergebnis: 75 % König, 25 % Bube (3:1 Value-zu-Bluff) — Bluffen folgt direkt aus der Algebra.',
    ],
    Component: Slide06Indifference,
  },
  {
    id: 7,
    section: '3b. Nash & Minimax',
    title: 'Nash-Gleichgewicht & Minimax-Optimalität',
    previewFormula: '\\max\\min E = -\\tfrac{1}{18}',
    steps: 3,
    notes: [
      'Gesamtüberblick über die optimalen Strategien beider Spieler.',
      'Verbindung zum Nash-Gleichgewicht: Niemand gewinnt durch Abweichen; Zufallswahl (gemischte Strategie) ist Pflicht.',
      'Minimax (von Neumann): Garantiert den bestmöglichen Worst-Case — völlig unausbeutbar.',
    ],
    Component: Slide07NashMinimax,
  },
  {
    id: 8,
    section: '4. Gesetz d. gr. Zahlen',
    title: 'Gesetz der großen Zahlen: Zufall vs. Strategie',
    previewFormula: '\\overline{X}_n \\to -\\tfrac{1}{18}',
    steps: 3,
    notes: [
      'Einzelhand-Streuung σ ≈ 1,353 Chips ist 24-mal größer als der mittlere Nachteil 0,0556.',
      'Tabelle zeigt über 1/√n, warum man nach 10 oder 100 Händen oft im Plus liegt — erst bei 10.000 Händen liegt das 95%-Intervall sauber unter 0.',
    ],
    Component: Slide08LawOfLargeNumbers,
  },
  {
    id: 9,
    section: "5. Hold'em-Transfer",
    title: "Texas Hold'em am River: Pot Odds & MDF",
    previewFormula: 'b^* = \\tfrac{B}{P+2B}',
    steps: 3,
    notes: [
      'Am River von Texas Hold’em liegt keine verdeckte Karte mehr aus — die Mathematik ist identisch.',
      'Highlight in der Tabelle: ½ Pot (P=2, B=1) reproduziert exakt unser Kuhn-Poker-Ergebnis (3:1 bzw. 25 % Bluffs, MDF = 2/3).',
      'Bei einer vollen Pot-Bet (B = P) liegt der Bluff-Anteil an der Range bei 1/3 (2:1 Value zu Bluff).',
    ],
    Component: Slide09HoldemTransfer,
  },
  {
    id: 10,
    section: 'Ausblick · Kelly',
    title: 'Kelly-Kriterium: Von der Spieltheorie an die Börse',
    previewFormula: 'f^* = \\tfrac{bp - q}{b}',
    steps: 3,
    notes: [
      'Übergang vom „Ob“ (EV > 0) zum „Wie viel“ beim Kapitaleinsatz.',
      'Beispiel 60 % Gewinnchance bei Quote 1:1 → optimal genau 20 % des Kapitals setzen.',
      'Overbetting (> 2f*) zerstört Kapital langfristig — genau dasselbe Prinzip gilt für Portfolios an der Börse.',
    ],
    Component: Slide10Kelly,
  },
  {
    id: 11,
    section: 'Fazit',
    title: 'Die mathematische Herleitungskette im Überblick',
    previewFormula: '\\text{EV} \\to \\text{Bayes} \\to \\text{Nash} \\to \\text{Kelly}',
    steps: 2,
    notes: [
      'Kurzer Rückblick über alle 5 Hauptprinzipien plus Ausblick als zusammenhängende Kette.',
      'Schlussbotschaft: Mathematik erklärt, warum und wie oft man bluffen muss.',
    ],
    Component: Slide11Conclusion,
  },
];
