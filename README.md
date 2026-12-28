# APON Health — Backend API (`apon-api`)

Production-minded modular monolith backend for **APON Health**, a multi-branch healthcare and diagnostic center management platform.

## Technology Stack

- **Runtime:** Node.js, TypeScript
- **Framework:** Express 5
- **Database & ORM:** PostgreSQL, Prisma ORM 6
- **Realtime:** Socket.IO
- **Validation & Security:** Zod, Helmet, CORS, Express Rate Limit, JWT, HTTP-only cookies, bcryptjs
- **Logging:** Pino structured JSON logger with PII/secret redaction
- **Testing:** Vitest, Supertest

## Folder Structure

```text
apon-api/
├── prisma/
│   └── schema.prisma         # Prisma client & PostgreSQL datasource config
├── src/
│   ├── config/               # Environment validation, database singleton, logger
│   ├── middleware/           # Auth/RBAC, branch isolation, validation, security, 404 & error handler
│   ├── modules/              # Domain modules (controller, service, repository, schema, routes)
│   │   ├── audit/            # Audit event types & contracts
│   │   └── health/           # System & database health check module
│   ├── realtime/             # Socket.IO server setup
│   ├── types/                # Shared TypeScript types & Express augmentations
│   ├── utils/                # AppError, cookie options, JWT & password helpers
│   ├── app.ts                # Express application assembly
│   └── server.ts             # HTTP server bootstrap & graceful shutdown
├── tests/                    # Vitest + Supertest integration & unit tests
├── .env.example
├── eslint.config.mjs
├── tsconfig.json
└── vitest.config.ts
```

## Installation

```bash
npm install
npx prisma generate
```

## Environment Configuration

Copy `.env.example` to `.env` and provide local PostgreSQL credentials and strong random secrets:

```bash
cp .env.example .env
```

Never commit `.env` or real credentials.

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start development server with hot reload (`tsx watch`) |
| `npm run typecheck` | Run strict TypeScript type checking |
| `npm run lint` | Run ESLint across `src` and `tests` |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run start` | Run compiled production server |
| `npm test` | Run Vitest test suite |
| `npm run prisma:validate` | Validate Prisma schema |
| `npm run prisma:generate` | Generate Prisma Client |
| `npm run prisma:migrate:deploy` | Apply database migrations to PostgreSQL |
| `npm run prisma:seed` | Seed fictional development data |

## Database Setup

1. Ensure PostgreSQL is running and create the database (e.g., `apon_health`).
2. Configure `DATABASE_URL` in `.env` (see `.env.example`).
3. Apply migrations and seed development data:

```bash
npx prisma migrate deploy
npx prisma db seed
```

See `prisma/schema.prisma` and `prisma/migrations/0001_init_apon_health/migration.sql` for the relational schema, PostgreSQL `EXCLUDE USING gist` appointment overlap protection, financial `CHECK` constraints, and immutable `audit_logs` trigger.

## Health Check

- `GET /api/v1/health` — Verifies application uptime and executes a live `SELECT 1` query against PostgreSQL. Returns `200` when healthy (`ok`) or `503` when the database is unreachable (`degraded`).
