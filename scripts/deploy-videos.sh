#!/usr/bin/env bash
# Push git-ignored videos/posters to the server and rebuild the container.
#
# Usage:
#   DEPLOY_HOST=1.2.3.4 ./scripts/deploy-videos.sh
#
# Optional env vars:
#   DEPLOY_USER  (default: root)
#   DEPLOY_PATH  (default: /root/portfolio)
#   DEPLOY_PORT  (default: 22)
#   DEPLOY_KEY   (default: ~/.ssh/Nexapro.pem)

set -euo pipefail

HOST="${DEPLOY_HOST:?Set DEPLOY_HOST to the server IP or hostname}"
USER="${DEPLOY_USER:-root}"
REMOTE="${DEPLOY_PATH:-/root/portfolio}"
PORT="${DEPLOY_PORT:-22}"
KEY="${DEPLOY_KEY:-$HOME/.ssh/Nexapro.pem}"

if [[ ! -f "$KEY" ]]; then
  echo "SSH key not found: $KEY" >&2
  exit 1
fi

SSH_CMD=(ssh -i "$KEY" -p "$PORT" -o StrictHostKeyChecking=accept-new)
RSYNC_SSH="ssh -i $KEY -p $PORT -o StrictHostKeyChecking=accept-new"

echo "→ Uploading videos..."
rsync -avz --progress -e "$RSYNC_SSH" public/videos/ "$USER@$HOST:$REMOTE/public/videos/"

echo "→ Uploading videos2..."
rsync -avz --progress -e "$RSYNC_SSH" public/videos2/ "$USER@$HOST:$REMOTE/public/videos2/"

echo "→ Uploading posters..."
rsync -avz --progress -e "$RSYNC_SSH" public/posters/ "$USER@$HOST:$REMOTE/public/posters/"

echo "→ Rebuilding container..."
"${SSH_CMD[@]}" "$USER@$HOST" "cd '$REMOTE' && docker compose up -d --build"

echo "✓ Done. Videos are live."
