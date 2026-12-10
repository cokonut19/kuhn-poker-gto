import type { SlideDefinition } from '../types';
import { Slide01Title } from './Slide01Title';
import { Slide02GameTheoryIntro } from './Slide02GameTheoryIntro';
import { Slide03Rules } from './Slide03Rules';
import { Slide04GameTree } from './Slide04GameTree';
import { Slide05ExpectedValue } from './Slide05ExpectedValue';
import { Slide06Bayes } from './Slide06Bayes';
import { Slide07Indifference } from './Slide07Indifference';
import { Slide08Nash } from './Slide08Nash';
import { Slide09Minimax } from './Slide09Minimax';
import { Slide10LawOfLargeNumbers } from './Slide10LawOfLargeNumbers';
import { Slide11Kelly } from './Slide11Kelly';
import { Slide12DerivationFlow } from './Slide12DerivationFlow';
import { Slide13Conclusion } from './Slide13Conclusion';
import { Slide14LiveBot } from './Slide14LiveBot';
import { Slide15MonteCarlo } from './Slide15MonteCarlo';

export const PRESENTATION_SLIDES: readonly SlideDefinition[] = [
  {
    id: 1,
    section: 'Einstieg',
    title: 'Spieltheorie am Beispiel von Poker',
    previewFormula: 'E \\to \\text{Bayes} \\to \\text{Nash} \\to \\text{Kelly}',
    steps: 0,
    notes: [
      'Begrüßung: Heute zeigen wir, wie sich scheinbar psychologische Entscheidungen beim Poker exakt mathematisch berechnen lassen.',
      'Die vorgestellten Werkzeuge reichen weit über Kartenspiele hinaus — bis in Wirtschaft, KI und Finanzmärkte.',
    ],
    transition:
      'Bevor wir über Karten reden, klären wir erst einmal kurz: Womit beschäftigt sich die Spieltheorie eigentlich — und warum eignet sich gerade Poker so gut als Beispiel?',
    Component: Slide01Title,
  },
  {
    id: 2,
    section: 'Einstieg · Spieltheorie',
    title: 'Was ist Spieltheorie — und warum Poker?',
    previewFormula: '\\text{Vollst. vs. Unvollst. Info}',
    steps: 3,
    notes: [
      'Spieltheorie untersucht Situationen, in denen mein bestes Verhalten davon abhängt, wie andere entscheiden.',
      'Der entscheidende Unterschied zu Schach: Bei Poker hat man verdeckte Karten — man weiß nicht alles über den Gegner.',
      'Echtes Poker hat aber Millionen möglicher Kombinationen und wäre im LK nicht per Hand lösbar.',
    ],
    transition:
      'Deshalb reduzieren wir echtes Poker auf das kleinste mathematische Modell, in dem verdeckte Karten und Bluffen trotzdem vollständig erhalten bleiben.',
    Component: Slide02GameTheoryIntro,
  },
  {
    id: 3,
    section: 'Unser Rechenmodell',
    title: 'Kuhn-Poker: Regeln & Begriffe',
    previewFormula: 'J < Q < K',
    steps: 3,
    notes: [
      'Harold W. Kuhn hat dieses 3-Karten-Spiel 1950 genau zu diesem Zweck erfunden.',
      'Rechts in der Box die fünf englischen Poker-Begriffe kurz vorlesen und auf Deutsch übersetzen, damit alle sofort folgen können.',
      'Bei nur 3 Karten gibt es genau 6 mögliche Kartenpaare — ideal für exakte Rechnungen an der Tafel oder auf Folien.',
    ],
    transition:
      'Jetzt kennen wir alle Regeln und Begriffe. Um keinen möglichen Spielverlauf zu übersehen, zeichnen wir alle Entscheidungen einmal als Baum auf.',
    Component: Slide03Rules,
  },
  {
    id: 4,
    section: 'Spielmodellierung',
    title: 'Der vollständige Spielbaum',
    previewFormula: '\\pm 1 \\text{ oder } \\pm 2 \\text{ Chips}',
    steps: 3,
    notes: [
      'Schritt 1: Spieler 1 (grün) fängt an mit Check oder Bet; Spieler 2 (gold) reagiert.',
      'Schritt 2: Es gibt insgesamt nur fünf Endknoten — entweder wird aufgegeben (±1 Chip) oder die Karten werden verglichen (±1 oder ±2 Chips).',
    ],
    transition:
      'Wir sehen jetzt alle fünf möglichen Spielausgänge — aber wie entscheidet ein Spieler rational, welcher Zug im Baum langfristig der beste ist?',
    Component: Slide04GameTree,
  },
  {
    id: 5,
    section: 'Prinzip 1 · Erwartungswert',
    title: 'Der Erwartungswert',
    previewFormula: 'E = p_1 g_1 + p_2 g_2 + \\dots',
    steps: 3,
    notes: [
      'Der Erwartungswert misst nicht, ob eine einzelne Runde zufällig klappt, sondern was im langfristigen Schnitt pro Hand herauskommt.',
      'Beispiel rechts Schritt für Schritt durchgehen: Spieler 2 hält die mittlere Karte (Dame), Spieler 1 hat gesetzt.',
    ],
    formulaGuide: [
      'Jeder mögliche Ausgang bekommt ein p (seine Wahrscheinlichkeit) und ein g (wie viele Chips wir dort gewinnen oder verlieren).',
      'Beim Fold verlieren wir sicher unseren 1 Chip Ante: 1 · (−1) = −1.',
      'Nehmen wir naiv 50 % König und 50 % Bube beim Gegner an, gewinnt Call im Schnitt 0 Chips — wäre also viel besser als −1.',
    ],
    transition:
      'Moment — darf Spieler 2 nach einer Bet wirklich noch von 50 % König und 50 % Bube ausgehen, oder hat die Aktion des Gegners unsere Wahrscheinlichkeiten verändert?',
    Component: Slide05ExpectedValue,
  },
  {
    id: 6,
    section: 'Prinzip 2 · Satz von Bayes',
    title: 'Satz von Bayes: Information aus Aktionen',
    previewFormula: 'P(K \\mid \\text{Bet}) = \\tfrac{1}{1+\\alpha}',
    steps: 4,
    notes: [
      'Vor der Bet war es 50/50 — aber ein rationaler Gegner setzt nicht mit allen Karten gleich oft.',
      'Mit dem besten Blatt (König) setzt er immer; mit dem schlechtesten Blatt (Bube) blufft er nur mit einer gewissen Wahrscheinlichkeit α.',
    ],
    formulaGuide: [
      'Links oben zuerst die drei Buchstaben erklären: P(K)=1/2 ist die Startchance vor dem Zug; P(Bet|K)=1 heißt „mit König setzt er sicher“; α ist seine Bluff-Rate mit dem Buben.',
      'Der Bruch beim Satz von Bayes heißt schlicht: (Günstige Fälle) geteilt durch (alle Fälle, in denen überhaupt gesetzt wird).',
      'Weil der Faktor 1/2 in jedem Term steht, kürzt er sich einfach weg — übrig bleibt 1 / (1 + α).',
      'Für den Buben nutzt man die Gegenwahrscheinlichkeit 1 − 1/(1+α): Schreibt man 1 als (1+α)/(1+α), bleibt im Zähler (1+α) − 1 = α, also α / (1+α).',
    ],
    transition:
      'Jetzt wissen wir, wie die Bluff-Rate α die Wahrscheinlichkeit für einen König verschiebt. Die entscheidende Frage lautet also: Wie groß sollte Spieler 1 dieses α genau wählen?',
    Component: Slide06Bayes,
  },
  {
    id: 7,
    section: 'Prinzip 3a · Indifferenzprinzip',
    title: 'Indifferenzprinzip: Warum α* = 1/3?',
    previewFormula: '\\alpha^* = \\tfrac{1}{3}',
    steps: 4,
    notes: [
      'Zuerst die Intuition über die drei Stichpunkte klarmachen: Zu viel bluffen wird bestraft, gar nicht bluffen verschenkt Chips mit dem König.',
      'Der Ausweg heißt Indifferenz: Spieler 1 wählt α genau so, dass Spieler 2 mit der Dame zwischen Call und Fold keinen Unterschied mehr hat.',
    ],
    formulaGuide: [
      'Wir setzen den Erwartungswert von Call gleich dem sicheren Verlust von Fold (−1 Chip).',
      'Beim Call gewinnen wir +2 Chips gegen den Buben (Wahrscheinlichkeit α/(1+α)) und verlieren −2 gegen den König (1/(1+α)).',
      'Mit (1+α) multiplizieren liefert 2α − 2 = −α − 1, also 3α = 1 und damit α* = 1/3.',
      'Eingesetzt in Bayes ergibt das exakt 75 % König und 25 % Bube — also 3 starke Einsätze pro 1 Bluff.',
    ],
    transition:
      'Das erklärt den optimalen Bluff für eine einzelne Stelle. Was entsteht aber, wenn beide Spieler alle ihre Entscheidungen nach diesem Prinzip aufeinander abstimmen?',
    Component: Slide07Indifference,
  },
  {
    id: 8,
    section: 'Prinzip 3b · Nash-Gleichgewicht',
    title: 'Das Nash-Gleichgewicht',
    previewFormula: '\\text{Gemischte Strategien}',
    steps: 3,
    notes: [
      'John Nash hat 1950 gezeigt, dass endliche Spiele wie dieses immer mindestens ein Gleichgewicht besitzen.',
      'Wichtig für die Klasse: Bei „gemischter Strategie“ würfelt man im Prinzip mit festen Wahrscheinlichkeiten (z. B. 1/3 Bluff), damit man nicht durchschaubar ist.',
      'In den Tabellen sieht man: Die gesamte Kuhn-Poker-Lösung passt auf zwei kleine Übersichten.',
    ],
    transition:
      'Im Gleichgewicht will keiner allein abweichen. Aber was passiert, wenn ein extrem starker Gegner unsere Strategie komplett durchschaut und uns gezielt angreifen will?',
    Component: Slide08Nash,
  },
  {
    id: 9,
    section: 'Prinzip 3c · Minimax-Theorem',
    title: 'Das Minimax-Theorem',
    previewFormula: '\\max\\min E = -\\tfrac{1}{18}',
    steps: 3,
    notes: [
      'John von Neumann bewies schon 1928 für Nullsummenspiele: Man kann sich gegen den stärksten denkbaren Gegner optimal absichern.',
      'Die Vergleichstabelle beweist das konkret: Wer nie blufft oder immer blufft, wird gnadenlos ausgenutzt (−2/18 bzw. −5/18).',
      'Nur α* = 1/3 begrenzt den Verlust auf −1/18 — und wechselt man nach jeder Hand die Position, ist das Spiel komplett fair (Wert 0).',
    ],
    formulaGuide: [
      'σ₁ und σ₂ stehen einfach für die gewählten Strategien von Spieler 1 und Spieler 2.',
      '„min“ bedeutet: Der Gegner sucht unsere größte Schwachstelle; „max“ bedeutet: Wir wählen vorher die Strategie, deren schlimmste Schwachstelle möglichst harmlos ist.',
    ],
    transition:
      'Unsere Strategie ist also mathematisch optimal und unangreifbar — aber warum verliert man am Tisch trotzdem immer wieder einzelne Runden?',
    Component: Slide09Minimax,
  },
  {
    id: 10,
    section: 'Prinzip 4 · Gesetz der großen Zahlen',
    title: 'Gesetz der großen Zahlen',
    previewFormula: '\\varnothing_n \\to \\mu',
    steps: 3,
    notes: [
      'Einzelne Hände sind extrem schwankungsanfällig: Die Streuung σ ≈ 1,35 Chips ist rund 24-mal größer als der mittlere Nachteil von 0,056.',
      'An der Tabelle schön zeigen: Nach 10 oder 100 Händen liegt man oft deutlich im Plus — rechnet man nach, braucht man mindestens rund 2.300 Hände, bis der Effekt von 1/18 sicher aus dem Zufallsrauschen herausragt.',
    ],
    formulaGuide: [
      '∅ₙ ist einfach unser eigener Chip-Durchschnitt nach n gespielten Händen; μ ist der theoretische Erwartungswert.',
      'Für die Mindest-Stichprobe setzt man 1,96 · σ / √n < |μ| und löst mit den exakten Brüchen σ = √593/18 und |μ| = 1/18 nach n auf: n ≥ 1,96² · 593 ≈ 2.279 Hände.',
    ],
    transition:
      'Gut, wir haben jetzt also eine mathematisch optimale Strategie mit langfristigem Vorteil — aber wie gehen wir sicher, dass wir nicht schon durch eine einzige schlechte Runde oder Pechsträhne bankrott gehen?',
    Component: Slide10LawOfLargeNumbers,
  },
  {
    id: 11,
    section: 'Ausblick · Kelly-Kriterium',
    title: 'Das Kelly-Kriterium',
    previewFormula: 'f^* = \\max(0, \\tfrac{bp - q}{b})',
    steps: 3,
    notes: [
      'Der Erwartungswert beantwortet nur, ob ein Spiel gut ist — nicht, wie viel Geld wir insgesamt als Reserve (Bankroll) brauchen.',
      'Umstellen liefert die Merkregel B = x / f*: Wer bei einem realistischen Poker-Vorteil (52 %, also f* = 4 %) immer 10 € setzen will, braucht mindestens 250 € Bankroll (25 Einsätze) — mit Half-Kelly 500 €.',
      'Genau diese Formel nutzen professionelle Pokerspieler für ihr Bankroll-Management — und quantitative Fonds an der Börse.',
    ],
    formulaGuide: [
      'p ist unsere Gewinnchance, q = 1 − p die Verlustchance, b die Netto-Quote (Reingewinn je 1 € Einsatz).',
      'Setzt man den gewünschten Einsatz x pro Runde ein, ergibt B = x / f* direkt die benötigte Gesamt-Bankroll (z. B. 10 € / 0,04 = 250 €).',
    ],
    transition:
      'Damit schließt sich der Kreis von der ersten Pokerhand bis zum Kapital-Management. Schauen wir uns die komplette mathematische Kette noch einmal als Flussdiagramm im Zusammenhang an.',
    Component: Slide11Kelly,
  },
  {
    id: 12,
    section: 'Überblick · Herleitungskette',
    title: 'Die mathematische Herleitungskette',
    previewFormula: 'E \\to \\text{Bayes} \\to \\text{Nash} \\to \\text{Kelly}',
    steps: 7,
    notes: [
      'Das Flussdiagramm fasst die gesamte Logik auf einen Blick zusammen: Jedes Prinzip beantwortet genau die offene Frage des vorherigen.',
      'Oben entsteht die Strategie (Erwartungswert → Bayes → Indifferenz), unten ihre Absicherung im Praxiseinsatz (Nash/Minimax → Gesetz d. gr. Zahlen → Kelly).',
    ],
    transition:
      'Damit haben wir das Mini-Modell komplett verstanden. Aber was bedeuten diese Prinzipien nun für echtes Poker — und für Bereiche ganz außerhalb des Spieltisches?',
    Component: Slide12DerivationFlow,
  },
  {
    id: 13,
    section: 'Fazit & Ausblick',
    title: 'Was wir mitnehmen: Über Kuhn-Poker hinaus',
    previewFormula: '\\text{Poker} \\cdot \\text{Wirtschaft} \\cdot \\text{Politik}',
    steps: 3,
    notes: [
      'Drei Brücken schlagen: Erstens zu echtem Poker (Texas Hold’em und moderne KIs wie Pluribus), zweitens zu Wirtschaft/Börse und drittens zu Politik & Verhandlungen.',
      'Abschluss: Spieltheorie ist kein reines Spielzeug — sie liefert Werkzeuge für jede Entscheidung unter Unsicherheit.',
    ],
    transition:
      'Genug Theorie — auf den nächsten beiden Folien könnt ihr alle diese Prinzipien jetzt live am Tisch gegen unseren GTO-Bot und in der 10.000-Hände-Simulation selbst testen!',
    Component: Slide13Conclusion,
  },
  {
    id: 14,
    section: 'Live-Test · Spieltisch',
    title: 'Selbst testen: Gegen den GTO-Bot',
    previewFormula: '\\text{Mensch vs. Nash } (\\alpha^* = \\tfrac{1}{3})',
    steps: 0,
    interactive: true,
    notes: [
      'Freiwillige aus dem Kurs können ein paar Hände live gegen die optimale Gleichgewichts-Strategie spielen.',
      'Rechts im Mathe-Blick sieht man nach jeder Hand direkt, mit welcher Wahrscheinlichkeit der Bot z. B. mit einem Buben geblufft hat — und ob der eigene Zug optimal war.',
    ],
    transition:
      'Ein paar Hände zeigen vor allem Varianz und einzelne Bluffs. Schauen wir uns jetzt auf der letzten Folie im Zeitraffer an, was über 10.000 Hände passiert!',
    Component: Slide14LiveBot,
  },
  {
    id: 15,
    section: 'Live-Test · Simulation',
    title: 'Selbst testen: 10.000-Hände-Simulation',
    previewFormula: 'n = 10.000 \\;\\;(\\text{Monte Carlo})',
    steps: 0,
    interactive: true,
    notes: [
      'Am besten zuerst „Adaptiver Gegner“ wählen und α = 0 % sowie α = 100 % testen: Der Gewinn bricht sofort nach unten ein.',
      'Danach auf „Optimum (α* = 1/3)“ klicken: Die Kurve stabilisiert sich über tausende Hände sauber bei −1/18 — der direkte Beweis für Minimax und das Gesetz der großen Zahlen.',
    ],
    Component: Slide15MonteCarlo,
  },
];
