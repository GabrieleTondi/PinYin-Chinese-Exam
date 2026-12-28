# Pīnyīn Studio — New Concept Chinese 1 (Lezioni 1–14)

Strumento interattivo locale/mobile per la preparazione dell'esame universitario di lingua cinese (**esame 4 gennaio 2027 · 100% Pinyin**), basato esclusivamente sul materiale del corso (`Libro.pdf` Lezioni 1–14, `slides/`, `esercizi/` e `struttura esame.jpg`).

## Avvio in locale (PC)

```bash
cd studio-cinese
npm install
npm run dev
```

Apri l'indirizzo mostrato nel terminale (di solito `http://localhost:5173`).

## Uso da telefono (stessa rete Wi-Fi)

```bash
cd studio-cinese
npm run dev:host
```

Apri dal telefono l'indirizzo `Network` (es. `http://192.168.1.xx:5173`) mostrato da Vite.

## Pubblicazione gratuita su GitHub Pages (usabile ovunque dal telefono)

1. Carica la cartella `studio-cinese/` come repository su GitHub (branch `main`).
2. Vai su **Settings → Pages → Source: GitHub Actions**.
3. Il workflow incluso in `.github/workflows/deploy.yml` pubblica automaticamente la build statica ad ogni push su `main`.
4. Sul telefono puoi fare **"Aggiungi alla schermata Home"** per usarla come app.

## Backup e sincronizzazione PC ↔ Telefono

I progressi SRS, le flashcard personalizzate, le categorie create e i tratti-guida salvati restano in `localStorage`. Clicca l'icona del database nella barra in alto per:
- **Esportare** un backup `.json`
- **Importarlo** sull'altro dispositivo
- **Azzerare** selettivamente solo progressi o tutto.

## Struttura e aggiunta di nuove lezioni

- `src/data/lessons/unit-00-phonetics.json` e `lesson-01.json` … `lesson-14.json`: un file JSON modulare per ogni lezione.
- `public/photo/textbook/`: 42 illustrazioni ritagliate dalle Lezioni 7–14 di *New Concept Chinese 1*.
- `public/photo/slides/`: 27 slide uniche di riferimento della professoressa.
- `src/data/strokes.json`: tracciati SVG offline generati con `npm run build:strokes`.
- `npm run verify:data`: controlla integrità JSON, immagini e copertura tratti/dizionario caratteri.

## Funzionalità principali

- **5 colori tonali** (1°–4° + neutro) su Pinyin e Hanzi + **tratto-guida mnemonico in SVG** selezionabile cliccando il singolo tratto.
- **Nuvoletta interattiva** su ogni carattere delle frasi (clic/tap per pinyin, tono, significato EN/IT e audio).
- **Audio bilanciato Maschile / Femminile / Alternato 50/50** con velocità `0.75x / 1x` (Web Speech API `zh-CN`).
- **Mappa lessicale + Flashcard SRS** (4 pulsanti, campi semantici e creazione card personalizzate con input `ni3 → nǐ`, `lv4 → lǜ`).
- **Tutte le 8 sezioni ufficiali d'esame (`一`–`八`)** più esercizi di libro e workbook.
- **Palestra Toni & Fonetica**: discriminazione tono/posizione accento, riconoscimento 3 parole nella frase, matrice toni 4×5 e tabelle Slide 1–8.
