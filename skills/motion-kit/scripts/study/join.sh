#!/usr/bin/env bash
# Join section renders of a clone into one file, compare it with the reference and make the side by side.
# Usage: bash join.sh <out_dir> <render1.mp4> <render2.mp4> ...    (needs MOTION_REF; frame rate taken from the reference)
set -e
OUT=$1; shift; mkdir -p "$OUT"; L=$OUT/list.txt; : > "$L"
for f in "$@"; do echo "file '$(cd "$(dirname "$f")"; pwd)/$(basename "$f")'" >> "$L"; done
R=$(ffprobe -v error -select_streams v -show_entries stream=r_frame_rate -of csv=p=0 "$MOTION_REF")
nice ffmpeg -y -loglevel error -f concat -safe 0 -i "$L" -c:v libx264 -crf 12 -preset medium -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -r $R "$OUT/clone.mp4"
echo "frames: $(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 "$OUT/clone.mp4")"
HERE=$(dirname "$0"); nice ${MOTION_PY:-python3} "$HERE/cmp.py" "$OUT/clone.mp4" 0 "$OUT/all" | head -1
nice ffmpeg -y -loglevel error -i "$MOTION_REF" -i "$OUT/clone.mp4" -filter_complex "[0:v]scale=960:540[a];[1:v]scale=960:540[b];[a][b]hstack" -c:v libx264 -crf 18 -pix_fmt yuv420p "$OUT/side-by-side.mp4"
echo "wrote $OUT/clone.mp4 and $OUT/side-by-side.mp4"
