# Saathi - Your voice companion

Saathi is a voice-first web app that helps elderly people in India navigate daily life through conversation — no typing required. Designed mobile-first for 375px/390px screens with a soft warm pastel aesthetic, high contrast, large readable text (18px+), and large tap targets (min 48px).

---

## 🌟 Core Features (Phase 1)

### Feature 1: Proactive Morning Check-in
- **Configurable Schedule**: Per-profile check-in time (default `8:00 AM`, editable in Profile).
- **Proactive Voice Greeting**: On the Talk screen, if the elder has not checked in today, Saathi speaks first in the profile's language (Hindi, English, Hinglish, or regional) greeting by name: *"Good morning Dadu! Did you take your morning medicine? And how are you feeling?"*
- **Multimodal Interaction**: The elder answers naturally by voice or by tapping big accessible buttons:
  - 🟢 **Yes, took medicine** (`हाँ, ले ली`)
  - 🟡 **No, not yet** (`नहीं, अभी नहीं`)
  - 🔴 **Not feeling well** (`तबीयत ठीक नहीं है`)
- **Smart Intent Parser**: Matches voice answers across Hindi, English, and regional Indian languages. If an answer is unclear, Saathi politely asks once more; if still unclear, it is safely logged as `"unclear"`.
- **Family Feed Sync**: Check-in results instantly post to the family Feed as a reassuring update: *"Dadu took his morning medicine and feels fine."*
- **Instant Demo Trigger**: "Test check-in now" button in Settings allows demonstrating the check-in immediately without waiting for 8:00 AM.
- **Keyless Fallback**: Operates smoothly with no API keys using browser SpeechSynthesis and SpeechRecognition with a gentle fallback indicator.

### Feature 2: Caregiver Alert Preview (Simulated Escalation)
- **Escalation Tiers**:
  - **Tier 1 (Routine)**: Check-in completed.
  - **Tier 2 (Nudge)**: Medicine not confirmed 60 minutes after scheduled time, or check-in window missed.
  - **Tier 3 (Emergency)**: SOS pressed, or no check-in response for 2.5 hours (150 minutes).
- **Alerts Timeline**: Dedicated "Caregiver Alerts & Escalations" timeline on the Family tab (members' view), colour-coded by tier:
  - 🟢 **Tier 1 (Green)**: Routine check-ins
  - 🟡 **Tier 2 (Amber)**: Gentle nudges
  - 🔴 **Tier 3 (Red)**: Emergency alerts
- **Simulated Message Previews**:
  - **Tier 2**: Realistic WhatsApp / SMS text message preview clearly marked `⚠️ Simulated, not sent`.
  - **Tier 3**: Automated emergency phone-call script preview clearly marked `🚨 Simulated, not sent`.
- **Simulator Panel**: "Simulate" panel in Settings with 1-click trigger buttons (`Elder missed check-in`, `Medicine not confirmed`, `SOS pressed`) to demonstrate any tier instantly.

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
| **Morning Check-in** | ✅ Proactive audio prompt via browser `speechSynthesis` + 3 big tap buttons | Same + cloud neural voice |
| **Check-in Voice Intent** | ✅ Local regex intent parser (Hindi, English, regional languages) | Same |
| **Caregiver Alerts** | ✅ Full 3-tier escalation rules, timeline, WhatsApp & Call script previews | Same |
| **Alert Simulation** | ✅ Instant 1-click trigger in Settings for demoing all tiers | Same |
| **Voice Speech-to-Text (STT)** | ✅ Built-in browser `webkitSpeechRecognition` (Chrome on Android/desktop) | Sarvam AI `saaras:v3` |
| **Voice Text-to-Speech (TTS)** | ✅ Built-in browser `speechSynthesis` in Hindi & Indian English | Sarvam AI Bulbul |
| **Medicine Reminders** | ✅ Add by voice or tap, view daily card schedule, mark "I took it" | Same |
| **Family Feed & Messaging** | ✅ Check-in status updates, voice notes, family timeline | Same |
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

# SQLite database file path (persisted in /app/data volume in Docker)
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

On the **"Who is talking?"** screen, tap **Dadu** or **Dadi** to test the elder voice interface.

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

## 🗺 Phase 2 Roadmap

The following strategic capabilities are designated for **Phase 2** (post-pilot):
- **Cultural Aaj Ka Din Hub**: Localized Panchang, daily tithi, auspicious timings, and morning bhajans/devotional shlokas.
- **Ghar Se Bahar Event Mode**: Geofenced outdoor accompaniment with route tracking and family arrival check-ins.
- **Dedicated Low-Cost Hardware**: Single-button physical bedside device with cellular speakerphone.
- **Production Telephony & Messaging**: Live WhatsApp Business API notifications and automated IVR phone calls via Twilio / Exotel.

---

## 🎨 Design System

- **Warm Cream Canvas**: `#FBF7F1`
- **Soft Pastel Accents**: Peach (`#FDBA74`), Butter (`#FDE68A`), Sage (`#86EFAC`), Lavender (`#C4B5FD`), Powder Sky (`#BAE6FD`), Coral Alert (`#FCA5A5`)
- **Typography**: Deep ink `#2B2A33`, minimum 18px body text, dynamic scaling (`var(--font-scale)`)
- **Touch Targets**: 48px to 64px minimum heights with velvety diffuse shadows.
