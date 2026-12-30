#!/bin/bash
# Las voces del cuento: recorta los silencios, iguala el volumen y las deja en datos/voz-viejo-v1.mp3 … v8.mp3 (mono, 24 kHz, 48 kbit/s). La que no esté, se salta.
# Uso: voces.sh <carpeta con v1_1.wav, viejo_1.wav (es la v3), …> [toma: 1 o 2]
D="$(cd "$(dirname "$0")/../../datos" && pwd)"; T="${2:-1}"
for i in 1 2 3 4 5 6 7 8; do f="$1/v${i}_$T.wav"; [ $i = 3 ] && [ ! -f "$f" ] && f="$1/viejo_$T.wav"; [ -f "$f" ] || { echo "falta v$i"; continue; }
 C="silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.05"; ffmpeg -y -loglevel error -i "$f" -af "$C,areverse,$C,areverse,loudnorm=I=-18:TP=-2:LRA=9,apad=pad_dur=0.12" -ac 1 -ar 24000 -b:a 48k "$D/voz-viejo-v$i.mp3" && echo "v$i $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$D/voz-viejo-v$i.mp3")s"; done
