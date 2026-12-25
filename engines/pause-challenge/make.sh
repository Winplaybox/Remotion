#!/usr/bin/env bash
# Usage: make.sh <scene> still   -> contact sheet     make.sh <scene>   -> $PC_WORK/out/<scene>.mp4 and <scene>-ig.mp4 (<3.7 MB)
set -euo pipefail
cd "$(dirname "$0")"; export PC_WORK=${PC_WORK:-/tmp/pc}; mkdir -p "$PC_WORK/out"
get(){ [ -f "$1" ] || curl -fsSL -o "$1" "$2"; }
get LilitaOne-Regular.ttf https://raw.githubusercontent.com/google/fonts/main/ofl/lilitaone/LilitaOne-Regular.ttf
if [ "${2:-}" = still ]; then python3 pc.py "$1" still; exit; fi
R=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
get "$PC_WORK/kokoro-v1.0.onnx" $R/kokoro-v1.0.onnx; get "$PC_WORK/voices-v1.0.bin" $R/voices-v1.0.bin
python3 pc.py "$1"; python3 sound.py "$1"; o="$PC_WORK/out/$1"
ffmpeg -y -loglevel error -i "$1_v.mp4" -i "$1_mix.wav" -c:v copy -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:a aac -b:a 160k -movflags +faststart "$o.mp4"
cp "$1_win.png" "$o-win.png"
s=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$o.mp4"); k=$(python3 -c "print(int(min(6000,28000/$s-100)))")
for p in 1 2; do ffmpeg -y -loglevel error -i "$o.mp4" -c:v libx264 -preset slow -b:v ${k}k -pass $p -passlogfile "$PC_WORK/$1" -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart $([ $p = 1 ] && echo "-f mp4 /dev/null" || echo "$o-ig.mp4"); done
ls -la "$o"*.mp4
