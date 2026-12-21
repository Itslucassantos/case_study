# Case Study Portfolio

A bilingual (EN/PT) portfolio with project case studies. Next.js, TypeScript, Tailwind CSS, Prisma, PostgreSQL.

## Requirements

- Node.js 24 (see `.nvmrc`)
- Docker and Docker Compose

## Getting started

```bash
cp .env.example .env
npm ci
npm run db:up        # PostgreSQL in Docker
npm run db:migrate   # apply migrations
npm run db:seed
npm run dev          # http://localhost:3000 (English), http://localhost:3000/pt (Portuguese)
```

The seed creates every project as a draft, so the home page is empty until a project is published
(`npx prisma studio`, then set `published` on the project).

## Scripts

| Script                                       | What it does                                               |
| -------------------------------------------- | ---------------------------------------------------------- |
| `npm run lint`                               | ESLint (including layer-boundary rules) and Prettier check |
| `npm run typecheck`                          | TypeScript, strict                                         |
| `npm run test:unit`                          | Unit tests (no database)                                   |
| `npm run db:test:up` then `npm run test:int` | Integration tests against the in-memory test database      |
| `npm run check`                              | lint, typecheck, unit and integration tests (same as CI)   |

Integration tests need the test database running (`npm run db:test:up`, stop it with `npm run db:test:down`). Migrations are applied
automatically before the tests.

## API

| Method | Route                    | Access | Returns                             |
| ------ | ------------------------ | ------ | ----------------------------------- |
| GET    | `/api/v1/projects`       | public | Published projects                  |
| GET    | `/api/v1/projects/:slug` | public | One published project in full       |
| POST   | `/api/v1/projects`       | owner  | Creates a project (201, as a draft) |
| POST   | `/api/v1/auth/login`     | public | Sets the session cookie             |
| POST   | `/api/v1/auth/logout`    | public | Clears the session cookie (204)     |
| GET    | `/api/v1/health`         | public | `{ "status": "ok" }`                |

The project routes accept `?locale=en|pt` (default `en`) and answer `{ "data": ... }`.
Errors are `{ "error": { "code", "message", "details?" } }`.

There is no sign-up: `npm run db:seed` creates the owner from `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
Login sets a signed, `HttpOnly` session cookie (7 days) and allows 5 failed attempts per IP and per
email every 15 minutes. `src/proxy.ts` redirects `/admin/*` to the login page without a session, and
every write endpoint checks the session itself.

## Architecture

Clean Architecture with light DDD. Dependencies point inward:
`presentation -> application -> domain`, and `infrastructure` implements the application ports.

```
src/
  modules/
    portfolio/   domain, application, infrastructure
    identity/    domain, application, infrastructure
  shared/        kernel (Result, errors), config (env), db
  container.ts   composition root
  app/           Next.js routes and REST API (src/app/api/v1)
  components/    ui, motion, portfolio
```

ESLint enforces the layer rules.

The design tokens live in `src/app/globals.css`. UI texts live in `messages/en.json` and
`messages/pt.json`. In development, `/design-system` shows the UI
components in both themes.

## CI

GitHub Actions (`.github/workflows/ci.yml`): lint and typecheck, unit tests, integration tests
(PostgreSQL service container), then build.
