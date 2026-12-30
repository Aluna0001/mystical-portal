#!/bin/sh
# Checks the whole project inside the locked Node image. Used by GitHub, and works locally.
set -eu
cd "$(dirname "$0")/.."
node_image=$(sed -n 's/^ARG NODE_IMAGE=//p' Dockerfile)

docker run --rm -v "$PWD:/src:ro" "$node_image" sh -euc '
  mkdir /work
  cd /src
  tar -cf - --exclude=node_modules --exclude=.git --exclude=.env --exclude=dist --exclude="*.db" . | tar -xf - -C /work
  for part in server client; do
    echo "== $part"
    cd "/work/$part"
    npm ci --ignore-scripts --no-audit --no-fund
    npm audit signatures
    npm audit --omit=dev --audit-level=high
    npm run lint
  done
  cd /work/client && npm run build
  cd /work/server && npm test
'
