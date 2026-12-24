# Case Study Portfolio

**Live site:** https://casestudy-green.vercel.app
([em português](https://casestudy-green.vercel.app/pt))

A bilingual (English and Portuguese) portfolio that lists projects and tells the story behind each
one: what it does, how it was built, and the challenges along the way. The owner signs in to a
private admin area to create, edit and publish projects, so the content changes without touching the
code.

It is a full-stack application: a server-rendered website, a REST API and an admin area in a single
Next.js app, organised with Clean Architecture.

## Contents

- [Features](#features)
- [Technologies](#technologies)
- [Getting started](#getting-started)
- [Using the application](#using-the-application)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [Testing](#testing)
- [REST API](#rest-api)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Data model](#data-model)
- [Security](#security)
- [CI and contributing](#ci-and-contributing)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [License](#license)

## Features

**For visitors**

- Home page with a project carousel, a thumbnail strip to switch between projects, and a project list.
- A page per project: description, three key features, tech stack with how each item was used, image
  gallery, demo video and case study (context, process, challenges, outcome).
- Links to every GitHub repository of a project (front end, back end, shared).
- English at `/` and Portuguese at `/pt`, with a language switcher.
- CV download in both languages.
- Dark theme, scroll animations that respect `prefers-reduced-motion`, sitemap, `robots.txt` and
  `hreflang` links.

**For the owner**

- Email and password login.
- Create, edit and delete projects, with English and Portuguese tabs.
- Markdown editor with preview for the case study.
- Draft and published states.
- Demo videos from Google Drive, YouTube, Vimeo or Loom, loaded only after a click. Other `https`
  links open as external links.

## Technologies

| Area           | Technology                                       | Used for                                       |
| -------------- | ------------------------------------------------ | ---------------------------------------------- |
| Framework      | Next.js 16 (App Router), React 19                | Pages, server components and route handlers    |
| Language       | TypeScript (strict)                              | The whole codebase                             |
| Styling        | Tailwind CSS 4                                   | Design tokens and components                   |
| Database       | PostgreSQL 16                                    | Projects, translations and the owner account   |
| ORM            | Prisma 7 with the `pg` adapter                   | Schema, migrations and queries                 |
| Validation     | Zod                                              | Request bodies and environment variables       |
| Authentication | `jose` (signed cookie), `bcryptjs`               | Owner sessions and password hashing            |
| i18n           | next-intl                                        | Routing and UI texts in English and Portuguese |
| Markdown       | react-markdown, remark-gfm, rehype-slug          | Case studies                                   |
| Images         | Cloudinary (optional)                            | Signed uploads                                 |
| UI             | Iconify (Solar and Simple Icons), Sonner         | Icons and notifications                        |
| Tests          | Vitest, Playwright                               | Unit, integration and end-to-end tests         |
| Quality        | ESLint, Prettier, Husky, lint-staged, commitlint | Code style, layer rules and commit messages    |
| Infrastructure | Docker Compose, GitHub Actions                   | Local database and CI                          |

## Getting started

### Requirements

- [Node.js](https://nodejs.org) 24 or newer (see `.nvmrc`) and npm
- [Docker](https://docs.docker.com/get-docker/) with Docker Compose
- Git

### Installation

1. Clone the repository and install the dependencies.

   ```bash
   git clone https://github.com/Itslucassantos/case_study.git
   cd case_study
   npm ci
   ```

2. Create your environment file.

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and set:

   - `SESSION_SECRET`: a random value of at least 32 characters (`openssl rand -base64 32`).
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD`: your login. The password needs at least 8 characters.

   The database URLs already match the Docker setup.

3. Generate the Prisma client, then start and prepare the database.

   ```bash
   npx prisma generate   # writes the client to src/generated (not committed)
   npm run db:up         # starts PostgreSQL in Docker
   npm run db:migrate    # creates the tables
   npm run db:seed       # creates the owner and the sample projects
   ```

### Running

Development, with hot reload:

```bash
npm run dev
```

Production build:

```bash
npm run build
npm start
```

| Page                 | URL                                  |
| -------------------- | ------------------------------------ |
| Website (English)    | http://localhost:3000                |
| Website (Portuguese) | http://localhost:3000/pt             |
| Owner login          | http://localhost:3000/login          |
| Admin area           | http://localhost:3000/admin/projects |
| Health check         | http://localhost:3000/api/v1/health  |

To stop the database, run `npm run db:down`. The data is kept in a Docker volume.

> **The home page is empty on the first run.** The seed creates every project as a draft. Publish
> them in the admin area, as described below.

## Using the application

### Publish the sample projects

1. Open `/login` and sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
2. In `/admin/projects`, open a project and review its texts.
3. Turn on **Published** and save.

### Add a project

Choose **New project** in the admin area and fill in the form. Use the `EN` and `PT` tabs to write
each language.

A project must have:

- an English title and description (Portuguese is optional and falls back to English);
- exactly three features.

To be **published**, it also needs:

- an English version of every text it contains;
- at least one repository link in the form `https://github.com/<owner>/<repo>`.

Good to know:

- The slug (the last part of the project URL) cannot be changed after the project is created.
- A case study is saved for a language only when its **Context** field is filled in.
- Projects without images show a placeholder tile.

### Add your CV

Put `lucas-santos-cv-en.pdf` and `lucas-santos-cv-pt.pdf` in `public/cv/`. The download buttons on
the home page appear only when the files exist.

### Make it your own

| To change                      | Edit                                   |
| ------------------------------ | -------------------------------------- |
| Name, GitHub profile, CV files | `src/content/profile.ts`               |
| Interface texts                | `messages/en.json`, `messages/pt.json` |
| Sample projects                | `prisma/seed-data.ts`                  |
| Sample case studies            | `prisma/seed-case-studies.ts`          |
| Colors and design tokens       | `src/app/globals.css`                  |

The seed is safe to run again: it never overwrites projects that already exist.

## Environment variables

| Variable                | Required     | Description                                                   |
| ----------------------- | ------------ | ------------------------------------------------------------- |
| `DATABASE_URL`          | Yes          | PostgreSQL connection used by the application                 |
| `DIRECT_URL`            | No           | Direct connection for Prisma migrations (else `DATABASE_URL`) |
| `SESSION_SECRET`        | Yes          | Signs the session cookie, 32 characters or more               |
| `ADMIN_EMAIL`           | For the seed | Email of the owner account                                    |
| `ADMIN_PASSWORD`        | For the seed | Password of the owner account, 8 characters or more           |
| `TEST_DATABASE_URL`     | For tests    | Database for integration and e2e tests, ending in `_test`     |
| `CLOUDINARY_CLOUD_NAME` | No           | Cloudinary account, for image uploads                         |
| `CLOUDINARY_API_KEY`    | No           | Cloudinary key                                                |
| `CLOUDINARY_API_SECRET` | No           | Cloudinary secret                                             |
| `NEXT_PUBLIC_SITE_URL`  | No           | Public base URL for the sitemap and `hreflang` links          |

Without the Cloudinary variables the site works normally, and only image upload is unavailable.

## Scripts

| Script                 | What it does                                          |
| ---------------------- | ----------------------------------------------------- |
| `npm run dev`          | Starts the development server                         |
| `npm run build`        | Generates the Prisma client and builds for production |
| `npm start`            | Serves the production build                           |
| `npm run lint`         | ESLint (including layer rules) and Prettier check     |
| `npm run format`       | Formats the code with Prettier                        |
| `npm run typecheck`    | TypeScript type check                                 |
| `npm run test:unit`    | Unit tests                                            |
| `npm run test:int`     | Integration tests                                     |
| `npm run test:e2e`     | End-to-end tests                                      |
| `npm run check`        | Lint, typecheck, unit and integration tests           |
| `npm run db:up`        | Starts the development database                       |
| `npm run db:down`      | Stops the containers                                  |
| `npm run db:migrate`   | Applies migrations, and creates new ones              |
| `npm run db:seed`      | Seeds the owner and the sample projects               |
| `npm run db:reset`     | **Deletes all data**, then migrates and seeds again   |
| `npm run db:test:up`   | Starts the test database                              |
| `npm run db:test:down` | Stops and removes the test database                   |

After changing `prisma/schema.prisma`, run `npm run db:migrate` and then `npx prisma generate`.

## Testing

| Level       | Scope                                                  | Needs a database |
| ----------- | ------------------------------------------------------ | ---------------- |
| Unit        | Domain rules, use cases, messages, design tokens, SEO  | No               |
| Integration | Prisma repository, REST API and seed                   | Yes              |
| End-to-end  | Browsing, language switch, video, login and admin flow | Yes              |

```bash
npm run test:unit

npm run db:test:up                  # temporary, in-memory database on port 5433
npm run test:int                    # applies the migrations first
npx playwright install chromium     # only the first time
npm run test:e2e                    # resets and seeds the test database, serves on port 3200
npm run db:test:down
```

The integration and end-to-end tests refuse to run against a database whose name does not end in
`_test`, so your development data is safe.

## REST API

Base path: `/api/v1`.

| Method | Route             | Access | Description                               |
| ------ | ----------------- | ------ | ----------------------------------------- |
| GET    | `/projects`       | public | Lists published projects                  |
| GET    | `/projects/:slug` | public | One published project in full             |
| POST   | `/projects`       | owner  | Creates a project (201)                   |
| PUT    | `/projects/:slug` | owner  | Replaces a project's content              |
| DELETE | `/projects/:slug` | owner  | Deletes a project (204)                   |
| POST   | `/uploads/sign`   | owner  | Signed parameters for a Cloudinary upload |
| POST   | `/auth/login`     | public | Sets the session cookie                   |
| POST   | `/auth/logout`    | public | Clears the session cookie (204)           |
| GET    | `/health`         | public | `{ "status": "ok" }`                      |

The `GET` project routes accept `?locale=en|pt` (default `en`). Successful answers are
`{ "data": ... }` and errors are `{ "error": { "code", "message", "details?" } }`.

Example, against the development server:

```bash
# Sign in and keep the session cookie
curl -c cookies.txt -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"your-password"}' \
  http://localhost:3000/api/v1/auth/login

# Create a draft project
curl -b cookies.txt -H "Content-Type: application/json" \
  -d '{
    "slug": "my-project",
    "translations": { "en": { "title": "My project", "description": "What it does." } },
    "features": [
      { "text": { "en": "First feature" } },
      { "text": { "en": "Second feature" } },
      { "text": { "en": "Third feature" } }
    ],
    "links": [{ "kind": "REPO", "url": "https://github.com/owner/repo" }]
  }' \
  http://localhost:3000/api/v1/projects
```

## Architecture

The application follows **Clean Architecture** with a light form of **Domain-Driven Design**.
Dependencies point inward, so the business rules do not know about Next.js, Prisma or Cloudinary.

```mermaid
flowchart LR
  P["Presentation<br/>pages, components, route handlers"] --> A["Application<br/>use cases and ports"]
  A --> D["Domain<br/>entities and value objects"]
  I["Infrastructure<br/>Prisma, Cloudinary, jose, bcrypt"] -. implements ports .-> A
  C["container.ts<br/>composition root"] -. wires .-> I
  P --> C
```

| Layer          | Responsibility                                                    |
| -------------- | ----------------------------------------------------------------- |
| Domain         | Business rules. `Project` is the aggregate that enforces them     |
| Application    | One use case per action, and the ports (interfaces) it depends on |
| Infrastructure | Adapters for the ports: repositories, image storage, sessions     |
| Presentation   | Parses input, calls a use case and renders or returns the result  |

The code is split into two modules: **portfolio** (projects) and **identity** (owner login).

Design decisions:

- **One application.** The website and the API live in the same Next.js app. Server components call
  use cases directly, and the REST API is a second way into the same use cases.
- **Dependency injection by hand.** `src/container.ts` is the only place that builds adapters.
- **Enforced boundaries.** ESLint rejects imports that break the layer rules.
- **Translation tables.** Each translatable entity stores one row per language.
- **Expected failures are values.** Use cases return a `Result`, and one function maps domain errors
  to HTTP status codes.

A request to create a project goes through these steps:

1. `src/app/api/v1/projects/route.ts` checks the session and validates the body with Zod.
2. The `CreateProject` use case builds a `Project`, which checks the business rules.
3. The `ProjectRepository` port saves it, through its Prisma adapter.
4. The route answers `201` with the new project.

## Project structure

```
case_study/
├── .github/workflows/     CI pipeline
├── messages/              UI texts (en.json, pt.json)
├── prisma/                schema, migrations and seed
├── src/
│   ├── app/
│   │   ├── [locale]/      pages: home, project, login, admin
│   │   └── api/v1/        REST route handlers
│   ├── components/        ui, motion, portfolio, admin, layout
│   ├── content/           profile data
│   ├── i18n/              locale routing
│   ├── modules/
│   │   ├── portfolio/     domain, application, infrastructure
│   │   └── identity/      domain, application, infrastructure
│   ├── shared/            kernel (Result, errors), config, database, HTTP
│   ├── container.ts       composition root
│   └── proxy.ts           locale routing and admin guard
├── tests/                 unit, int, e2e
└── docker-compose.yml     local PostgreSQL
```

In development, `/design-system` shows the UI components.

## Data model

```mermaid
erDiagram
  Project ||--o{ ProjectTranslation : has
  Project ||--o{ ProjectLink : has
  Project ||--o{ Feature : has
  Project ||--o{ TechStackItem : has
  Project ||--o{ ProjectImage : has
  Project ||--o| CaseStudy : has
  Feature ||--o{ FeatureTranslation : has
  TechStackItem ||--o{ TechStackItemTranslation : has
  ProjectImage ||--o{ ProjectImageTranslation : has
  CaseStudy ||--o{ CaseStudyTranslation : has
```

The `User` table holds the single owner account. The full schema is in `prisma/schema.prisma`.

## Security

- There is no sign-up. The owner account is created by the seed.
- Passwords are hashed with bcrypt.
- The session is a signed, `HttpOnly`, `SameSite=Lax` cookie that lasts 7 days, and is `Secure` in
  production.
- `src/proxy.ts` redirects `/admin/*` to the login page without a session, and every protected API
  route checks the session itself.
- Login allows 5 failed attempts per IP and per email every 15 minutes. The counter is kept in
  memory, so with several server instances (for example on serverless hosting) each one counts
  separately.
- Frames are restricted to the supported video providers by a Content Security Policy.

## CI and contributing

GitHub Actions (`.github/workflows/ci.yml`) runs on pull requests and on pushes to `main` and
`develop`: lint and typecheck, unit tests, integration tests, then the build. An `E2E` job runs the
Playwright flows and does not block the pipeline yet.

To contribute:

1. Create a branch from `develop`.
2. Write commit messages in English, following
   [Conventional Commits](https://www.conventionalcommits.org) (checked by commitlint).
3. Run `npm run check`.
4. Open a pull request against `develop`.

Husky formats and lints the staged files before each commit.

## Deployment

The application is prepared for Vercel with a Neon PostgreSQL database.

1. Create a database through the Neon integration in the Vercel Marketplace.
2. Import the repository in Vercel.
3. Set `DATABASE_URL` (pooled URL), `DIRECT_URL` (direct URL), `SESSION_SECRET`, and optionally the
   Cloudinary variables and `NEXT_PUBLIC_SITE_URL`.
4. From your machine, with the production values of `DATABASE_URL`, `DIRECT_URL`, `ADMIN_EMAIL` and
   `ADMIN_PASSWORD` set, run once:

   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```

5. Sign in on the deployed site and publish your projects.

The build does not apply migrations, so run `npx prisma migrate deploy` again when the schema
changes.

## Troubleshooting

| Problem                                    | Solution                                                                         |
| ------------------------------------------ | -------------------------------------------------------------------------------- |
| `Cannot find module` under `src/generated` | Run `npx prisma generate`                                                        |
| `Invalid environment`                      | Check `DATABASE_URL` and `SESSION_SECRET` (32+ characters) in `.env`             |
| Port 5432 is already in use                | Stop the other PostgreSQL, or change the port in `docker-compose.yml` and `.env` |
| The home page has no projects              | Publish them in `/admin/projects`                                                |
| Integration tests cannot connect           | Run `npm run db:test:up`                                                         |
| Image upload fails                         | Set the three `CLOUDINARY_*` variables and restart                               |

## License

[MIT](LICENSE) © 2026 Lucas Santos
