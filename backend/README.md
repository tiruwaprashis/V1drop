# v1drop — Backend

Node.js + Express API for v1drop, using **Prisma** as the ORM against
**PostgreSQL**, with role-based authentication for three account types:
`ADMIN`, `ARTIST`, `USER` (listener).

> **A note on this build:** every file has been syntax-checked
> (`node --check`), and the design/queries were written and reviewed
> carefully against the Prisma schema — but this sandbox's network policy
> blocks `binaries.prisma.sh`, which `prisma generate` needs to download the
> query engine. That means **I could not actually run `prisma generate`,
> apply a migration, or boot the server against a live database from here.**
> Please run the steps below in your own environment before treating this as
> verified end-to-end — if anything doesn't compile against your Postgres
> instance, it's most likely a small mismatch I couldn't catch without a
> live DB, and easy to fix.

## Setup

```bash
cd backend
npm install
cp .env.example .env         # then edit JWT secrets, DATABASE_URL, etc.

# Option A: spin up local Postgres with Docker
docker compose up -d

# Generate the Prisma client + apply the schema
npx prisma generate
npx prisma migrate dev --name init

# Seed demo data (same accounts as the frontend mock layer)
npm run seed

# Start the API (auto-restarts on change via --watch)
npm run dev
```

API listens on `http://localhost:5000` by default. Health check: `GET /health`.

## Demo accounts (after `npm run seed`)

| Role     | Email              | Password   |
|----------|---------------------|------------|
| Listener | priya@v1drop.io     | user1234   |
| Artist   | mira@v1drop.io      | artist123  |
| Admin    | admin@v1drop.io     | admin123   |

## Auth design

- **Access token**: short-lived JWT (default 15m), returned in the JSON body
  of login/signup/refresh. The frontend should keep this in memory (not
  localStorage) and send it as `Authorization: Bearer <token>`.
- **Refresh token**: a random opaque token (not a JWT) — only its SHA-256
  hash is stored in the `refresh_tokens` table, set as an **httpOnly,
  sameSite=lax cookie** scoped to `/api/auth`. `POST /api/auth/refresh`
  rotates it (old one is revoked, a new one issued). Reuse of an
  already-revoked refresh token revokes *every* session for that user —
  a basic stolen-token defense.
- **Passwords**: hashed with bcrypt (12 rounds), never returned in any
  response (`UserModel.toPublic` strips `passwordHash`).
- **RBAC**: `authenticate` middleware verifies the JWT and loads the user
  row; `requireRole(...)` gates entire routers (e.g. every `/api/admin/*`
  route requires `ADMIN`); `requireOwnerOrAdmin(getOwnerId)` lets a resource
  owner (e.g. the artist who uploaded a track) OR an admin through, and
  rejects everyone else with 403.
- **Rate limiting** on `/api/auth/*` to slow brute-force attempts.
- **Validation**: every request body/query/params is parsed through a `zod`
  schema before it reaches a controller — invalid input never touches Prisma.

## API reference

### Auth — `/api/auth`
| Method | Path | Access | Notes |
|---|---|---|---|
| POST | `/signup` | public | `role` must be `USER` or `ARTIST` — admins are seed-only |
| POST | `/login` | public | |
| POST | `/refresh` | public (cookie) | rotates refresh token |
| POST | `/logout` | public (cookie) | revokes the current refresh token |
| GET | `/me` | authenticated | current user profile |

### Tracks — `/api/tracks`
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/` | public | listeners/anon see `APPROVED` only; query: `status`, `search`, `sort`, `artistId` |
| GET | `/:id` | public | 404s a non-approved track unless you're the owner/admin |
| POST | `/` | ARTIST | creates a track with `status: PENDING` |
| PATCH | `/:id` | owner artist or ADMIN | |
| DELETE | `/:id` | owner artist or ADMIN | |
| POST | `/:id/play` | public | increments play count on approved tracks |
| POST | `/:id/vote` | authenticated | body `{ type: "UP" \| "DOWN" }`, one vote/track/user (upsert) |
| GET | `/:id/comments` | public | |
| POST | `/:id/comments` | authenticated | awards points automatically (see below) |

### Comments — `/api/comments`
| Method | Path | Access | Notes |
|---|---|---|---|
| POST | `/:id/boost` | comment owner | spends 25 pts to pin the review to the top |

### Artist dashboard — `/api/artist` (role: `ARTIST`)
`GET /tracks` (own tracks + stats), `GET /wallet` (balance + ledger)

### Listener dashboard — `/api/user` (role: `USER`)
`GET /wallet`, `GET /profile`

### Admin — `/api/admin` (role: `ADMIN`)
`GET /users`, `PATCH /users/:id/verify`, `PATCH /users/:id/points`,
`GET /tracks` (all statuses), `PATCH /tracks/:id/status`,
`GET /analytics`, `GET /reports`, `GET /ledger`

## Gamification rules (`src/utils/points.js`)

- Review < 40 characters → **+2 pts**
- Review ≥ 40 characters ("constructive") → **+15 pts**
- Pinning your own review to the top of a thread → **-25 pts**
- Admins can freely credit/debit any user's balance via `/api/admin/users/:id/points`

## Connecting the React frontend

Replace the mock functions in the frontend's `src/lib/AppContext.jsx` with
`fetch` calls to these endpoints (send `credentials: 'include'` so the
refresh cookie flows), store the access token in React state, and add a
silent-refresh call to `/api/auth/refresh` on 401s / app load. No other
frontend file needs to change — every page already goes through `useApp()`.
