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

## API Reference

### Auth
- `POST /api/auth/register` — `{ email, password, name, age, gender }`
- `POST /api/auth/login` — `{ email, password }`
- `GET /api/auth/me` — returns user + couple

### Discover
- `GET /api/discover/profiles?minAge=18&maxAge=45&limit=10`
- `POST /api/discover/swipe` — `{ targetId, direction: like|pass|super }`

### Matches
- `GET /api/matches`
- `GET /api/matches/:id`

### Couples
- `POST /api/couples/propose` — `{ matchId, partnerId }`
- `GET /api/couples/me`
- `PATCH /api/couples/me` — `{ coupleName, coupleEmoji }`
- `POST /api/couples/pair-mood` — `{ emoji, label }`

### Messages
- `GET /api/messages?matchId=&coupleId=`
- `POST /api/messages` — `{ matchId?, coupleId?, content, type }`

### Games
- `POST /api/games/start` — `{ type, matchId?, coupleId? }`
- `GET /api/games/card/:type` — `type: truth|dare|would_you_rather|trivia|how_well`
- `POST /api/games/:gameId/move` — `{ action, data }`

### Photos
- `POST /api/photos` — multipart form: `coupleId` + `photo` file
- `GET /api/photos/:coupleId`

### Felt
- `POST /api/felt` — `{ emoji, note, type: daily|love_note|gratitude|conflict }`
- `GET /api/felt?type=&limit=`

### Days
- `POST /api/days` — `{ summary, mood, highlight }`
- `GET /api/days/:coupleId`

---

## Socket.io Events

### Client → Server
| Event | Payload |
|---|---|
| `join_room` | `{ roomId }` |
| `send_message` | `{ roomId, content, type }` |
| `typing` | `{ roomId }` |
| `stop_typing` | `{ roomId }` |
| `pair_mood_update` | `{ coupleId, emoji, label }` |
| `game_move` | `{ gameId, action, data }` |

### Server → Client
| Event | Payload |
|---|---|
| `new_message` | `{ message }` |
| `user_typing` | `{ userId }` |
| `user_stop_typing` | `{ userId }` |
| `new_match` | `{ match }` |
| `pair_mood_updated` | `{ pairMood }` |
| `game_updated` | `{ game, move }` |
| `user_online` | `{ userId }` |
| `user_offline` | `{ userId }` |
| `couple_created` | `{ couple }` |

---

## Deployment

### Backend → Railway
1. Push to GitHub
2. Connect Railway to your repo
3. Set environment variables
4. Railway auto-deploys

### Frontend → Vercel
1. Push frontend folder to GitHub (or monorepo)
2. Import to Vercel
3. Set `NEXT_PUBLIC_API_URL` to your Railway URL
4. Deploy

---

## AI Features

All Claude prompts are in `backend/src/lib/ai.js`:

1. **Compatibility score** — analyzes shared interests, returns score + reason
2. **Photo caption** — generates romantic captions for couple photos  
3. **Day summary** — enhances day entries with warm reflection

Falls back gracefully if API key is not configured.
