#!/usr/bin/env bash
# STEP 2 - run in the WORKSPACE box (ffmpeg lives here).
#
# Converts the generated WAVs to small mono mp3s and prints the total size added.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p public/audio/tips
for wav in /tmp/tips-audio/*.wav; do
  [ -e "$wav" ] || continue
  name=$(basename "$wav" .wav)
  ffmpeg -y -loglevel error -i "$wav" -ac 1 -ar 24000 -b:a 40k "public/audio/tips/${name}.mp3"
done
echo "files: $(ls public/audio/tips | wc -l)"
du -sh public/audio/tips
echo "largest file: $(ls -S public/audio/tips | head -1)"
ls -lS public/audio/tips | head -3
