# Spark ✨ — Dating + Couples App

A fullstack dating and couples app for straight adults (18+).

## Two Worlds

- **Discover** — Swipe-based matchmaking with AI compatibility scores
- **Couples Space** — Private world for two with Games, Felt, Photos & Days

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 14 (App Router) + Tailwind CSS |
| Backend | Node.js + Express |
| Database | PostgreSQL + Prisma ORM |
| Realtime | Socket.io |
| Auth | JWT (localStorage) |
| Storage | Cloudflare R2 |
| AI | Anthropic Claude API |
| Deploy | Vercel + Railway |

---

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL database
- (Optional) Cloudflare R2 account
- (Optional) Anthropic API key

### 1. Backend

```bash
cd backend
npm install
```

Copy `.env` and fill in your values:
```
DATABASE_URL="postgresql://user:password@localhost:5432/spark_db"
JWT_SECRET="your-secret-key"
ANTHROPIC_API_KEY="sk-ant-..."
CLOUDFLARE_R2_BUCKET="spark-media"
CLOUDFLARE_R2_ENDPOINT="https://your-account-id.r2.cloudflarestorage.com"
CLOUDFLARE_R2_ACCESS_KEY="..."
CLOUDFLARE_R2_SECRET_KEY="..."
```

Run migrations and seed:
```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

Start the server:
```bash
npm run dev
```

Backend runs at `http://localhost:5000`

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:3000`

---

## Demo Accounts

After seeding, use these accounts:
- `alice@demo.com` / `password123` (female)
- `bob@demo.com` / `password123` (male)

Login with both to simulate swipes and matching.

---

## App Flow

```
Register → Onboarding → Discover (swipe) → Match → Chat
                                                    ↓
                                             Couple Proposal
                                                    ↓
                                          Couples Dashboard
                                     ┌────────────┼──────────────┐
                                   Games        Felt          Photos
                                  (5 types)  (moods/notes)  (AI captions)
                                                    │
                                              Days Together
```

---

