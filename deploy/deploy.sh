#!/bin/sh
# Runs on the server, and is the only command GitHub's key may use.
# The image digest comes as the SSH command, and a short-lived registry token on stdin.
set -eu
image=ghcr.io/aluna0001/mystical-portal
digest=${SSH_ORIGINAL_COMMAND:-}

if [ "${#digest}" -ne 71 ] || ! printf '%s\n' "$digest" | grep -Eqx 'sha256:[0-9a-f]{64}'; then
  echo "Expected an image digest" >&2
  exit 1
fi

cd "$(dirname "$0")"

# The registry login is thrown away again when the script ends
DOCKER_CONFIG=$(mktemp -d)
export DOCKER_CONFIG
trap 'rm -rf "$DOCKER_CONFIG"' EXIT
docker login ghcr.io -u github --password-stdin >/dev/null
docker pull -q "$image@$digest"

start() {
  printf 'IMAGE_DIGEST=%s\n' "$1" > .env
  docker compose -f docker-compose.prod.yml up -d --wait --wait-timeout 60 app
}

previous=$(sed -n 's/^IMAGE_DIGEST=//p' .env 2>/dev/null || true)

if start "$digest"; then
  docker image prune -f --filter label=app=mystical-portal >/dev/null
  echo "Deployed $digest"
  exit 0
fi

docker compose -f docker-compose.prod.yml logs --tail 20 app >&2 || true
if [ -n "$previous" ] && start "$previous"; then
  echo "The new version did not start. Went back to $previous" >&2
else
  echo "The new version did not start, and there was no working version to go back to" >&2
fi
exit 1
