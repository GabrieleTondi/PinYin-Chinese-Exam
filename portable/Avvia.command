#!/bin/sh
cd "$(dirname "$0")" || exit 1
if command -v python3 >/dev/null 2>&1; then
    exec python3 ./bin/server-unix.py
elif command -v python >/dev/null 2>&1; then
    exec python ./bin/server-unix.py
else
    echo "[ERRORE] Python 3 non trovato. Su macOS/Linux installa Python 3 per avviare Pinyin Studio."
    printf "Premi Invio per chiudere..."
    read -r _
    exit 1
fi
