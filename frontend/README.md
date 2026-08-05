# v1drop — Frontend

A fully functional React frontend for the v1drop creator music platform,
wired to the real **v1drop backend** (Express + Prisma + PostgreSQL) — see
`../backend`. Three separate experiences — **Listener**, **Artist**, and
**Admin** — live behind one login, with role-based routing and dashboards.

## Quick start

```bash
npm install
cp .env.example .env     # point VITE_API_URL at your running backend
npm run dev
```

Make sure the backend (`../backend`) is running first — see its README for
setup (Prisma + PostgreSQL + seed data). By default this expects the API at
`http://localhost:5000/api`.

## Demo accounts

Same accounts seeded by the backend (`npm run seed` there, or the SQL insert
script if you seeded via Supabase's SQL editor):

| Role     | Email              | Password   |
|----------|---------------------|------------|
| Listener | priya@v1drop.io     | user1234   |
| Artist   | mira@v1drop.io      | artist123  |
| Admin    | admin@v1drop.io     | admin123   |

New accounts can also be created from the Signup page as a **Listener** or
**Artist** (Admin accounts are backend-seeded only).

## How it talks to the backend

- `src/lib/api.js` — a thin `fetch` wrapper (`request(path, opts)`) that
  always sends `credentials: 'include'` (for the httpOnly refresh-token
  cookie) and attaches `Authorization: Bearer <token>` when given one.
- `src/lib/AppContext.jsx` — owns the access token (in memory, never
  localStorage) and `currentUser`. On load it silently calls
  `POST /auth/refresh` to resume a session from the cookie. `apiRequest(path, opts)`
  is the request function every page uses; on a 401 it automatically retries
  once after a silent refresh. It also exposes small convenience wrappers
  (`voteTrack`, `addComment`, `boostComment`, `addTrack`, `verifyArtist`,
  `moderateTrack`, `adjustPoints`) used across pages.
- **Every page now fetches its own data** directly from the API on mount
  (`useEffect` + `apiRequest`) instead of reading from a shared mock store —
  e.g. the listener feed calls `GET /tracks`, the artist dashboard calls
  `GET /artist/tracks`, admin pages call their respective `/admin/*`
  endpoints. Comments are lazy-loaded per track when a thread is opened
  (`GET /tracks/:id/comments`), keeping the feed itself light.
- `src/lib/PlayerContext.jsx` is unchanged — it's a pure client-side
  `<audio>` controller and never talks to the backend directly.
- `src/lib/mockData.js` still exists and is used **only** for the decorative
  feed preview on the public landing page (`pages/Landing.jsx`) — it's not
  read by any authenticated page anymore.

## Known limitation: track uploads

The backend doesn't yet accept raw audio file uploads/storage — `POST
/tracks` requires `audioUrl` to already be a public URL. `pages/artist/Upload.jsx`
attaches a rotating sample track under the hood so the full flow (upload →
pending → admin approval → live in feed) still works end-to-end for a demo.
Wiring real file uploads means adding Supabase Storage (or S3/Cloudinary)
on the backend and swapping that one stand-in array for an actual upload call.

## Project structure

```
src/
  lib/
    api.js               // low-level fetch wrapper
    AppContext.jsx        // auth + apiRequest + shared action helpers
    PlayerContext.jsx     // global <audio> playback state (unchanged)
    mockData.js           // landing-page preview data only
  components/
    layout/                // PublicNavbar, DashboardShell, ProtectedRoute
    player/                 // PlayerBar, Equalizer
    feed/                   // TrackCard, CommentSection (both API-driven)
    ui/                     // Button, Badge, Card, Avatar, StatPill, EmptyState
  pages/
    Landing.jsx, Login.jsx, Signup.jsx, NotFound.jsx
    user/    Feed.jsx, Wallet.jsx
    artist/  MyTracks.jsx, Upload.jsx, Wallet.jsx
    admin/   Overview.jsx, Verification.jsx, Moderation.jsx, Directory.jsx, Economy.jsx
```
