# Pīnyīn Studio — New Concept Chinese 1 (Lezioni 1–14)

Strumento interattivo **100% offline** per la preparazione dell'esame universitario di lingua cinese (**esame 4 gennaio 2027 · 100% Pinyin**), basato esclusivamente sul materiale del corso (`Libro.pdf` Lezioni 1–14, `slides/`, `esercizi/` e `struttura esame.jpg`).

> **Zero chiamate esterne:** l'app non usa Google Fonts né CDN esterni. Audio MP3 madrelingua, immagini del libro/slide e tratti SVG sono tutti salvati in locale nel repository e gestiti anche da un **Service Worker PWA** per l'uso completamente offline.

## Avvio rapido su Windows (`start.ps1`)

Lo script [start.ps1](./start.ps1) controlla automaticamente **Node.js**, **npm** e le **dipendenze** (eseguendo `npm install` solo se mancanti o obsolete), poi avvia il browser:

```powershell
# Avvio standard (PC)
.\start.ps1

# Avvio accessibile anche da telefono (stessa rete Wi-Fi o hotspot)
.\start.ps1 -Lan

# Avvio della build di produzione con Service Worker offline attivo
.\start.ps1 -Preview

# Verifica integrità dati prima di avviare
.\start.ps1 -Verify

# Solo controllo ambiente/dipendenze senza avviare il server
.\start.ps1 -CheckOnly
```

Se PowerShell blocca l'esecuzione degli script non firmati, usa:

```powershell
powershell -ExecutionPolicy Bypass -File .\start.ps1
```

## Avvio manuale (qualsiasi sistema operativo)

```bash
cd studio-cinese
npm install
npm run dev        # PC: http://localhost:5173
npm run dev:host   # Rete locale / telefono
npm run build      # Build statica in dist/
npm run preview    # Anteprima produzione con Service Worker offline
```

## Uso da telefono in Cina (VPN / Firewall / Offline)

1. **Rete locale (`.\start.ps1 -Lan`):**
   - Apri dal telefono uno degli indirizzi `http://192.168.x.x:5173` stampati dallo script.
   - Se hai una **VPN attiva**, abilita *Allow LAN / Bypass local network* (oppure spegnila su PC e telefono mentre usi la rete locale).
   - Se il Wi-Fi di campus/hotel isola i dispositivi tra loro, collega il PC all'**hotspot del telefono** (senza VPN).
   - Se Windows Defender Firewall blocca la porta `5173`, consenti Node.js sulla rete privata.
2. **GitHub Pages (usabile ovunque + PWA offline):**
   - Pubblicata su: `https://gabrieletondi.github.io/PinYin-Chinese-Exam/`
   - Dopo aver attivato **Settings → Pages → Source: GitHub Actions** su GitHub, il workflow `.github/workflows/deploy.yml` pubblica automaticamente la build ad ogni push su `main`.
   - Sul telefono apri la pagina una prima volta (eventualmente con VPN se `*.github.io` è filtrato) e fai **"Aggiungi alla schermata Home"**: il Service Worker (`public/sw.js`) salva app, audio MP3 e immagini nella cache locale per continuare a studiare **senza connessione e senza VPN**.

## Backup e sincronizzazione PC ↔ Telefono

I progressi SRS/Ebbinghaus, l'ultimo mazzo selezionato, le flashcard personalizzate, le categorie create e i tratti-guida salvati restano in `localStorage`. Clicca l'icona del database (**Dati**) nella barra in alto per:
- **Esportare** un backup `.json`
- **Importarlo** sull'altro dispositivo
- **Rivedere il tutorial** iniziale in italiano
- **Azzerare** selettivamente solo progressi o tutto.

## Struttura del progetto

- `src/data/lessons/unit-00-phonetics.json` e `lesson-01.json` … `lesson-14.json`: un file JSON modulare per ogni lezione.
- `src/data/examSets.ts`: **256 item** (171 sulle 8 sezioni ufficiali `一`–`八` con multi-set + **70 item** da `esercizi/听力.pdf` Part 1–4 + 15 drill *3 parole nella frase*).
- `docs/exam-items-blueprint.md`: blueprint completo in Markdown con tutti i testi, pinyin, toni, distrattori e soluzioni dei 186 item.
- `public/photo/textbook/`: 42 illustrazioni ritagliate dalle Lezioni 7–14 di *New Concept Chinese 1*.
- `public/photo/slides/`: 27 slide uniche di riferimento della professoressa.
- `public/audio/`: **2532 clip MP3 madrelingua offline** (`886` testi, 2 voci femminili `Xiaoxiao`/`Xiaoyi` + 2 voci maschili `Yunxi`/`Yunyang`, rigenerabili con `scripts/generate-audio.py`).
- `public/sw.js`: Service Worker PWA per cache e funzionamento 100% offline.
- `src/data/strokes.json`: tracciati SVG offline generati con `npm run build:strokes`.
- `npm run verify:data`: controlla integrità JSON, immagini, copertura tratti/dizionario caratteri e presenza di tutti i file MP3.

## Funzionalità principali

- **Tutorial guidato in italiano** al primo avvio del dispositivo (con scelta *Procedi* / *Salta*, uscita rapida con **`X`** e flag persistente).
- **5 colori tonali** (1°–4° + neutro) su Pinyin e Hanzi + **tratto-guida mnemonico in SVG** selezionabile cliccando il singolo tratto.
- **Nuvoletta interattiva** su ogni carattere delle frasi (renderizzata via Portal sopra flashcard e modali: clic/tap per pinyin, tono, significato EN/IT e audio).
- **Audio madrelingua offline bilanciato Maschile / Femminile / Alternato 50/50** con velocità `0.75x / 1x`.
- **Flashcard SRS con Curva dell'Oblio di Ebbinghaus ($R(t) = e^{-t/S}$)**:
  - Persistenza dei progressi e del mazzo selezionato (non riparte mai da capo).
  - Coda automatica ordinata per ritenzione (`Da ripassare ora`, `Nuove`, `In memoria`), toggle `Salta già fatte` e badge di memoria % su ogni card.
  - Categoria **`Tutte le card`** per ripassare l'intero programma oltre a campi semantici, lezioni e mazzi rapidi.
  - Gesture **swipe 1:1**, **Annulla `[Z]`**, scorciatoie (`Spazio`, `1–4`, `R`) e creazione di card/categorie personalizzate (`ni3 → nǐ`, `lv4 → lǜ`).
- **Tutte le 8 sezioni ufficiali d'esame (`一`–`八`)** espandibili multi-set (`24 + 25 + 20 + 22 + 20 + 20 + 20 + 20` item) più esercizi di libro e workbook.
- **Esercitazione Listening (`听力.pdf` · Part 1–4)**: +70 item dedicati con Vero/Falso su immagine (`听1`), numeri (`44/14/40`) e toni puri (`zhì/zhí/zhī`) (`听2`), abbinamento 5 dialoghi `女/男` (`听3`, 3 set) e frasi con domanda e opzione trappola `不知道` (`听4`).
- **Palestra Toni & Fonetica**: discriminazione tono/posizione accento, riconoscimento **3 parole nella frase** (15 frasi), matrice toni 4×5 e tabelle Slide 1–8.
