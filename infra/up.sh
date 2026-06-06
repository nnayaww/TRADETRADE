#!/usr/bin/env bash
# Start local infra (PostgreSQL + Redis). Works with Podman or Docker.
set -euo pipefail
cd "$(dirname "$0")"

ensure_podman_socket() {
  if ! command -v podman >/dev/null 2>&1; then
    return 0
  fi
  local sock="${XDG_RUNTIME_DIR:-/run/user/$(id -u)}/podman/podman.sock"
  if [[ -S "$sock" ]]; then
    return 0
  fi
  if command -v systemctl >/dev/null 2>&1; then
    echo "Starting podman.socket (user)..."
    systemctl --user start podman.socket
  fi
}

run_compose() {
  if command -v podman >/dev/null 2>&1 && podman compose version >/dev/null 2>&1; then
    podman compose "$@"
  elif command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1; then
    docker compose "$@"
  else
    echo "Error: install Podman or Docker with Compose support." >&2
    exit 1
  fi
}

ensure_podman_socket
run_compose up -d

echo ""
echo "Waiting for PostgreSQL on localhost:5433..."
for _ in $(seq 1 30); do
  if command -v pg_isready >/dev/null 2>&1 && pg_isready -h localhost -p 5433 -U postgres >/dev/null 2>&1; then
    echo "PostgreSQL is ready."
    run_compose ps
    exit 0
  fi
  sleep 1
done

echo "Warning: PostgreSQL did not become ready in time. Check: $(basename "$0") logs" >&2
run_compose ps
exit 1
