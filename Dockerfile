# The base image is locked to an exact hash, so it cannot change unnoticed.
ARG NODE_IMAGE=node:24.24.0-alpine3.25@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f

# 1. Build the client. Nothing from this stage except dist/ reaches the server.
FROM ${NODE_IMAGE} AS client
WORKDIR /build
COPY client/package.json client/package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY client/ ./
RUN npm run build

# 2. Install the server's production packages only
FROM ${NODE_IMAGE} AS packages
WORKDIR /build
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund

# 3. The image that runs
FROM ${NODE_IMAGE}
# The running app needs no package managers
RUN rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /opt/yarn-* /usr/local/bin/yarn /usr/local/bin/yarnpkg

# Links the published image to the repo, and lets deploy.sh clean up old versions
LABEL org.opencontainers.image.source=https://github.com/Aluna0001/mystical-portal app=mystical-portal

ENV NODE_ENV=production HOST=0.0.0.0 PORT=8080
WORKDIR /app/server
COPY --from=packages /build/node_modules ./node_modules
COPY server/ ./
COPY --from=client /build/dist /app/client/dist

# The files belong to root, so the app cannot change its own code
USER node
# 9464 is for Prometheus only and must never be published
EXPOSE 8080 9464
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1
CMD ["node", "--max-old-space-size=96", "server.js"]
