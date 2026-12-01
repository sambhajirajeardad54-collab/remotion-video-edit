#!/usr/bin/env bash
# Render a composition as the final MP4 into out/final-video/ and verify it.
# Usage: scripts/workflow/render-final.sh <CompositionId> <project-name> [size]
#   size is only the label in the file name: 1080x1920 (default, Reels/Shorts)
#   or 1920x1080 for 16:9 compositions.
# Output: out/final-video/YYYY-MM-DD_<project-name>_<size>.mp4 (never overwrites)
set -euo pipefail
ID="$1"; NAME="$2"; SIZE="${3:-1080x1920}"
OUTF="out/final-video/$(date +%F)_${NAME}_${SIZE}.mp4"
[ -e "$OUTF" ] && { echo "Refusing to overwrite $OUTF (rename or delete it first)" >&2; exit 1; }
mkdir -p out/final-video
BROWSER=""; [ -x /opt/pw-browsers/chromium ] && BROWSER="--browser-executable=/opt/pw-browsers/chromium"
npx remotion render "$ID" "$OUTF" --codec=h264 --crf=16 --x264-preset=slow \
  --pixel-format=yuv420p --image-format=jpeg --jpeg-quality=95 \
  --audio-codec=aac --audio-bitrate=320k $BROWSER
echo "== verify"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate:format=duration,size -of compact "$OUTF"
ffmpeg -v error -i "$OUTF" -f null - && echo "full decode: OK"
if ffprobe -v error -select_streams a -show_entries stream=codec_type -of csv=p=0 "$OUTF" | grep -q audio; then
  ffmpeg -i "$OUTF" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I:|Peak:)" || true
else
  echo "no audio track (silent composition)"
fi
ffmpeg -i "$OUTF" -vf "blackdetect=d=0.1:pix_th=0.05" -an -f null - 2>&1 | grep -q black_start && echo "WARNING: black frames found" || echo "no black frames"
echo "Final video: $OUTF"
