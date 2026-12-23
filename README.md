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

The seed creates every project as a draft, with a case study draft in English and Portuguese, so
the home page is empty until a project is published. Sign in at `/login` with `ADMIN_EMAIL` and
`ADMIN_PASSWORD`, open `/admin/projects`, review each project and tick **Published**.

## Scripts

| Script                                       | What it does                                               |
| -------------------------------------------- | ---------------------------------------------------------- |
| `npm run lint`                               | ESLint (including layer-boundary rules) and Prettier check |
| `npm run typecheck`                          | TypeScript, strict                                         |
| `npm run test:unit`                          | Unit tests (no database)                                   |
| `npm run db:test:up` then `npm run test:int` | Integration tests against the in-memory test database      |
| `npm run test:e2e`                           | Playwright flows, against the test database (`db:test:up`) |
| `npm run check`                              | lint, typecheck, unit and integration tests (same as CI)   |

Integration tests need the test database running (`npm run db:test:up`, stop it with `npm run db:test:down`). Migrations are applied
automatically before the tests.

## API

| Method | Route                    | Access | Returns                                   |
| ------ | ------------------------ | ------ | ----------------------------------------- |
| GET    | `/api/v1/projects`       | public | Published projects                        |
| GET    | `/api/v1/projects/:slug` | public | One published project in full             |
| POST   | `/api/v1/projects`       | owner  | Creates a project (201)                   |
| PUT    | `/api/v1/projects/:slug` | owner  | Replaces a project's content              |
| DELETE | `/api/v1/projects/:slug` | owner  | Deletes a project (204)                   |
| POST   | `/api/v1/uploads/sign`   | owner  | Signed parameters for a Cloudinary upload |
| POST   | `/api/v1/auth/login`     | public | Sets the session cookie                   |
| POST   | `/api/v1/auth/logout`    | public | Clears the session cookie (204)           |
| GET    | `/api/v1/health`         | public | `{ "status": "ok" }`                      |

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
components (the site is dark only).

## Environment variables

See `.env.example`. The required ones are `DATABASE_URL`, `DIRECT_URL` and `SESSION_SECRET`
(32+ characters). Optional ones:

- `CLOUDINARY_*`: image upload in the admin. Without them the site works and uploads answer 400.
- `NEXT_PUBLIC_SITE_URL`: base URL of the sitemap and the `hreflang` links (falls back to the Vercel URL).

## CV download

Put `lucas-santos-cv-en.pdf` and `lucas-santos-cv-pt.pdf` in `public/cv/`. The download buttons
(in the hero) stay hidden until a file exists.

## Deploy

1. Create a Postgres database through the Neon integration of the Vercel Marketplace.
2. Import the repository in Vercel and set the environment variables (the pooled URL in
   `DATABASE_URL`, the direct URL in `DIRECT_URL`).
3. Run `npx prisma migrate deploy` and `npm run db:seed` once against the production database.
4. Make `Lint and typecheck`, `Unit tests`, `Integration tests` and `Build` required checks on `main`.

## CI

GitHub Actions (`.github/workflows/ci.yml`): lint and typecheck, unit tests, integration tests
(PostgreSQL service container), then build. A separate `E2E` job runs the Playwright flows and is
not required yet.
