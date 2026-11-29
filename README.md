# Saathi - Your voice companion

## 🌟 Overview
Saathi is a voice-first web app that helps elderly people in India navigate daily life through conversation — no typing required. Built with React/Next.js, SQLite, and Sarvam AI for Indian-language speech. Tagline: **Your voice companion**.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm 9+

### Installation
```bash
cd saathi
npm install
cp .env.example .env.local
# Edit .env.local with your API keys
npm run db:migrate
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in Chrome on Android or desktop.

### Demo Login (pre-seeded)
- **Family Creator**: `demo@saathi.app` / `demo1234`
- **Individual**: `ramu@saathi.app` / `demo1234`
- Tap a profile photo on the "Who is talking?" screen to start immediately.

---

## 🔑 Environment Variables

Create `.env.local` in the project root:

```env
# Sarvam AI - Speech-to-Text and Text-to-Speech
# Get your key at https://www.sarvam.ai/
SARVAM_API_KEY=your_sarvam_api_key_here

# LLM for "Ask Anything" feature
# Using Google Gemini (free tier available)
# Get key at https://aistudio.google.com/app/apikey
GEMINI_API_KEY=your_gemini_api_key_here

# JWT Secret for auth (generate with: openssl rand -base64 32)
JWT_SECRET=change_this_to_a_long_random_string_in_production

# SQLite database path (relative to project root)
DATABASE_URL=./saathi.db

# Base URL (for invite links)
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

---

## 🏗 Architecture

```
saathi/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── (auth)/             # Auth pages (login, signup)
│   │   ├── (app)/              # Protected app pages
│   │   │   ├── home/           # "Who is talking?" screen
│   │   │   ├── talk/           # Main voice interface
│   │   │   ├── reminders/      # Medicine reminders
│   │   │   ├── family/         # Family dashboard
│   │   │   └── emergency/      # Emergency button
│   │   └── api/                # API routes (backend)
│   │       ├── auth/           # Login, signup, JWT
│   │       ├── stt/            # Speech-to-text (Sarvam)
│   │       ├── tts/            # Text-to-speech (Sarvam)
│   │       ├── ask/            # LLM question answering
│   │       ├── reminders/      # CRUD for reminders
│   │       ├── messages/       # Family messaging
│   │       └── emergency/      # Emergency alerts
│   ├── components/             # Reusable UI components
│   │   ├── voice/              # MicButton, ListeningAnimation, etc.
│   │   ├── layout/             # AppShell, Header
│   │   └── ui/                 # BigButton, ProfileCard, etc.
│   ├── lib/                    # Shared utilities
│   │   ├── db.ts               # SQLite singleton
│   │   ├── auth.ts             # JWT helpers
│   │   ├── sarvam.ts           # Sarvam API client
│   │   └── intent.ts           # Voice intent parser
│   └── types/                  # TypeScript types
├── scripts/
│   ├── migrate.js              # DB schema migration
│   └── seed.js                 # Demo data seeder
├── public/
│   └── avatars/                # Default profile avatars
└── .env.example
```

## 🗄 Data Model

```sql
users       (id, email, phone, password_hash, created_at)
families    (id, name, creator_user_id, created_at)
profiles    (id, name, role, language, photo_url, family_id, user_id, created_at)
invites     (code, family_id, created_by, expires_at, used_at)
reminders   (id, profile_id, medicine_name, dose_time, days, active, created_at)
reminder_logs (id, reminder_id, scheduled_at, taken_at, skipped)
messages    (id, from_profile_id, to_family_id, content, type, created_at)
emergency_alerts (id, profile_id, family_id, created_at)
```

## 🎙 Voice Flow

1. User taps the **big orange mic button**
2. Audio is recorded in the browser (MediaRecorder API)
3. Audio blob → `POST /api/stt` → Sarvam `saaras:v3` → transcript
4. Transcript → intent parser → action
5. Action result text → `POST /api/tts` → Sarvam Bulbul → audio
6. Audio plays back; response also shown as large text
7. Fallback: if Sarvam STT fails, browser's `webkitSpeechRecognition` is used

## 🌐 Supported Languages
- **Hindi** (`hi-IN`) — default for elders
- **English** (`en-IN`) — Indian English
- **Hinglish** — auto-detected, mixed responses

## 🏥 Features (V1)
- ✅ Medicine reminders (voice-set, in-app notification at time)
- ✅ Ask anything (Gemini LLM, ≤3 sentences, plain language)
- ✅ Call/message family (voice note to family feed)
- ✅ Family dashboard (read-only: reminders, messages, medicine log)
- ✅ Emergency button (notifies all family members)
- ✅ Demo seed data (Sharma family with 4 members)

## 🔒 Security Notes
- API key is **never** sent to the browser — all Sarvam calls go through `/api/stt` and `/api/tts`
- Passwords are bcrypt-hashed
- JWT tokens stored in httpOnly cookies
- Invite codes expire in 72 hours

## 📱 UX Rules
- Minimum font size: 22px (scaleable, high contrast)
- Minimum button height: 64px
- No hidden menus — single clean action per screen
- Warm pastel palette: soft orange (`#E8734A`), cream (`#FFF8F0`)
- Every response is spoken aloud via TTS in Devanagari script for Hindi
- Loading states have spoken feedback
- Fallback to browser SpeechRecognition and SpeechSynthesis with visible console warnings

## 🛠 Development

```bash
# Run migrations fresh
rm -f saathi.db && npm run db:migrate && npm run db:seed

# Check DB contents
sqlite3 saathi.db ".tables"
sqlite3 saathi.db "SELECT * FROM profiles;"
```

## 📦 Key Dependencies
| Package | Purpose |
|---------|---------|
| `next` 14 | Full-stack React framework |
| `better-sqlite3` | Embedded SQLite (synchronous, fast) |
| `bcryptjs` | Password hashing |
| `jsonwebtoken` | Auth tokens |
| `node-cron` | Reminder scheduler |
| `openai` | Gemini API (OpenAI-compatible) |
| `uuid` | Invite code generation |
