# ORYNQIA Developer API — Test Release

Base URL:

`https://mekiuquhbnorwigijsqa.supabase.co/functions/v1/orynqia-api`

## Authentication

Create a project in the ORYNQIA Developers workspace, then create a **test API key**. The raw key is shown once. ORYNQIA stores only its SHA-256 hash. Never put a secret key in frontend JavaScript or a public repository.

Send API keys in the `x-orynqia-key` header. Do not send them as a bearer token.

## Available test endpoints

### Health check

`GET /v1/health`

```bash
curl "https://mekiuquhbnorwigijsqa.supabase.co/functions/v1/orynqia-api/v1/health" \
  -H "x-orynqia-key: YOUR_TEST_KEY"
```

### Published game catalogue

`GET /v1/games`

```bash
curl "https://mekiuquhbnorwigijsqa.supabase.co/functions/v1/orynqia-api/v1/games" \
  -H "x-orynqia-key: YOUR_TEST_KEY"
```

The game catalogue endpoint requires the `games:read` scope. The health endpoint requires `platform:ping`.

## Developer key management

The authenticated developer workspace uses these server-side actions:

- `POST /keys/issue` — create a test key for a project the signed-in user owns.
- `POST /keys/list` — list safe key metadata (never raw secrets).
- `POST /keys/revoke` — revoke a key.

These management actions require a valid ORYNQIA user access token. The public API routes require a valid ORYNQIA API key.

## Test quota

New projects receive a free test subscription with 1,000 requests per month. Usage is recorded by project and API key. Paid plans and live keys are not enabled until payment verification, pricing, invoicing, refunds and production monitoring are completed.

## Current limitations

This is an initial API gateway, not yet a complete API marketplace. The currently enabled public endpoints are health and the published games catalogue. Identity, AI, storage, notifications, payments, webhooks, analytics dashboards, paid plans and live keys are planned modules and must not be advertised as generally available yet.
