# Deployment

The app has its own containers, networks, passwords and monitoring. It shares only the
machine with other projects on the server.

```
Browser -> Cloudflare -> tunnel -> app -> Mistral AI
                    You -> SSH -> grafana -> prometheus -> app
```

The tunnel connects out to Cloudflare, so the app opens no ports on the server.

A push to `main` runs `deploy/check.sh`, builds the image, pushes it to ghcr.io and deploys
that exact image. If the new version does not start, `deploy.sh` goes back to the previous one.
Build and deploy are skipped until the repository variable `DEPLOY_ENABLED` is `true`.

## 1. Before going live

- Fill in `client/src/data/contact.js`. The build stops if it is missing.
- Go through the open points in `COMPLIANCE.md`.
- At Mistral: turn off training on API data, and set a spending cap.
- Check that the server has at least 700 MB of available memory: `free -m`.

## 2. Tunnel

In Cloudflare, add the domain, then create a tunnel (Zero Trust > Networks > Tunnels) of the
type Cloudflared. Copy its token. Add a public hostname for the domain with the service
`http://app:8080`. Never add one for port 9464 or for Grafana.

## 3. Files on the server

As the `deploy` user, make `~/mystical-portal` with these from the repo:

- `docker-compose.prod.yml`
- `deploy/deploy.sh`, placed directly in the folder
- the folder `monitoring`

GitHub cannot change these on the server, so copy them again when they change.

Then make three files and run `chmod 600 *.env`. Use `openssl rand -hex 32` for each secret.

| File | Holds |
| --- | --- |
| `app.env` | `SESSION_SECRET`, `OWNER_USERNAME`, `OWNER_PASSWORD`, `DEMO_USERNAME`, `DEMO_PASSWORD`, `MISTRAL_API_KEY` |
| `tunnel.env` | `TUNNEL_TOKEN` |
| `grafana.env` | `GF_SECURITY_ADMIN_USER`, `GF_SECURITY_ADMIN_PASSWORD`, `ALERT_EMAIL` (who gets the alerts), `GF_SMTP_HOST` (such as `smtp.example.com:587`), `GF_SMTP_USER`, `GF_SMTP_PASSWORD`, `GF_SMTP_FROM_ADDRESS` |

## 4. Key for GitHub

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

## 5. Go live

1. Set the repository variable `DEPLOY_ENABLED` to `true`, and re-run the workflow on `main`.
   This starts the app.
2. On the server, start the rest: `docker compose -f docker-compose.prod.yml up -d`
3. Open the site from two networks, such as Wi-Fi and mobile data. Draw cards on one until the
   limit is reached. The other must still be able to draw.
4. Set up an uptime check outside the server.

## Monitoring

```bash
ssh -L 3001:127.0.0.1:3001 deploy@SERVER_IP   # then open http://localhost:3001
```

Alerts are sent by mail to `ALERT_EMAIL`. Use a mail account or app password made only for this.
Test it under Alerting > Contact points > mail > Test.

## Settings and logs

```bash
cd ~/mystical-portal
docker compose -f docker-compose.prod.yml logs --tail 50
docker compose -f docker-compose.prod.yml up -d   # after changing an .env file
```
