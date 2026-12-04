# SalPay: Angular Front End for Secure Payments API

[![CI](https://github.com/msalman6040/secure-payments-web/actions/workflows/ci.yml/badge.svg)](https://github.com/msalman6040/secure-payments-web/actions/workflows/ci.yml)
![Angular 18](https://img.shields.io/badge/Angular-18-dd0031)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178c6)

A modern **Angular 18** web app for my [secure-payments-api](https://github.com/msalman6040/secure-payments-api) (Spring Boot, JWT, double-entry ledger). Users create an account, sign in, add money, send money to other wallets by account number, withdraw, and see their balance history and statement.

## Highlights

- **Modern Angular:** standalone components, **signals** (`signal`, `computed`, signal `input()` / `output()`), the new `@if` / `@for` / `@switch` control flow, functional route guards and HTTP interceptors, lazy-loaded routes, strict TypeScript and strict template checking.
- **JWT auth done properly:**
  - an interceptor attaches the token only to API calls
  - a `401` ends the session
  - the session lives in `sessionStorage` and expires automatically with the token
  - guards keep signed-out users away from the wallet, and signed-in users away from the login page
- **Idempotent payments:** every payment carries an `Idempotency-Key`. If the user retries the *same* payment after a timeout or double-click, the **same key** is reused, so the API returns the original result instead of charging twice. Changing the form or completing the payment starts a new key.
- **Safe money handling:** amounts are validated and normalized as strings (`"1,250.5"` → `"1250.50"`), never as floating-point numbers. The 2-decimal and $25,000 limits match the API.
- **No chart library:** the balance-history chart is hand-built SVG from a pure, unit-tested function.
- **Clear errors:** API validation errors (`fieldErrors`) and messages are shown as readable sentences.

## Screens

| Route | What it does |
|---|---|
| `/register`, `/login` | Create an account or sign in (reactive forms with validation) |
| `/wallet` | Balance, account number (copy button), balance chart, Add money / Send / Withdraw tabs, transaction statement |

## Run it locally

1. Start the API: `secure-payments-api` on port 8080 (`mvn spring-boot:run`).
2. Start the app:

```bash
npm install
npm start          # http://localhost:4200, with /api proxied to localhost:8080 (proxy.conf.json)
```

The dev server proxies `/api`, so the browser only ever talks to one origin. That means no CORS configuration is needed.

## Docker

```bash
docker build -t salpay-web .
docker run -p 4200:80 -e API_UPSTREAM=http://host.docker.internal:8080 salpay-web
```

nginx serves the compiled app with SPA fallback and security headers, and forwards `/api` to the payments API.

## Tests

`npm test` (watch mode) or `npm run test:ci` (headless Chrome, with coverage). GitHub Actions runs the tests and a production build on every push.

- `money.spec.ts`: amount parsing, normalization and limits; idempotency key format
- `auth.spec.ts`:
  - login starts a session
  - the token is added only to API calls
  - nothing is sent while signed out
  - a 401 ends the session
  - logout clears it
- `payment-form.component.spec.ts`:
  - **a retry reuses the same Idempotency-Key, and the next payment gets a new one**
  - amounts are validated before any request
  - transfers require a valid recipient
- `chart.spec.ts`, `http-error.spec.ts`: chart geometry and error messages

## Project structure

```
src/app
├── core/                 services, interceptor, guards, models, pure helpers (money, chart, errors)
└── features/
    ├── auth/             login, register
    └── wallet/           dashboard, payment form, statement table, balance chart
```

## Tech

Angular 18 · TypeScript 5.5 (strict) · RxJS · Signals · Reactive Forms · Jasmine + Karma · nginx · Docker · GitHub Actions

---
Built by **Muhammad Salman**, [github.com/msalman6040](https://github.com/msalman6040)
