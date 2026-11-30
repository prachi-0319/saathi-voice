# Saathi (साथी) — Comprehensive Manual QA Testing Checklist
*Pre-Submission Verification Plan for End-to-End Features, Edge Cases, and Multi-Role Usability*

---

## 📌 How to Use This Checklist
This document provides a structured, step-by-step verification plan to manually test every flow in Saathi before final code submission. 

Each test case contains:
- **Test ID & Name**
- **Prerequisites**
- **Step-by-Step Actions**
- **Expected Result**
- **Pass / Fail Checkbox**

> [!TIP]
> Run your browser in **Device Mode (Inspect -> Toggle Device Toolbar -> 390px x 844px, iPhone 12/13/14)** to evaluate the mobile-first viewport, font scaling, and touch targets.

---

## 📋 Table of Contents
1. [Test Setup & Zero-Key Baseline](#1-test-setup--zero-key-baseline)
2. [Authentication, Onboarding & Profiles](#2-authentication-onboarding--profiles)
3. [Accessibility, Theming & Responsiveness](#3-accessibility-theming--responsiveness)
4. [FEATURE 1: Proactive Morning Check-In](#4-feature-1-proactive-morning-check-in)
5. [FEATURE 2: Caregiver Alert Preview & Escalation Simulator](#5-feature-2-caregiver-alert-preview--escalation-simulator)
6. [Medicine & Reminders Management](#6-medicine--reminders-management)
7. [Family Hub, Role-Based Access & Invites](#7-family-hub-role-based-access--invites)
8. [Feed & Social Connection](#8-feed--social-connection)
9. [Emergency SOS Flow](#9-emergency-sos-flow)
10. [Settings, FAQ & Documentation](#10-settings-faq--documentation)
11. [Docker & Persistence Verification](#11-docker--persistence-verification)

---

## 1. Test Setup & Zero-Key Baseline

| Test ID | Test Scenario | Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **ENV-01** | Zero-Key Startup | 1. Ensure `.env` is either absent or has empty `SARVAM_API_KEY=` and `GEMINI_API_KEY=`.<br>2. Start the app (`npm run dev` or `docker compose up`).<br>3. Open `http://localhost:3000`. | App compiles and boots with zero runtime crashes or fatal warnings. | [ ] |
| **ENV-02** | Config API Sanity | Open `http://localhost:3000/api/config` in a browser tab. | JSON response returns `{ sarvamConfigured: false, geminiConfigured: false }`. | [ ] |
| **ENV-03** | Default Demo Seed | Navigate to `http://localhost:3000/login`. | Demo credentials card is visible (`demo@saathi.app` / `demo1234`). | [ ] |

---

## 2. Authentication, Onboarding & Profiles

| Test ID | Test Scenario | Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **AUTH-01** | Landing Language Persistence | 1. Open `http://localhost:3000/`.<br>2. Switch language pill in header to **Hindi (हिंदी)**.<br>3. Observe page titles and buttons.<br>4. Switch to **English (India)**. | All headings, buttons, and subtext re-render instantly without full page refresh. | [ ] |
| **AUTH-02** | Family Account Signup | 1. Tap **For Family** on Landing.<br>2. Fill in Name: `Ramesh Sharma`, Family: `Sharma Parivar`, Email: `ramesh.test@example.com`, Password: `password123`.<br>3. Select Language: `Hindi`, Role: `Child`.<br>4. Tap **Sign Up**. | Redirects to home/talk. Creates user, family, and admin child profile. | [ ] |
| **AUTH-03** | Individual (Solo) Signup | 1. Tap **For Myself** on Landing.<br>2. Fill in Name: `Kavita Ji`, Email: `kavita.test@example.com`, Password: `password123`.<br>3. Select Role: `Grandparent`.<br>4. Tap **Sign Up**. | Creates solo account without a family link. Works smoothly as a standalone voice companion. | [ ] |
| **AUTH-04** | Demo Login Flow | 1. Tap **Try Demo — Sharma Family** or log in with `demo@saathi.app` / `demo1234`.<br>2. Verify redirection to `/home` ("Who is talking?"). | Displays the family member profile circles: **Dadu** (Grandparent, Hindi), **Dadi** (Grandparent, Hindi), **Priya** (Child, English), **Rohan** (Child, Hinglish). | [ ] |
| **AUTH-05** | Profile Switcher | 1. On `/home`, tap **Dadu**.<br>2. Observe active profile name and language in header.<br>3. Tap avatar in top-right, choose **Switch Profile**, select **Priya**. | Interface smoothly switches active profile context, language, and role-based views. | [ ] |

---

## 3. Accessibility, Theming & Responsiveness

| Test ID | Test Scenario | Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **A11Y-01** | Font Scaling (Aa / Aa+ / Aa++) | 1. In top navigation bar, tap the **Aa+** button or navigate to **Profile**.<br>2. Switch between **Normal (16px)**, **Large (19px)**, and **Extra Large (22px)**.<br>3. Observe typography across all tabs. | The entire app UI dynamically rescales via `--font-scale` without horizontal overflow, text clipping, or broken layouts. | [ ] |
| **A11Y-02** | Top Navigation Spacing | Set font size to **Aa++ (Extra Large)** on `/talk` and `/family`. | Header height (`min-h-[70px]`) accommodates title and subtitle (e.g. "Sharma Parivar / Priya") with no vertical text truncation. | [ ] |
| **A11Y-03** | High Contrast Mode | In Profile settings, toggle **High Contrast Mode**. | Surfaces adopt deeper contrast borders and text sharpens to WCAG AAA contrast standard. | [ ] |
| **A11Y-04** | Touch Target Compliance | Measure tap targets on mobile (buttons, pills, tabs). | All primary interactive elements exceed 48px height (Talk mic is 144px, check-in chips are 52px+). | [ ] |
| **A11Y-05** | Viewport Guard (360px–430px) | Resize browser window to 360px, 375px, 390px, and 414px width. | Zero horizontal scrollbars. Content centers with a maximum width of 480px on desktop with ambient pastel aura. | [ ] |

---

## 4. FEATURE 1: Proactive Morning Check-In

| Test ID | Test Scenario | Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **CHK-01** | Voice Speaks First (Hindi) | 1. Switch profile to **Dadu** (Hindi, checkin_time: 08:00 AM).<br>2. Open Settings, tap **Test check-in now**.<br>3. Observe Talk screen (`/talk`). | Saathi proactively speaks first in Hindi: *"सुप्रभात दादू जी! क्या आपने सुबह की दवाई ले ली? और आपकी तबीयत कैसी है?"*. Gentle morning banner appears. | [ ] |
| **CHK-02** | Voice Speaks First (English) | 1. Switch profile to **Priya** (English).<br>2. Open Settings, tap **Test check-in now**.<br>3. Observe Talk screen. | Saathi speaks first in Indian English: *"Good morning Priya! Did you take your morning medicine, and how are you feeling today?"*. | [ ] |
| **CHK-03** | Keyless Badge Indicator | Observe the bottom of the check-in banner on `/talk` with no keys set. | Small, clear badge displays: `"Voice key not set • Tap buttons below or use device mic"`. | [ ] |
| **CHK-04** | Tap Response: "Yes, Taken" | 1. On check-in banner, tap **हाँ, ले ली (Yes, Taken)**.<br>2. Banner confirms with green badge: *"चेक-इन पूरा हुआ! (Check-in complete)"*.<br>3. Voice confirms with audio feedback. | Check-in status changes to `done`. Banner collapses after confirmation. | [ ] |
| **CHK-05** | Tap Response: "Not Yet" | 1. Trigger check-in.<br>2. Tap **नहीं ली (Not Yet)**. | Logged as `medicine_answer = 'no'`. System offers audio reassurance to take medicine after breakfast. | [ ] |
| **CHK-06** | Tap Response: "Not Feeling Well" | 1. Trigger check-in.<br>2. Tap **तबीयत ठीक नहीं है (Not Feeling Well)**. | Logged as `mood_answer = 'not_well'`. Saathi speaks warm empathy and informs family. | [ ] |
| **CHK-07** | Voice Intent Parsing (Positive) | 1. Tap Talk mic button during check-in.<br>2. Speak: *"Haan beta, subah ki goli le li thi aur main theek hoon"*.<br>3. Or in English: *"I took my medicine and feel good"*. | Correctly recognized as `medicine: yes`, `mood: fine`. Check-in completed. | [ ] |
| **CHK-08** | Voice Intent Parsing (Unwell) | Speak: *"Sar bhari hai, tabiyat theek nahi hai"* or *"I have a headache"*. | Correctly classified as `not_well`. Does not swallow negated words (`not good`, `not fine`). | [ ] |
| **CHK-09** | Negation Symptom Immunity | Speak: *"Dard nahi hai, theek hu"* or *"No fever today"*. | Correctly recognized as positive `yes` / `fine`. Negating prefixes (`no fever`, `dard nahi hai`) are NOT falsely classified as illness. | [ ] |
| **CHK-10** | Unclear Voice Retry Logic | 1. Speak an unrelated phrase: *"Cricket score kya hai"* or *"Tomorrow weather"*.<br>2. Observe Saathi's response. | Saathi politely asks once more: *"माफ़ कीजिए, मैं समझ नहीं पाया... / Sorry, I didn't quite catch that. Did you take your medicine?"*. | [ ] |
| **CHK-11** | Unclear Repeated Fallback | 1. Speak an unclear phrase a second time. | Logged as `unclear` without app crash. Banner prompts user to tap buttons. | [ ] |
| **CHK-12** | Feed Update Generation | 1. Complete check-in as Dadu.<br>2. Navigate to **Feed** tab (`/feed`). | Top feed entry shows: *"दादू जी ने सुबह की दवाई ले ली और उनकी तबीयत ठीक है।"* with a smiling sun icon. | [ ] |
| **CHK-13** | Configurable Check-In Time | 1. Open Profile -> edit **Morning Check-in Time** to `09:30 AM`.<br>2. Save and reload. | Profile reflects updated scheduled time. Check-in logic respects new window. | [ ] |
| **CHK-14** | Late Check-In Support | If current time is past check-in window and no check-in exists (`status: missed`), open Talk. | Banner displays with header **Missed Check-In / छूटा हुआ चेक-इन**, allowing elder to complete late check-in. | [ ] |

---

## 5. FEATURE 2: Caregiver Alert Preview & Escalation Simulator

| Test ID | Test Scenario | Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **ALT-01** | Simulate Missed Check-In (Tier 2) | 1. Log in as **Priya** (Child/Admin).<br>2. Go to **Settings** -> **Caregiver Escalation Simulator**.<br>3. Tap **Elder missed check-in (Tier 2)**.<br>4. Notice confirmation toast. | Alert created successfully for family elder. | [ ] |
| **ALT-02** | Simulate Medicine Not Confirmed (Tier 2) | In Settings simulator, tap **Medicine not confirmed (Tier 2)**. | Creates Tier 2 Nudge alert for unconfirmed medication. | [ ] |
| **ALT-03** | Simulate SOS Pressed (Tier 3) | In Settings simulator, tap **SOS pressed (Tier 3)**. | Creates Tier 3 Emergency alert immediately. | [ ] |
| **ALT-04** | Alerts Timeline on Family Tab | Navigate to **Family** tab (`/family`) and scroll to **Caregiver Alerts & Escalations**. | All simulated and routine alerts appear in reverse chronological order with colour-coded badges. | [ ] |
| **ALT-05** | Tier 1 (Routine) Display | Inspect a completed check-in alert entry in Family tab. | Displays 🟢 **Tier 1 (Routine)** badge with green card tone: *"Routine Check-in Completed"*. | [ ] |
| **ALT-06** | Tier 2 WhatsApp/SMS Preview | Inspect the **Elder missed check-in** alert card. | Displays 🟡 **Tier 2 (Nudge)** badge with a simulated WhatsApp/SMS preview bubble:<br>`[Simulated WhatsApp/SMS] ⚠️ Saathi Caregiver Nudge: Dadu Sharma missed their morning check-in window... (Simulated, not sent)`. | [ ] |
| **ALT-07** | Tier 3 Phone Call Script Preview | Inspect the **Emergency SOS Alert** card. | Displays 🔴 **Tier 3 (Emergency)** coral badge with a simulated automated call script preview:<br>`[Simulated Automated Call Script] 🚨 Urgent Saathi Emergency: Dadu Sharma triggered an SOS alert... (Simulated, not sent)`. | [ ] |
| **ALT-08** | Solo Profile Simulation Fallback | 1. Log in as solo individual account (`Kavita Ji`).<br>2. Trigger any simulator button in Settings. | Resolves gracefully to demo family context without throwing HTTP 400 error. | [ ] |

---

## 6. Medicine & Reminders Management

| Test ID | Test Scenario | Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **MED-01** | Today's Dose Timeline | Open **Medicine** tab (`/reminders`). | Lists scheduled doses (Morning, Afternoon, Night) with dosage, medicine name, and status pills. | [ ] |
| **MED-02** | Mark Medicine as Taken | Tap the check circle next to an active reminder (e.g. *BP Tablet*). | Circle fills with sage green checkmark; progress ring updates (e.g., 1/2 taken). | [ ] |
| **MED-03** | Add New Reminder | 1. Tap **+ Add Medicine**.<br>2. Enter Name: `Metformin 500mg`, Time: `08:30 AM`, Frequency: `Daily`.<br>3. Save reminder. | New reminder appears in timeline and persists across page reloads. | [ ] |

---

## 7. Family Hub, Role-Based Access & Invites

| Test ID | Test Scenario | Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **FAM-01** | Family Members Grid | On **Family** tab, view the members list. | Displays avatars, roles (Grandparent, Child), preferred language, and admin badges. | [ ] |
| **FAM-02** | Role-Based Simplicity (Elder View) | Log in as **Dadu** (Grandparent). | No confusing management buttons, member deletion, or complex technical settings. Clean, simple views. | [ ] |
| **FAM-03** | Role-Based Control (Child View) | Log in as **Priya** (Child/Admin). | Admin controls visible: **+ Add Family Member**, invite link generation, caregiver alert logs. | [ ] |
| **FAM-04** | Invite Code Generation | As Priya, tap **+ Add Family Member** -> **Generate Invite Link**. | Generates a 6-character code (e.g. `SHAR01`) with expiration date and copyable link. | [ ] |
| **FAM-05** | Invite Code Claiming | 1. Open an incognito browser window.<br>2. Visit `http://localhost:3000/join?code=SHAR01`.<br>3. Sign up as a new member (`Chachi Ji`, `parent`). | Successfully joins `Sharma Parivar` and appears in the family roster. | [ ] |

---

## 8. Feed & Social Connection

| Test ID | Test Scenario | Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **FED-01** | Family Feed Updates | Navigate to **Feed** tab (`/feed`). | Shows check-in updates, medicine logs, and family messages as chat bubbles with avatars. | [ ] |
| **FED-02** | Send Family Message | Type *"Good morning Dadu, have a wonderful day!"* in the feed input box and tap send. | Message appears immediately with timestamp and sender avatar. | [ ] |
| **FED-03** | Multilingual Feed Separation | Check in as Dadu (Hindi), then check in as Priya (English). | Dadu's feed entry posts in Hindi; Priya's feed entry posts in English. | [ ] |

---

## 9. Emergency SOS Flow

| Test ID | Test Scenario | Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **SOS-01** | SOS Button Hold-to-Confirm | 1. Navigate to **Help** tab (`/emergency`).<br>2. Press and hold the coral SOS orb for 3 seconds. | Concentric ring animation fills; upon release, emergency alert is broadcasted. | [ ] |
| **SOS-02** | Emergency Feed Notification | Switch to **Feed** tab. | High-priority emergency alert banner is posted: *"🚨 EMERGENCY ALERT: Dadu needs help immediately!"*. | [ ] |
| **SOS-03** | Emergency Alert Escalation Log | Switch to **Family** tab. | Tier 3 Emergency alert card is logged with phone-call script preview. | [ ] |

---

## 10. Settings, FAQ & Documentation

| Test ID | Test Scenario | Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **SET-01** | FAQ auto-translate warning | Open `/faq` in navigation or settings. | Prominent advisory warns users to turn off browser auto-translate to prevent corruption of Indic scripts. | [ ] |
| **SET-02** | API Key Clarification in FAQ | Check FAQ entry on API keys. | Explains that Saathi functions with full voice capability keyless using browser Web Speech API. | [ ] |
| **SET-03** | Profile Language Update | 1. Open Profile -> change language to **Gujarati (ગુજરાતી)**.<br>2. Save. | App immediately switches to native Gujarati UI (`વાત કરો`, `દવાઓ`, `પરિવાર`, `ફીડ`, `મદદ`). | [ ] |

---

## 11. Docker & Persistence Verification

| Test ID | Test Scenario | Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| **DCK-01** | One-Command Docker Boot | In terminal, run: `docker compose up --build`. | Builds image, runs native compilation for `better-sqlite3`, and maps port `3000:3000`. | [ ] |
| **DCK-02** | SQLite Volume Persistence | 1. Create a reminder or check-in inside Docker.<br>2. Stop container (`Ctrl+C` or `docker compose down`).<br>3. Restart (`docker compose up`). | Check-ins, profiles, and reminders remain intact inside `saathi_data` Docker volume. | [ ] |

---

## 🏁 Sign-Off Checklist
- [ ] All 119 automated unit tests pass (`npm test`).
- [ ] Production build passes with 0 errors (`npm run build`).
- [ ] No API keys are required for core features to work.
- [ ] 3-minute video demo follows exact sequence in `README.md`.
- [ ] Mobile responsive at 375px/390px with zero horizontal scroll.

**Tested By:** _________________________  
**Date:** _____________________________  
**Verdict:** `[ PASS / FAIL ]`
