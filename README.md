# Gyanartha Quiz Fest 2027

## Project Structure

This is the official website and backend system for the Gyanartha Quiz Fest 2027, a college-level inter-college quiz competition.

### Folders Overview

- **frontend/** - React + Vite + Tailwind CSS client application
- **backend/** - Node.js + Express API server
- **database/** - SQL migrations and seed scripts
- **nginx/** - Reverse proxy configuration
- **uploads/** - Payment screenshot storage (gitignored, mounted volume)

### Quick Start

1. **Install dependencies:**
   ```bash
   cd frontend && npm install
   cd ../backend && npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your actual values (DATABASE_URL, JWT_SECRET, etc.)
   ```

3. **Database setup:**
   ```bash
   # Run migrations
   psql -U postgres -d gyanartha_quiz_fest -f database/migrations/001_init.sql
   
   # Seed initial data
   cd backend && npm run seed
   ```

4. **Start development servers:**
   ```bash
   # Option 1: Using docker-compose (recommended)
   docker-compose up --build
   
   # Option 2: Manual development
   # Terminal 1:
   cd frontend && npm run dev
   # Terminal 2:
   cd backend && npm run dev
   ```

### Available Scripts

#### Frontend
- `npm run dev` - Start Vite dev server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

#### Backend
- `npm run dev` - Start with nodemon
- `npm run seed` - Run database seeding
- `npm test` - Run tests

### Features

- Multi-team registration (1-4 members per team)
- UPI payment integration
- Admin dashboard with registration verification and check-in
- CSV export of registrations
- Role-based access (participant/organizer/admin)
- Rate limiting on auth endpoints
- WhatsApp group link generation

### Tech Stack

**Frontend:**
- React 18 + React Router
- Vite 6 + ES Modules
- Tailwind CSS + DaisyUI

**Backend:**
- Node.js + Express
- PostgreSQL (via pg pool)
- Nodemailer for email
- JWT for authentication
- Multer for file uploads

**DevOps:**
- Docker + Docker Compose
- Nginx reverse proxy
- Rate limiting middleware

### Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to your fork
5. Submit a Pull Request

### License

MIT