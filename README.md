# demo-cicd-dev-prod-demo

One `main` branch → three deploys via GitHub Actions:

- **app (development)** — fly.io `demo-cicd-dev`, `NODE_ENV=development`
- **app (production)** — fly.io `demo-cicd-prod`, `NODE_ENV=production`
- **demo-ui** — GitHub Pages dashboard embedding both apps + Unleash admin

Express + TypeScript + pino. Feature behavior is gated by Unleash Cloud flags
(back-end SDK + browser front-end client).

## Layout

- `app/` — the Express/TS service (`/metadata` API + static front-end).
- `demo-ui/` — static 3-iframe dashboard (built to GitHub Pages).

## Local development

Requires [asdf](https://asdf-vm.com) (versions in `.tool-versions`: Node 26.2.0, pnpm 11.3.0).

```sh
asdf install
pnpm setup                 # installs app deps (pnpm -C app install)
# Unleash env (use your Cloud instance + tokens):
export UNLEASH_API_URL=https://<region>.app.unleash-hosted.com/<INSTANCE>/api
export UNLEASH_API_TOKEN=<server token>
export UNLEASH_FRONTEND_API_URL=https://<region>.app.unleash-hosted.com/<INSTANCE>/api/frontend
export UNLEASH_FRONTEND_TOKEN=<frontend token>
pnpm dev                   # http://localhost:8080  (NODE_ENV=development)
curl localhost:8080/metadata
```

Root tasks (delegate to `app/`): `pnpm dev`, `pnpm build`, `pnpm start`.

## Unleash flags

Create these in Unleash Cloud (project default):

| flag | type | effect |
|------|------|--------|
| `metadata-unleash-version` | boolean | adds `unleashVersion` to the `/metadata` response (back-end) |
| `theme-switcher` | boolean | reveals the light/dark toggle (front-end; default off → light) |
| `button-style` | variant `rounded` / `rectangular` | button corner style (front-end) |

## fly.io — one-time setup

Docker is **not** needed locally; builds run on fly's remote builder.

```sh
flyctl apps create demo-cicd-dev
flyctl apps create demo-cicd-prod

# Tokens are runtime secrets (never baked into the image):
flyctl secrets set -a demo-cicd-dev  UNLEASH_API_TOKEN=... UNLEASH_FRONTEND_TOKEN=...
flyctl secrets set -a demo-cicd-prod UNLEASH_API_TOKEN=... UNLEASH_FRONTEND_TOKEN=...
```

Edit the `UNLEASH_API_URL` / `UNLEASH_FRONTEND_API_URL` placeholders in
`app/fly.dev.toml` and `app/fly.prod.toml` to your instance. Rename the
`demo-cicd-*` app names if you use different ones (also update the workflow).

## CI configuration (repo settings)

- **Secret** `FLY_API_TOKEN` — `flyctl tokens create deploy`.
- **Variables**: `DEV_APP_URL` (`https://demo-cicd-dev.fly.dev`),
  `PROD_APP_URL` (`https://demo-cicd-prod.fly.dev`),
  `UNLEASH_ADMIN_URL` (your Unleash Cloud admin URL).
- **Settings → Pages → Source = GitHub Actions**.
