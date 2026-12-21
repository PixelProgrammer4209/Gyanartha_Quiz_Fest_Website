# Gyanartha Quiz Fest 2027

Official website and registration portal for **Gyanartha Quiz Fest 2027**, hosted by the **Gyanartha Quiz Club, Government Engineering College, Thrissur**.

- **Format:** 2-day fest · 4 quizzes (2 per day) · Open to school students, college students, and working professionals
- **Team Size:** 1 to 4 members (lone wolves allowed)
- **Target Launch:** January 2027 (2nd week)
- **Event Date:** March 2027 (TBD — configurable from the Admin panel)

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React + Vite + Tailwind CSS |
| **Backend** | Node.js + Express |
| **Database** | PostgreSQL |
| **Auth & Security** | Email/Password (`bcrypt`/`argon2`) · `HttpOnly` session cookies · RBAC middleware (`admin` / `organizer`) · Rate limiting |
| **Email** | Nodemailer (Club SMTP) |
| **Deployment** | Docker Compose + Nginx (College Server Room) |

---

## Features

### Public
- Mobile-first landing page with the 4 quiz listings, rules, schedule, FAQ, and venue details
- Single-form multi-quiz registration supporting teams of 1–4 members
- Configurable payment verification step (manual UPI + UTR/screenshot or finalized club flow)
- Clear spectator notice (audience attendance is free)

### Organiser & Admin Dashboard (`/admin`)
- Role-based access control (**Admin** vs **Organizer**) enforced on every backend route
- Filter/search registrations by quiz, category, and payment status
- Payment verification & fest-day check-in toggles
- CSV export per quiz
- No-code **Settings** panel (Admin only) to update fest dates, fees, UPI QR/ID, WhatsApp link, and open/close toggles

---

## Repository Structure

```text
├── frontend/     # React + Vite app
├── backend/      # Express API, auth/RBAC middleware, mailer, uploads
├── database/     # SQL migrations and seed scripts
├── nginx/        # Reverse proxy and static serving config
├── .env.example  # Environment variable template
└── docker-compose.yml
