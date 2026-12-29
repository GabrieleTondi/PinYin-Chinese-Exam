# Pīnyīn Studio — New Concept Chinese 1 (Lezioni 1–14)

Strumento interattivo **100% offline** per la preparazione dell'esame universitario di lingua cinese (**esame 4 gennaio 2027 · 100% Pinyin**), basato esclusivamente sul materiale del corso (`Libro.pdf` Lezioni 1–14, `slides/`, `esercizi/`, `听力.pdf` e `struttura esame.jpg`).

> **Zero chiamate esterne:** nessun Google Fonts né CDN. Audio MP3 madrelingua (2862 clip), immagini del libro/slide e tratti SVG sono tutti salvati in locale.

---

## Per gli studenti — Versione Portatile (100% Offline, **senza Node.js**)

1. Vai nella sezione **Releases** della repository GitHub:
   https://github.com/GabrieleTondi/PinYin-Chinese-Exam/releases
2. Scarica **`PinyinStudio-Portable-Offline.zip`** ed estrailo in una cartella sul PC o su chiavetta USB.
3. Avvia l'app con un doppio clic:
   - **Windows:** doppio clic su **`Avvia.bat`** (usa il micro-server PowerShell integrato, nessun programma da installare).
   - **macOS / Linux:** doppio clic su **`Avvia.command`** (usa Python 3; al primo avvio su Mac: clic destro → *Apri*).
   - Si apre automaticamente su **`http://localhost:5173`** (porta fissa per mantenere stabili i dati).
4. **Salvataggio automatico su `progressi.json`:** ogni progresso (flashcard Ebbinghaus, esercizi, card personalizzate, tratti-guida e flag tutorial) viene salvato automaticamente nel file **`progressi.json`** nella stessa cartella dell'app. Spostando la cartella o copiando `progressi.json` su un altro PC/browser, i progressi vengono ripristinati in automatico.

*(Alternativa online / mobile: puoi anche aprire la versione **GitHub Pages** su `https://gabrieletondi.github.io/PinYin-Chinese-Exam/`, dove il **Service Worker PWA** salva l'app in cache per usarla offline dal telefono.)*

---

## Per chi sviluppa — Avvio da sorgente (`start.ps1` / npm)

```powershell
# Avvio rapido su Windows (controlla Node.js/npm e installa dipendenze se mancanti)
.\start.ps1

# Accesso da telefono sulla stessa rete Wi-Fi / hotspot
.\start.ps1 -Lan

# Anteprima build di produzione con Service Worker offline
.\start.ps1 -Preview

# Verifica integrità dati prima dell'avvio
.\start.ps1 -Verify
```

Se PowerShell blocca script non firmati:
```powershell
powershell -ExecutionPolicy Bypass -File .\start.ps1
```

Comandi npm principali:
```bash
npm install
npm run dev              # Server di sviluppo
npm run verify:data      # Controlla JSON, immagini, tratti SVG e 2862 clip MP3
npm run build            # Build statica in dist/
npm run package:portable # Compila dist/ e genera release/PinyinStudio-Portable-Offline.zip
```

Per pubblicare un nuovo `.zip` portatile su **GitHub Releases**, pusha un tag `v*` (es. `git tag v1.0.0 && git push --tags`) oppure avvia manualmente il workflow **`Release Portable Offline ZIP`** dalla tab **Actions**.

---

## Uso da telefono in Cina (VPN / Firewall / Offline)

1. **Rete locale (`.\start.ps1 -Lan`):** apri dal telefono l'indirizzo `http://192.168.x.x:5173` stampato dallo script. Attiva *Allow LAN / Bypass local network* nella VPN (oppure usa l'hotspot del telefono senza VPN se il Wi-Fi isola i dispositivi).
2. **GitHub Pages + PWA offline:** apri la pagina una prima volta e fai **"Aggiungi alla schermata Home"**. Il Service Worker (`public/sw.js`) mantiene app, audio MP3 e immagini in cache anche senza VPN né connessione.

---

## Struttura del progetto

- `portable/`: template portatile zero-Node (`Avvia.bat`, `Avvia.command`, `LEGGIMI.txt`, `bin/server-win.ps1`, `bin/server-unix.py`).
- `scripts/package-portable.mjs`: genera `release/PinyinStudio-Portable-Offline.zip` (con permessi `0755` per macOS/Linux).
- `.github/workflows/release-portable.yml`: build e pubblicazione automatica dello `.zip` su GitHub Releases.
- `src/data/lessons/unit-00-phonetics.json` e `lesson-01.json` … `lesson-14.json`: un file JSON modulare per lezione.
- `src/data/examSets.ts`: **256 item** (171 sulle 8 sezioni ufficiali `一`–`八` + **70 item** da `esercizi/听力.pdf` Part 1–4 + 15 drill *3 parole nella frase*).
- `docs/exam-items-blueprint.md`: blueprint completo in Markdown dei 186 item principali d'esame.
- `public/photo/textbook/` (42 immagini libro) e `public/photo/slides/` (27 slide uniche).
- `public/audio/`: **2862 clip MP3 madrelingua offline** (`971` testi, 2 voci F `Xiaoxiao`/`Xiaoyi` + 2 voci M `Yunxi`/`Yunyang`, rigenerabili con `scripts/generate-audio.py`).
- `src/data/strokes.json`: tracciati SVG offline generati con `npm run build:strokes`.

---

## Funzionalità principali

- **Tutorial guidato in italiano** al primo avvio del dispositivo (scelta *Procedi* / *Salta*, uscita rapida con **`X`**).
- **5 colori tonali** (1°–4° + neutro) su Pinyin e Hanzi + **tratto-guida mnemonico in SVG** cliccabile.
- **Nuvoletta interattiva** su ogni carattere delle frasi (renderizzata via Portal sopra flashcard e modali: pinyin, tono, EN/IT e audio).
- **4 toggle globali** (`Pinyin`, `Hanzi`, `Toni`, `Traduzione`) rispettati su **tutte** le viste, inclusi esercizi (`七` mostra Pinyin sottolineato quando `Hanzi` è OFF).
- **Audio madrelingua offline bilanciato M / F / 50/50** (`0.75x / 1x`).
- **Flashcard SRS + Curva dell'Oblio di Ebbinghaus ($R(t) = e^{-t/S}$)**: persistenza progressi e mazzo, `Salta già fatte`, categoria **`Tutte le card`**, swipe 1:1, Annulla `[Z]` e creazione card/categorie personalizzate.
- **8 sezioni ufficiali d'esame (`一`–`八`)** multi-set + **Esercitazione Listening (`听力.pdf` · Part 1–4)** (`听1` Vero/Falso, `听2` numeri e toni puri, `听3` dialoghi `女/男`, `听4` con opzione `不知道`) + esercizi libro/workbook.
- **Backup JSON** dal pannello **Dati** (in modalità portatile si affianca al salvataggio automatico su `progressi.json`).
