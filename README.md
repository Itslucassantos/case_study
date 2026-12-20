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
npm run dev          # http://localhost:3000
```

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

| Method | Route                    | Returns                       |
| ------ | ------------------------ | ----------------------------- |
| GET    | `/api/v1/projects`       | Published projects            |
| GET    | `/api/v1/projects/:slug` | One published project in full |
| GET    | `/api/v1/health`         | `{ "status": "ok" }`          |

The project routes accept `?locale=en|pt` (default `en`) and answer `{ "data": ... }`.
Errors are `{ "error": { "code", "message" } }`.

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

## CI

GitHub Actions (`.github/workflows/ci.yml`): lint and typecheck, unit tests, integration tests
(PostgreSQL service container), then build.
