# Kuhn-Poker GTO — Spieltheorie & Nash-Gleichgewicht

Interaktive Web-App für eine Mathematik-Präsentation zur **Spieltheorie am Beispiel von Kuhn-Poker** (Harold W. Kuhn, 1950).

## Funktionen

1. **Mensch vs. Bot (Spieltisch)**
   - Spielt gegen einen mathematisch exakten **GTO-Bot** im Nash-Gleichgewicht (Standard $\alpha = \frac{1}{6}$).
   - Automatischer Positionswechsel (Spieler 1 / Spieler 2), damit der Positionsvorteil von $\pm\frac{1}{18}$ ausgeglichen wird (fairer Spielwert = $0$).
   - Zuschaltbarer **Mathe-Blick**: Zeigt nach jeder Hand die exakten GTO-Wahrscheinlichkeiten des Bots und bewertet die eigenen Entscheidungen gegen GTO (Optimal / Indifferenzpunkt / EV-Verlust).
2. **Simulation**
   - **Duell-Simulation**: GTO-Bot (mit $\alpha$-Regler von $0$ bis $\frac{1}{3}$) gegen 5 Gegnertypen (*Hyper-Aggressiver Bluffer*, *Extrem Passiv*, *Calling Station*, *Zufallsspieler*, *GTO-Spiegel*) oder einen **Eigenen Gegner** per Regler. Vergleicht empirische Monte-Carlo-Verläufe mit dem **exakten analytischen Erwartungswert** sowie der **Best-Response-Strategie (Exploitative)**.
   - **Minimax-Matrix**: Exakte Auszahlungsmatrix („Jeder gegen Jeden“) mit Worst-Case-Spalte gegen die mathematische Best Response – zeigt unmittelbar das Minimax-Theorem ($\max \min E = 0{,}000$ nur für GTO).
3. **Regeln & Mathe**
   - Spielregeln, vollständiger Spielbaum (SVG), interaktive Nash-Gleichgewichts-Tabelle mit Live-$\alpha$-Formeln sowie Indifferenzprinzip (3:1 Value-zu-Bluff-Verhältnis).

## Lokal starten

```bash
npm install
npm run dev
```

Produktions-Build erstellen:

```bash
npm run build
```

Mathematik-Tests ausführen:

```bash
bun test src/engine/kuhn.test.ts
```

## GitHub Pages Deployment

Das Repository enthält bereits einen fertigen GitHub-Actions-Workflow (`.github/workflows/deploy.yml`). Sobald GitHub Pages in den Repository-Einstellungen unter **Settings → Pages → Source: GitHub Actions** aktiviert ist, wird die App bei jedem Push auf `main` automatisch veröffentlicht.
