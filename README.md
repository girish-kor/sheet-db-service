# sheet-db-service

A minimal Fastify microservice using **XLSX** or **Google Sheets** as a persistence layer.

---

## Quick start (XLSX)

```bash
cp .env .env.local        # edit as needed
npm run dev
```

## Quick start (Google Sheets)

### 1. Create a Service Account

1. Open [Google Cloud Console](https://console.cloud.google.com/) → IAM & Admin → Service Accounts.
2. Create a service account; grant no roles at project level.
3. Create a JSON key → download as `credentials.json` → place in project root.

### 2. Enable the Sheets API

IAM → APIs & Services → Enable "Google Sheets API" for your project.

### 3. Share your spreadsheet

Open the target Google Sheet → Share → paste the service account email
(found in `credentials.json` → `client_email`) → Editor access.

### 4. Configure .env

```env
PERSISTENCE=google
GOOGLE_SHEET_ID=<your-spreadsheet-id>
GOOGLE_CREDENTIALS_PATH=credentials.json
```

The spreadsheet ID is the long string in the sheet URL between `/d/` and `/edit`.

---

## Authentication

All requests require the header:

```
x-api-key: <API_KEY from .env>
```

## Endpoints

| Method | Path          | Description     |
| ------ | ------------- | --------------- |
| GET    | `/:sheet`     | List all rows   |
| GET    | `/:sheet/:id` | Get row by UUID |
| POST   | `/:sheet`     | Insert row      |
| PUT    | `/:sheet/:id` | Update row      |
| DELETE | `/:sheet/:id` | Delete row      |

`sheet` maps to an XLSX worksheet name or a Google Sheets tab name.

---

## Docker

```bash
npm run docker:build
npm run docker:run
```

---

## Scripts

| Script           | Description                      |
| ---------------- | -------------------------------- |
| `npm run dev`    | Run with ts-node                 |
| `npm run build`  | Compile TypeScript               |
| `npm run start`  | Run compiled JS                  |
| `npm test`       | Smoke tests (service must be up) |
| `npm run lint`   | ESLint                           |
| `npm run format` | Prettier                         |

---

## Security notes

- Rotate `API_KEY` before any deployment.
- Never commit `credentials.json` or `.env`.
- XLSX mode is single-process only; use Google Sheets for multi-instance deployments.
- No TLS termination — place behind a reverse proxy (nginx / caddy) in production.
