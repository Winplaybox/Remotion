#!/usr/bin/env bash
# Usage: engines/trend-kyun-hai/make.sh <episode> [still]   -> $TKH_WORK/out/<episode>.mp4 (default /tmp/tkh)
# Shares kit.py, voice.py and audio.py with engines/science-cutaway.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd); W=${TKH_WORK:-/tmp/tkh}; mkdir -p "$W/out"; cp "$here"/../science-cutaway/{kit,voice,audio}.py "$here"/*.py "$here"/episodes/*.py "$W/"; cd "$W"
R=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
[ -f kokoro-v1.0.onnx ] || curl -fsSL -o kokoro-v1.0.onnx $R/kokoro-v1.0.onnx
[ -f voices-v1.0.bin ] || curl -fsSL -o voices-v1.0.bin $R/voices-v1.0.bin
[ -f Mukta.ttf ] || curl -fsSL -o Mukta.ttf https://raw.githubusercontent.com/google/fonts/main/ofl/mukta/Mukta-ExtraBold.ttf
python3 say.py "$1"
if [ "${2:-}" = still ]; then python3 "$1.py" still; exit; fi
python3 "$1.py"; python3 sound.py "$1"
ffmpeg -y -loglevel error -i "$1_v.mp4" -i "$1_mix.wav" -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=9 -ar 48000 -c:a aac -b:a 160k -shortest -movflags +faststart "out/$1.mp4"
echo "$W/out/$1.mp4"
