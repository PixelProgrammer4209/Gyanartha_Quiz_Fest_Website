# Gyanartha Quiz Fest 2027

Official website and registration portal for **Gyanartha Quiz Fest 2027**, hosted by the **Gyanartha Quiz Club, Government Engineering College, Thrissur**.

- **Format:** 2-day fest · 4 quizzes · teams of 1–4 members
- **Open to:** School students, college students, and working professionals
- **Stack:** React + Vite + Tailwind CSS · Node.js + Express · PostgreSQL · Nginx · Docker Compose

---

## Project Structure

```text
.
├── frontend/                # React + Vite + Tailwind app
│   ├── public/assets/       # Placeholder logo + 4 quiz posters (swap these)
│   ├── src/data/placeholders.js  # All default fest copy + asset mapping
│   └── vite.config.js       # Dev proxy: /api -> http://localhost:5000
├── backend/                 # Express API, auth/RBAC, uploads, mailer
│   ├── Dockerfile
│   └── uploads/             # Payment screenshots (mounted volume, gitignored)
├── database/
│   ├── migrations/001_init.sql
│   └── seeds/001_seed.sql
├── nginx/nginx.conf         # SPA fallback, /api proxy, security headers
├── docker-compose.yml       # postgres + backend + frontend (Nginx)
└── .env.example             # Environment variable template
```

---

## Local Development

### Prerequisites

- Node.js 20+ (Node 22 recommended)
- PostgreSQL 15+
- An empty PostgreSQL database (for example `gyanartha_quiz_fest`)

### 1. Set up the database

```bash
createdb gyanartha_quiz_fest   # or create it with pgAdmin / psql
psql -U postgres -d gyanartha_quiz_fest -f database/migrations/001_init.sql
psql -U postgres -d gyanartha_quiz_fest -f database/seeds/001_seed.sql
```

The seed sets `registrations_open` to `false`; turn it on from **Admin → Settings & Quizzes** when you are ready to accept registrations.

### 2. Configure the backend

```bash
cp .env.example backend/.env
```

Edit `backend/.env` for local development:

```env
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/gyanartha_quiz_fest
SESSION_SECRET=replace-with-a-long-random-string-at-least-32-chars
FRONTEND_URL=http://localhost:5173
UPLOAD_DIR=./uploads
MAX_UPLOAD_MB=3
# Optional — leave SMTP_USER/SMTP_PASS empty to skip sending emails locally
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
```

> `backend/.env` is gitignored. Do not commit real secrets.

### 3. Install dependencies and seed the first admin

```bash
cd backend && npm install && node src/seedAdmin.js && cd ..
cd frontend && npm install && cd ..
```

`seedAdmin.js` creates the default admin account (`admin@gyanartha.local` / `ChangeMe123!`). Change these credentials before any real deployment.

### 4. Run the dev servers

In one terminal:

```bash
cd backend
npm run dev
```

In a second terminal:

```bash
cd frontend
npm run dev
```

- Frontend: <http://localhost:5173>
- Backend health check: <http://localhost:5000/api/health>
- Admin login: <http://localhost:5173/admin/login>

Vite proxies all `/api/*` requests to `http://localhost:5000`, and the frontend uses `credentials: "include"` so the session cookie works in both dev and production.

### 5. Verify the production build

```bash
cd frontend
npm run build
```

The output is written to `frontend/dist/`.

---

## Docker Run

The root `docker-compose.yml` starts three services:

| Service | Description |
| :--- | :--- |
| `postgres` | PostgreSQL 16 with a persistent `postgres_data` volume |
| `backend` | Express API, uploads mounted at `/app/uploads` from `./backend/uploads` |
| `frontend` | Multi-stage React build served by Nginx on port 80 |

### 1. Create the environment file

```bash
cp .env.example .env
```

Edit `.env` and set at least:

```env
POSTGRES_PASSWORD=choose-a-strong-password
SESSION_SECRET=choose-a-long-random-secret-at-least-32-chars
FRONTEND_URL=http://localhost
# Set to true only when serving over HTTPS
COOKIE_SECURE=false
HTTP_PORT=80
# Optional SMTP settings for verification emails
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
```

### 2. Build and start

```bash
docker compose up --build -d
```

Open <http://localhost> (or the port set in `HTTP_PORT`).

- On first start, PostgreSQL automatically runs `database/migrations/001_init.sql` and `database/seeds/001_seed.sql`.
- The backend automatically runs `node src/seedAdmin.js` before starting, creating `admin@gyanartha.local` / `ChangeMe123!` if no admin exists.
- Uploaded screenshots are stored in `./backend/uploads` on the host and are only accessible through the authenticated admin screenshot endpoint — never exposed directly by Nginx.
- Nginx proxies `/api/*` to `backend:5000`, falls back to `index.html` for React Router, limits request bodies to `5M`, and returns `404` for `/uploads/*`.

Useful commands:

```bash
docker compose logs -f backend   # API logs
docker compose ps                # service status
docker compose down              # stop containers (keeps data)
docker compose down -v           # stop and delete the Postgres volume (destructive)
```

> If you already have an old PostgreSQL volume without the schema, either run the SQL files manually or reset the volume with `docker compose down -v` on a fresh setup.

---

## Swapping the Logo, Posters, and Copy

Everything visual can be swapped in one place:

| What to change | Exact file path | Notes |
| :--- | :--- | :--- |
| **Logo / favicon** | `frontend/public/assets/logo.svg` | Replace this file to update the navbar, hero, login, dashboard, and favicon. |
| **Quiz poster 1** | `frontend/public/assets/quiz-1.svg` | Used for quiz id `1` / slug `quiz-1` (Day 1). |
| **Quiz poster 2** | `frontend/public/assets/quiz-2.svg` | Used for quiz id `2` / slug `quiz-2` (Day 1). |
| **Quiz poster 3** | `frontend/public/assets/quiz-3.svg` | Used for quiz id `3` / slug `quiz-3` (Day 2). |
| **Quiz poster 4** | `frontend/public/assets/quiz-4.svg` | Used for quiz id `4` / slug `quiz-4` (Day 2). |
| **Fest default copy** | `frontend/src/data/placeholders.js` | Fest name/year, hero text, 3-step guide, schedule headings, CTA labels, fallback dates/venue, footer note, asset paths. |

- If you keep the same filenames (`.svg`), simply overwrite the files and rebuild/refresh.
- If you switch to different filenames or formats (for example `.png` or `.webp`), update the paths in `frontend/src/data/placeholders.js` (`ASSETS.logo`, `ASSETS.posters`, and the fallback in `posterForQuiz`) and update the favicon path in `frontend/index.html`.
- Live fest details (`fest_dates`, `venue`, `upi_id`, `whatsapp_group_link`, `registrations_open`) and each quiz's title, description, slot, fee, prize pool, quizmaster, and open status are edited from **Admin → Settings & Quizzes** (stored in the database). Initial seed values live in `database/seeds/001_seed.sql`.

---

## Features

### Public
- Mobile-first landing page with hero details, 3-step registration guide, and Day 1/Day 2 quiz schedule cards
- Single-form multi-quiz registration with live fee total, teams of 1–4 members, UPI ID copy button, UTR entry, and optional screenshot upload (JPG/PNG/WebP, max 3 MB)
- Clear closed-registration banner and disabled submission when `registrations_open` is not `"true"`
- Confirmation screen with the generated registration code

### Admin & Organizer Dashboard (`/admin`)
- Session restored via `GET /api/auth/me`; role-based access (`admin` vs `organizer`)
- **Registrations tab:** search by code/team/UTR, filter by payment status, detail view with members and quizzes, protected screenshot preview modal, Verify / Reject with optional note, email status badge, and fest-day check-in toggle
- **Settings & Quizzes tab (admin only):** edit fest dates, venue, UPI ID, WhatsApp group link, registrations open toggle, and each quiz's details/fee/open status

---

## Environment Variables

See `.env.example` for the full template. Key variables:

- `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` — Docker PostgreSQL credentials
- `DATABASE_URL` — PostgreSQL connection string
- `SESSION_SECRET` — session cookie signing secret (use a long random value)
- `FRONTEND_URL` — allowed CORS origin
- `COOKIE_SECURE` — set `true` only behind HTTPS; use `false` for local HTTP Docker runs
- `UPLOAD_DIR`, `MAX_UPLOAD_MB` — screenshot storage location and size limit
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` — optional SMTP settings for verification emails
- `HTTP_PORT` — host port for Docker Nginx
- `VITE_API_URL` — optional frontend API base URL; leave empty to use same-origin `/api`
