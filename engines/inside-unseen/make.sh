#!/usr/bin/env bash
# engines/inside-unseen/make.sh <episode> still t1 t2 ...  -> contact sheet <work>/<episode>_sheet.jpg (look at it first)
# engines/inside-unseen/make.sh <episode>                   -> <work>/<episode>.mp4 and <episode>-ig.mp4 (about 12 to 25 min; run it in the background with nohup)
# Work folder: $ITU_WORK (default /home/claude/itu-work). Needs ffmpeg, python3, node, playwright's Chromium.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd); W=${ITU_WORK:-/home/claude/itu-work}; mkdir -p "$W/episodes"; cp "$here"/*.{js,py,sh} "$W/"; cp "$here"/episodes/*.js "$W/episodes/"; cd "$W"
R=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
[ -d node_modules/three ] || { npm init -y >/dev/null; npm i three@0.188.0 @fontsource/saira-condensed >/dev/null; }
python3 -c "import kokoro_onnx,soundfile,scipy,PIL,playwright" 2>/dev/null || pip install --break-system-packages -q kokoro-onnx soundfile scipy pillow playwright
[ -f kokoro-v1.0.onnx ] || curl -fsSLO $R/kokoro-v1.0.onnx; [ -f voices-v1.0.bin ] || curl -fsSLO $R/voices-v1.0.bin
n=$1; python3 voice.py "$n"
if [ "${2:-}" = still ]; then shift; python3 render.py "$n" "$@"; exit; fi
python3 render.py "$n"; python3 audio.py "$n"; bash mux.sh "$n"
