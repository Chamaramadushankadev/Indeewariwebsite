#!/usr/bin/env bash
# ============================================================================
# compress-videos.sh — turn raw footage into light, web-ready 480p clips
# ----------------------------------------------------------------------------
# Requirements: ffmpeg + ffprobe (brew install ffmpeg)
#
# Basic usage:
#   ./scripts/compress-videos.sh                    # process everything in raw-videos/
#   ./scripts/compress-videos.sh raw-videos/ad.mp4  # process specific file(s)
#
# What it does, for each video:
#   - caps resolution at 480p (portrait stays portrait, landscape stays landscape)
#   - encodes H.264 MP4 with a two-pass target so the file lands near TARGET_MB
#   - strips metadata, adds fast-start for instant web playback
#   - generates a matching JPG poster thumbnail
#
# Outputs:
#   public/videos/<name>.mp4
#   public/posters/<name>.jpg
#
# Tweak with environment variables:
#   TARGET_MB=2.5 AUDIO_KBPS=96 ./scripts/compress-videos.sh
#   SRC_DIR=raw-videos OUT_DIR=public/videos POSTER_DIR=public/posters ...
# ============================================================================
set -euo pipefail

SRC_DIR="${SRC_DIR:-raw-videos}"
OUT_DIR="${OUT_DIR:-public/videos}"
POSTER_DIR="${POSTER_DIR:-public/posters}"
TARGET_MB="${TARGET_MB:-2.5}"       # aim for this size per clip (2-3 MB)
AUDIO_KBPS="${AUDIO_KBPS:-96}"      # AAC audio bitrate
PRESET="${PRESET:-medium}"          # x264 speed/quality tradeoff
POSTER_TIME="${POSTER_TIME:-1}"     # seconds into the clip for the thumbnail

VIDEO_EXTS="mp4 mov m4v mkv avi webm mpg mpeg"

die() { printf '\033[31mError:\033[0m %s\n' "$*" >&2; exit 1; }
info() { printf '\033[36m•\033[0m %s\n' "$*"; }
ok() { printf '\033[32m✓\033[0m %s\n' "$*"; }

command -v ffmpeg >/dev/null 2>&1 || die "ffmpeg not found. Install it with: brew install ffmpeg"
command -v ffprobe >/dev/null 2>&1 || die "ffprobe not found. Install it with: brew install ffmpeg"
command -v awk >/dev/null 2>&1 || die "awk not found."

mkdir -p "$SRC_DIR" "$OUT_DIR" "$POSTER_DIR"

file_size() {
  if stat -f%z "$1" >/dev/null 2>&1; then
    stat -f%z "$1"
  else
    stat -c%s "$1"
  fi
}

human_size() {
  awk -v b="$(file_size "$1")" 'BEGIN{ if (b>=1048576) printf "%.2f MB", b/1048576; else printf "%.0f KB", b/1024 }'
}

slugify() {
  basename "$1" | sed 's/\.[^.]*$//' \
    | tr '[:upper:]' '[:lower:]' \
    | sed 's/[^a-z0-9_-]/-/g; s/--*/-/g; s/^-//; s/-$//'
}

process_one() {
  local src="$1"

  [ -f "$src" ] || { printf '\033[33mSkip:\033[0m %s (not a file)\n' "$src"; return; }

  local name out poster tmp passlog dur w h video_kbps orient overlay
  name="$(slugify "$src")"
  out="$OUT_DIR/${name}.mp4"
  poster="$POSTER_DIR/${name}.jpg"
  tmp="$OUT_DIR/.${name}.tmp.mp4"
  passlog="/tmp/cm-pass-${name}-$$"

  # ----- probe -------------------------------------------------------------
  local probe
  probe="$(ffprobe -v error -select_streams v:0 \
    -show_entries stream=width,height -of csv=s=x:p=0 "$src" 2>/dev/null || true)"
  [ -n "$probe" ] || { printf '\033[33mSkip:\033[0m %s (no video stream)\n' "$src"; return; }
  w="${probe%x*}"
  h="${probe#*x}"

  dur="$(ffprobe -v error -show_entries format=duration -of default=nk=1:nw=1 "$src" 2>/dev/null || true)"
  dur="${dur:-0}"
  awk -v d="$dur" 'BEGIN{exit !(d>0)}' || { printf '\033[33mSkip:\033[0m %s (unknown duration)\n' "$src"; return; }

  # ----- pick scale --------------------------------------------------------
  if [ "$h" -ge "$w" ]; then
    # Vertical / square: cap the width at 480px
    overlay="scale='min(480,iw)':-2"
    orient="vertical"
  else
    # Landscape: cap the height at 480px
    overlay="scale=-2:'min(480,ih)'"
    orient="landscape"
  fi

  # ----- work out bitrates to hit the size target --------------------------
  # 1 MB = 8192 kilobits. Reserve ~5% for container overhead.
  local rates
  rates="$(awk -v mb="$TARGET_MB" -v d="$dur" -v a="$AUDIO_KBPS" 'BEGIN{
    total = (mb * 8192) / d;
    v = (total - a) * 0.95;
    if (v < 1) v = 1;
    printf "%d %d", v, a;
  }')"
  video_kbps="${rates% *}"
  AUDIO_KBPS="${rates#* }"

  printf '\n\033[1m%s\033[0m\n' "$src"
  info "${w}x${h} → 480p ${orient} · $(awk -v d="$dur" 'BEGIN{printf "%.1fs", d}') · target ${TARGET_MB} MB"
  if [ "$video_kbps" -lt 250 ]; then
    printf '\033[33m  ! Long clip: 480p at %skbps will look soft. Trim it or raise TARGET_MB.\033[0m\n' "$video_kbps"
  fi

  # ----- poster ------------------------------------------------------------
  local seek="$POSTER_TIME"
  awk -v t="$seek" -v d="$dur" 'BEGIN{exit !(t>=d)}' && seek="$(awk -v d="$dur" 'BEGIN{print d/4}')"
  ffmpeg -hide_banner -loglevel error -y -ss "$seek" -i "$src" -frames:v 1 \
    -vf "$overlay" -q:v 3 "$poster"
  ok "Poster → $poster ($(human_size "$poster"))"

  # ----- two-pass encode ---------------------------------------------------
  info "Pass 1/2…"
  ffmpeg -hide_banner -loglevel error -y -i "$src" \
    -vf "$overlay" \
    -c:v libx264 -preset "$PRESET" \
    -b:v "${video_kbps}k" -maxrate "$((video_kbps * 3 / 2))k" -bufsize "$((video_kbps * 2))k" \
    -pix_fmt yuv420p -profile:v high -level 3.1 \
    -pass 1 -passlogfile "$passlog" -an -f mp4 /dev/null

  info "Pass 2/2…"
  ffmpeg -hide_banner -loglevel error -y -i "$src" \
    -vf "$overlay" \
    -c:v libx264 -preset "$PRESET" \
    -b:v "${video_kbps}k" -maxrate "$((video_kbps * 3 / 2))k" -bufsize "$((video_kbps * 2))k" \
    -pix_fmt yuv420p -profile:v high -level 3.1 \
    -pass 2 -passlogfile "$passlog" \
    -map_metadata -1 -c:a aac -b:a "${AUDIO_KBPS}k" -ac 2 -ar 44100 \
    -movflags +faststart "$tmp"

  mv "$tmp" "$out"
  rm -f "${passlog}"* 2>/dev/null || true

  ok "Video → $out ($(human_size "$out"))"
  printf '  Reference in src/data/videos.js:\n'
  printf "    poster: '/posters/%s.jpg'\n" "$name"
  printf "    src:    '/videos/%s.mp4'\n\n" "$name"
}

if [ "${1:-}" = "-h" ] || [ "${1:-}" = "--help" ]; then
  sed -n '2,35p' "$0"
  exit 0
fi

if [ "$#" -gt 0 ]; then
  for f in "$@"; do process_one "$f"; done
else
  found=0
  while IFS= read -r -d '' f; do
    found=1
    process_one "$f"
  done < <(find "$SRC_DIR" -maxdepth 1 -type f \
    \( -iname '*.mp4' -o -iname '*.mov' -o -iname '*.m4v' -o -iname '*.mkv' \
    -o -iname '*.avi' -o -iname '*.webm' -o -iname '*.mpg' -o -iname '*.mpeg' \) -print0)

  if [ "$found" -eq 0 ]; then
    printf 'No videos found in %s/.\n' "$SRC_DIR"
    printf 'Drop your source clips there, or pass file paths directly.\n'
  fi
fi
