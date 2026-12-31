# ET COM Test Automation

Playwright with TypeScript for [ET COM](https://etcom.thephoneboss.net),
the Ethiopian hand-to-hand marketplace. API tests carry most of the
coverage, UI tests cover what a user sees and taps, and end-to-end
tests are full journeys across roles.

Suite definitions and the full coverage plan live in
[docs/TEST-PLAN.md](docs/TEST-PLAN.md).

## Suites

| Tag | What | When |
| --- | --- | --- |
| `@smoke` | Fast health check, API plus UI | Every PR, after every deploy |
| `@regression` | Deep API and UI coverage, RBAC matrix, validation, moderation, admin | Nightly, before deploy |
| `@e2e` | Full journeys: post, watchlist, report and moderate, admin delete, expiry | Nightly |
| `@live` | Guest read-only checks safe against production | After deploy |

## Setup

You need a local ET COM running and seeded first, in the
`mc-solo/e-commerce` repo:

```bash
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
npm ci && npm run build
php artisan serve --host=127.0.0.1 --port=8000
```

Then here:

```bash
npm ci
npx playwright install chromium
cp .env.example .env
npm run test:smoke
```

## Commands

```bash
npm run test:smoke       # @smoke across api, ui-desktop, ui-mobile, e2e
npm run test:api         # API project only
npm run test:ui          # UI desktop and mobile
npm run test:regression  # @regression
npm run test:e2e         # journeys
npm run test:live-smoke  # @live, guest read-only, safe on production
npm run typecheck
npm run report           # open the HTML report
```

Reports: Playwright HTML plus JUnit XML in `results/`, with trace,
screenshot, and video retained on failure.

## How auth works in tests

Telegram is the only real sign-in and cannot be automated reliably.
Role fixtures (`userApi`, `seller2Api`, `moderatorApi`, `adminApi`)
sign in through the backend test-only auth helper
(`POST /api/v1/testing/auth/token`, e-commerce issue #94), which
exists only in `local` and `testing` environments and 404s in
production. UI tests use `loginAs(page, role)` against
`/testing/login/{role}`.

## Rules

- Every test creates its own data through the API with a unique
  `AUTO-` title and cleans up after itself. Tests are parallel safe.
- Write tests never run against live. The framework refuses: live
  gets `@live` guest read-only smoke only.
- Assert on status, shape, and behaviour, not on exact copy, except
  where the copy is the product promise (Telegram login, stats).
- One GitHub issue per change, issue number in the commit message,
  one PR resolves exactly one issue.
