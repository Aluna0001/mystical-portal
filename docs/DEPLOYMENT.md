# Deployment

The app runs in one container on the same server as MDR Compass, with its own domain.

```
Browser -> Cloudflare -> Caddy (MDR Compass) -> app:8080 -> Mistral AI
                         Prometheus (MDR Compass) -> app:9464
```

A push to `main` runs `deploy/check.sh`, builds the image, pushes it to ghcr.io and deploys
that exact image. If the new version does not start, `deploy.sh` goes back to the previous one.
Build and deploy are skipped until the repository variable `DEPLOY_ENABLED` is `true`.

## 1. Before going live

- Fill in `client/src/data/contact.js`. The build stops if it is missing.
- At Mistral: turn off training on API data, and set a spending cap.
- Check that the server has at least 200 MB of free memory: `free -m`.

## 2. Files on the server

As the `deploy` user, make `~/mystical-portal` with:

- `docker-compose.prod.yml` and `deploy.sh` (from `deploy/`), copied from this repo. GitHub cannot
  change these two, so copy them again when they change.
- `app.env`, made from `server/.env.example`, with `chmod 600`. Use new values:
  `openssl rand -hex 32` for `SESSION_SECRET` and a password of at least 16 characters.
  Leave out `PORT`, `METRICS_PORT` and `TRUST_PROXY`.

Then make the network shared with Caddy and Prometheus:

```bash
docker network create mystical-portal
```

## 3. Key for GitHub

Make a key used only for this app, and allow it to run only `deploy.sh`. In
`/home/deploy/.ssh/authorized_keys`, add one line:

```
restrict,command="/home/deploy/mystical-portal/deploy.sh" ssh-ed25519 AAAA... mystical-portal
```

On GitHub, make an environment named `production`, allow only the `main` branch, and add:

| Secret | Value |
| --- | --- |
| `SERVER` | `deploy@SERVER_IP` |
| `SSH_KEY` | the private key |
| `SSH_KNOWN_HOSTS` | the server's line from your own `~/.ssh/known_hosts` |

## 4. Changes in MDR Compass

- `caddy` and `prometheus`: join the external network `mystical-portal` as well as `default`.
- `deploy/Caddyfile`: a site for the new domain with `reverse_proxy mystical-portal:8080`.
- `prometheus.yml`: add `scrape_config_files`, and mount `monitoring/prometheus.yml`.
- `grafana`: mount `monitoring/dashboard.json` and `monitoring/alerts.yml`, and set where alerts are sent.

## 5. Go live

1. Point the domain at the server in Cloudflare, with SSL/TLS set to **Full (strict)**.
2. Set the repository variable `DEPLOY_ENABLED` to `true`, and re-run the workflow on `main`.
3. Set up an uptime check outside the server.

## Settings and logs

```bash
cd ~/mystical-portal
docker compose -f docker-compose.prod.yml logs --tail 50
docker compose -f docker-compose.prod.yml up -d   # after changing app.env
```
