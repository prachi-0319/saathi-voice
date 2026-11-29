# Saathi - Your voice companion

Saathi is a voice-first web app that helps elderly people in India navigate daily life through conversation — no typing required. Designed mobile-first for 375px screens with a soft warm pastel aesthetic, high contrast, large readable text (18px+), and large tap targets (min 48px).

---

## 🚀 Quick Start with Docker (Recommended)

Run the entire application with one command — **no API keys required**!

```bash
# 1. Clone the repository
git clone https://github.com/prachi-0319/saathi-voice.git
cd saathi-voice

# 2. Build and start with Docker Compose (no .env file needed)
docker compose up --build
```

Open [http://localhost:3000](http://localhost:3000) in Chrome on Android or desktop.

> **Data Persistence**: SQLite data is automatically initialized with demo profiles and persisted across restarts inside the Docker volume `saathi_data` (`/app/data/saathi.db`).

---

## ⚡ What Works With NO API Keys

Saathi is built to be completely usable and demo-ready with **zero configuration or external keys**:

| Feature | Without API Keys (Default) | With Optional Keys (`.env`) |
|---|---|---|
| **Voice Speech-to-Text (STT)** | ✅ Built-in browser `webkitSpeechRecognition` (Chrome on Android/desktop) | Sarvam AI `saaras:v3` |
| **Voice Text-to-Speech (TTS)** | ✅ Built-in browser `speechSynthesis` in Hindi & Indian English | Sarvam AI Bulbul (`bulbul:v4-flash` / `bulbul:v3`) |
| **Medicine Reminders** | ✅ Add by voice or tap, view daily card schedule, mark "I took it" | Same |
| **Family Feed & Messaging** | ✅ Send voice notes, view family timeline, status check | Same |
| **Family Invites** | ✅ Generate 6-letter invite codes, 1-click copy, WhatsApp share | Same |
| **Emergency SOS Alert** | ✅ One-tap emergency broadcast to family feed with timestamps | Same |
| **"Ask Anything" Voice Q&A** | ✅ Shows friendly guidance explaining AI key is not set; never crashes | Google Gemini LLM answers |
| **Demo Login** | ✅ Instant 1-click login with pre-seeded Sharma family | Same |

---

## 🔑 Optional Environment Variables

If you want to enable cloud-based speech or generative AI answers, copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Edit `.env.local`:
```env
# Optional: Sarvam AI API Key (https://www.sarvam.ai/)
SARVAM_API_KEY=your_sarvam_api_key_here

# Optional: Google Gemini API Key (https://aistudio.google.com/app/apikey)
GEMINI_API_KEY=your_gemini_api_key_here

# JWT Auth Secret (has safe local dev default)
JWT_SECRET=change_this_to_a_long_random_string_in_production

# Database URL
DATABASE_URL=./saathi.db

# Base URL for family invite links
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

> 🔒 **Security Notice**: Never commit `.env` or `.env.local`. Both are ignored by `.gitignore`.

---

## 👨‍👩‍👧‍👦 Demo Accounts (Pre-Seeded)

The app automatically seeds a demo family on first start. You can log in with:

- **Family Creator / Admin**: `demo@saathi.app` (Password: `demo1234`)
- **Son**: `arjun@saathi.app` (Password: `demo1234`)
- **Daughter**: `priya@saathi.app` (Password: `demo1234`)
- **Solo User**: `ramu@saathi.app` (Password: `demo1234`)

On the **"Who is talking?"** screen, tap **Dadu** or **Dadi** to immediately test the voice interface.

---

## 🛠 Running Locally (Without Docker)

```bash
# 1. Install dependencies
npm install

# 2. Initialize database (migrates & seeds demo data automatically)
npm run db:init

# 3. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## 🎨 Mobile-First UI & Elder Accessibility

- **Designed for 375px mobile screens first**: Full responsive layout with zero horizontal overflow.
- **Large readable text**: 18px+ body text, 24px+ headings, high-contrast dark tones on warm cream canvas.
- **Accessible tap targets**: Minimum 48px to 64px button height, no hidden submenus.
- **Soft Pastel Palette**:
  - Warm cream canvas (`#FFFDF9`)
  - Pastel peach primary (`#FFF0E8`, `#F07A48`)
  - Pastel sky secondary (`#EBF4FA`, `#4D8AB5`)
  - Pastel mint success (`#EDF7F0`, `#3A9659`)
  - Pastel rose alert (`#FDF0F0`, `#D94242`)
- **Warm rounded shapes**: `rounded-3xl` cards, gentle shadows, no heavy borders.
- **One clear action per screen**: Voice home with central mic button, simple icon cards.

---

## 🏗 Architecture

```text
saathi-voice/
├── Dockerfile                  # Production container build with native better-sqlite3
├── docker-compose.yml          # Single-command setup with SQLite data volume
├── .env.example                # Documented placeholder env file
├── src/
│   ├── app/
│   │   ├── (auth)/             # Login and signup screens
│   │   ├── (app)/
│   │   │   ├── home/           # "Who is talking?" profile selection
│   │   │   ├── talk/           # Central voice interface (giant mic button)
│   │   │   ├── reminders/      # Medicine reminders list & "I took it" logging
│   │   │   ├── family/         # Family feed, members, and invite code generator
│   │   │   └── emergency/      # One-tap SOS emergency alert
│   │   └── api/                # Next.js API routes (STT, TTS, Ask, Auth, DB)
│   ├── components/
│   │   ├── layout/AppShell.tsx # Mobile-first header and bottom navigation
│   │   ├── ui/                 # BigButton, ProfileCard
│   │   └── voice/              # MicButton, ResponseCard, useVoice hook
│   └── lib/                    # SQLite singleton, Sarvam client, Intent parser
└── scripts/
    ├── init-db.js              # Auto-migrates & seeds on fresh container start
    ├── migrate.js              # SQLite schema migration
    └── seed.js                 # Demo data seeder
```
