#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

if command -v podman >/dev/null 2>&1 && podman compose version >/dev/null 2>&1; then
  podman compose down
elif command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; then
  docker compose down
else
  echo "Error: install Podman or Docker with Compose support." >&2
  exit 1
fi
