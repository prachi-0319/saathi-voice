# Saathi Design System

> A warm, calm, modern voice companion for elderly Indians. Polished like Headspace or Calm — not a template.

---

## 1. Brand Essence

**Saathi** means companion. The visual language must feel like a warm, trusted friend — never clinical, never loud, never generic. Think: a gentle afternoon light through a jali window, a cup of chai, a familiar voice.

- **Warm** — sun-washed, golden-toned backgrounds, never pure white or pure black
- **Calm** — generous breathing space, slow gentle animations, nothing fights for attention
- **Clear** — one action per screen, large text, obvious hierarchy
- **Joyful** — rounded shapes, friendly illustrations, soft gradients that feel alive

---

## 2. Color System

### Background
```
#FBF7F1  — warm off-white (the page canvas; never pure white)
```

### Ambient Gradient Wash
A very slow-moving, blurred peach → lavender wash *behind* content on every screen. CSS: `radial-gradient` at two corners, opacity 0.35, animated at 30s cycle. Never moves fast enough to feel distracting.

### Pastel Palette (5 accents + 1 ink)

| Token         | Hex        | Tailwind alias  | Usage                                 |
|---------------|------------|-----------------|---------------------------------------|
| Peach         | `#FDBA74`  | `--c-peach`     | Family screens, onboarding cards      |
| Butter        | `#FDE68A`  | `--c-butter`    | Notifications, secondary cards        |
| Sage          | `#86EFAC`  | `--c-sage`      | Medicine/health screens               |
| Lavender      | `#C4B5FD`  | `--c-lavender`  | Talk/voice screens (primary accent)   |
| Powder Blue   | `#BAE6FD`  | `--c-blue`      | Settings, info, secondary actions     |
| Coral         | `#FCA5A5`  | `--c-coral`     | SOS only — calm but urgent            |
| Deep Ink      | `#2B2A33`  | `--c-ink`       | All primary text (not pure black)     |

### Screen-to-Color Map
| Screen            | Accent      | Surface tint            |
|-------------------|-------------|-------------------------|
| Landing / Onboard | Peach       | `#FFF5EC`               |
| Login / Signup    | Butter      | `#FFFBEB`               |
| Who is Talking    | Lavender    | `#F5F3FF`               |
| Talk (voice)      | Lavender    | `#F5F3FF`               |
| Medicine          | Sage        | `#F0FDF4`               |
| Family            | Peach       | `#FFF5EC`               |
| Emergency/SOS     | Coral       | `#FFF1F2`               |
| Settings          | Powder Blue | `#F0F9FF`               |
| Profile           | Butter      | `#FFFBEB`               |
| FAQ               | Sage        | `#F0FDF4`               |

### Semantic States
- **Success**: `#16A34A` (green-600) on `#F0FDF4` (green-50)
- **Warning**: `#D97706` on `#FFFBEB`
- **Error**: `#DC2626` on `#FFF1F2`

---

## 3. Typography

### Fonts
1. **Display / Headings**: `Nunito` (Google Fonts) — rounded, friendly, warm. Weights: 600, 700, 800, 900. Fallback: system-ui.
2. **Body / UI**: `Inter` — clean, readable. Weights: 400, 500, 600. Fallback: system-ui.
3. **Devanagari**: `Noto Sans Devanagari` — required for Hindi text at all sizes.

### Type Scale (default = Normal)

| Token        | Default  | Large (1.2×) | XL (1.4×) | Usage                           |
|--------------|----------|--------------|-----------|---------------------------------|
| `--t-xs`     | 12px     | 14px         | 17px      | Timestamps, captions            |
| `--t-sm`     | 14px     | 17px         | 20px      | Secondary labels, helper text   |
| `--t-base`   | 16px     | 19px         | 22px      | Body copy, form labels          |
| `--t-lg`     | 18px     | 22px         | 25px      | Card content, slightly elevated |
| `--t-xl`     | 20px     | 24px         | 28px      | Sub-headings, card titles       |
| `--t-2xl`    | 24px     | 29px         | 34px      | Section headings                |
| `--t-3xl`    | 30px     | 36px         | 42px      | Page titles, hero headings      |
| `--t-4xl`    | 38px     | 46px         | 53px      | Display / logo text             |

Scale is applied via `--font-scale: 1 | 1.2 | 1.4` on `<html>`. All sizes use `calc(Npx * var(--font-scale))`.

### Line Height
- Headings: `1.2`
- Body: `1.6`
- Dense UI (labels, tabs): `1.3`

---

## 4. Spacing & Layout

**Grid unit: 8px**. All spacing in multiples of 8: 4, 8, 12, 16, 24, 32, 40, 48, 64.

### App Frame
- **Mobile first**: 375–430px viewport
- **Desktop**: `max-width: 480px`, centered, ambient gradient visible in side gutters
- **No horizontal scroll** at any viewport width
- Safe area insets respected on iOS

### Component Sizing
| Element          | Minimum size |
|------------------|--------------|
| Touch target     | 48 × 48px    |
| Button height    | 52px default, 64px for primary actions |
| Card padding     | 16px (mobile), 20px (desktop) |
| Screen padding   | 16px horizontal |
| Bottom nav height | 64px + safe-area |

---

## 5. Surface & Depth (No Bordered Cards!)

**Rule: zero solid border lines on content cards.** Use tonal fills + layered shadows instead.

### Surface Types
| Type            | Background                       | Shadow                                              | Radius  |
|-----------------|----------------------------------|-----------------------------------------------------|---------|
| Page canvas     | `#FBF7F1`                        | –                                                   | –       |
| Elevated card   | `rgba(255,255,255,0.75)`         | `0 1px 3px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)` | 20px    |
| Accent surface  | Accent color at 12% opacity      | `0 2px 12px rgba(0,0,0,0.04)`                      | 20px    |
| Sheet / modal   | `rgba(255,255,255,0.95)`         | `0 24px 64px rgba(0,0,0,0.12)`                      | 28px    |
| Tab bar         | `rgba(251,247,241,0.85)` + blur  | `0 -1px 24px rgba(0,0,0,0.06)`                      | 999px   |
| Input           | `rgba(255,255,255,0.6)` + blur   | `inset 0 0 0 1.5px rgba(0,0,0,0.08)`               | 14px    |
| Input (focused) | white                            | `inset 0 0 0 2px <accent>` + glow                  | 14px    |

---

## 6. Iconography

**No default system emojis anywhere in the final UI.**

### Icon Set: Lucide React
- Import from `lucide-react`
- Size: 20px (default), 24px (nav), 28px (card icon), 36px (feature)
- Always paired with a text label (accessibility)
- Stroke width: 1.75
- Tinted to the screen's accent color (not black)

### Key Icon Mappings
| Concept      | Lucide Icon         |
|--------------|---------------------|
| Microphone   | `Mic`, `MicOff`     |
| Medicine     | `Pill`              |
| Family       | `Users`             |
| Emergency    | `AlertCircle`       |
| Settings     | `Settings`          |
| Profile      | `User`              |
| Talk / Chat  | `MessageCircle`     |
| Back         | `ChevronLeft`       |
| Home         | `Home`              |
| Invite       | `Link2`             |
| Copy         | `Copy`              |
| Check (taken)| `CheckCircle2`      |
| WhatsApp     | Custom SVG          |
| FAQ          | `HelpCircle`        |
| Logout       | `LogOut`            |
| Calendar     | `Calendar`          |
| Clock        | `Clock`             |
| Plus         | `Plus`              |
| Close        | `X`                 |

### Inline SVG Illustrations
1. **Saathi Logo** — smiling sun face with petal ring (landing + loading)
2. **Mic with waves** — large orb with concentric arcs (talk screen hero)
3. **Pill + calendar** — medicine screen hero
4. **Group avatars in circle** — family screen
5. **Hands + heart** — SOS confirmation screen

---

## 7. Motion & Animation

**Philosophy**: Motion is functional, not decorative. All durations under 300ms except ambient. Respect `prefers-reduced-motion`.

### Timing Curves
- **Snap**: `cubic-bezier(0.34, 1.56, 0.64, 1)` — button press, micro-interactions
- **Ease**: `cubic-bezier(0.16, 1, 0.3, 1)` — page entrance, card reveal
- **Linear**: only for loops (orb pulse, gradient shift)

### Animation Catalogue
| Name               | Usage                                       | Duration  |
|--------------------|---------------------------------------------|-----------|
| `page-enter`       | fade(0→1) + translateY(8→0)                | 220ms     |
| `card-enter`       | staggered fade + scale(0.97→1)             | 180ms     |
| `orb-breathe`      | scale(1→1.06→1), gentle                     | 3s loop   |
| `orb-listen`       | scale(1→1.12→1), more intense              | 1.2s loop |
| `wave-ring`        | opacity+scale on concentric rings          | 2.4s loop |
| `gradient-ambient` | background position shift                  | 30s loop  |
| `tab-indicator`    | slide + scale (pill indicator moves)       | 200ms     |
| `button-press`     | scale(0.97), ease-out                      | 100ms     |
| `sos-ring`         | conic-gradient fill from 0→100%           | 2s hold   |
| `toast-slide`      | translateY(-8→0) + fade                    | 220ms     |

### `prefers-reduced-motion` Rules
All loops stop. Page transitions become instant opacity-only (no translate). Orb is static. SOS ring fills instantly.

---

## 8. Component Patterns

### Primary Button
- Height: 56px min; pill shape (radius 999px); accent color fill
- Icon (24px) + label; gap 8px
- States: default → hover (brightness 105%) → pressed (scale 0.97) → disabled (40% opacity)
- Never outlined — use ghost/text variant for secondary actions

### Input Field
- Height: 52px; radius 14px; tonal surface fill (no border)
- Focus: 2px inset ring in accent color + soft outer glow
- Devanagari text renders at same size as Latin

### Profile Avatar
- Circular gradient (two pastel stops, deterministic from name hash)
- Initials (1–2 chars), white, `font-weight: 700`
- Sizes: 40, 48, 64, 80, 96px
- Never a colored square — always a full circle

### Tab Bar (floating, bottom)
- Full-width pill container: `backdrop-filter: blur(20px)`, warm tinted bg
- 4 items; active item: filled pill in accent color (lavender by default)
- Icon above label; label 11px; active state: bold + tinted icon
- Slide animation on tab switch

### Top Bar
- Slim: 48px tall; no heavy header
- Left: `ChevronLeft` back button or logo mark
- Center: page title (display font, 18px)
- Right: `Aa` text-size toggle on main screens, or action button

### Mic Orb
- Large circle (140px default mobile); gradient from lavender-200 to lavender-400
- Idle: `orb-breathe` animation; dim lavender
- Listening: `orb-listen`; bright lavender + 3 wave rings behind
- Processing: spinner overlay; pulsing opacity
- Speaking: green tint; soundwave icon inside

---

## 9. Screen-by-Screen Specifications

### Landing (`/`)
- Full-bleed ambient gradient background visible on the sides
- Center: Saathi logo SVG (80px), display-font "Saathi" (48px), tagline (18px)
- Two large cards (no borders): "परिवार के लिए" (peach) + "अपने लिए" (butter)
- Each card: illustration icon, heading (22px), sub-label (14px), right arrow icon
- Bottom: quiet text link "Already have account? Login →"
- `Aa` size toggle in top-right corner

### Login (`/login`)
- Quiet centered form; no background card container
- Logo mark (48px) at top; heading "वापस आइए!" (28px display)
- Two inputs (email, password) on tonal surface
- Primary button: "Login करें"
- Demo credentials button: ghost style, below the form
- Bottom link to sign-up

### Signup (`/signup`)
- Same quiet form style; step indicator (dots) at top
- Multi-step: Account type → Details → Done

### Who is Talking (`/home`)
- Greeting at top: "नमस्ते! / Good morning" in display font (28px)
- Family name below (20px, muted)
- Prompt: "कौन बात करना चाहता है?" (18px)
- Profile grid: 2 columns; each card is a soft gradient circle (80px) + name below (16px, one line, no clip)
- Staggered entrance animation
- No role subtitle shown — name only

### Talk (`/talk`)
- Slim top bar + profile name
- Center: large mic orb (140px) with wave rings when listening
- Above orb: status text ("Tap and speak" / "Listening..." / "Thinking...")
- Below orb: response text in soft chat bubble
- Three quick-action pill buttons below (Medicine / Family / Help) — 3-column, icon only + small label; compact, not full-width boxes

### Medicine (`/reminders`)
- Daily progress ring (top-right corner, small): X/Y taken
- Each reminder: timeline-style (vertical line + circle node); circle = check icon (taken) or pill icon (pending)
- Reminder row: medicine name (18px bold), time (14px muted), "I took it" button (full-width, sage)
- Taken: green check circle, name struck through
- "+" floating button (bottom-right) to add reminder
- Voice mic button in slim banner at top

### Family (`/family`)
- Section: "परिवार के लोग" — horizontal scrolling avatars (circles, not grid boxes)
- Section: "परिवार का फ़ीड" — chat-bubble style messages (from avatar + name + message bubble)
- Invite card: minimal, below feed; invite code in monospace pill; copy + WhatsApp buttons
- Medicine status: compact rows, not cards

### SOS (`/emergency`)
- Full coral wash background
- Center: single circular press-and-hold button (160px) with ring fill animation
- Text above: "घबराएँ नहीं। बटन दबाए रखें।" in calm display font
- Ring fills over 2 seconds while held; releases early = no alert
- Sent state: heart+hands SVG illustration + calm confirmation text

### Settings (`/settings`)
- Sections: Text Size, Contrast, Language, About
- Text size: 3-step pill selector (Aa / Aa+ / Aa++)
- Contrast toggle: styled switch
- Language: radio group
- About: Saathi version, FAQ link, privacy

### Profile (`/profile`)
- Large gradient avatar (80px) + name (28px) + role
- Sections: Personal Info, Language, Linked Family, Account Actions
- Edit name, language inline
- Logout button (destructive, bottom)

### FAQ (`/faq`)
- Accordion list; `<details>/<summary>` with CSS chevron rotation
- 6–8 questions in Hindi + English
- Sage accent; dividers via spacing not lines

---

## 10. Accessibility

- WCAG AA contrast minimum on all text: at least 4.5:1 for body, 3:1 for large text (18px+ bold)
- All interactive elements: `focus-visible` ring (2px, offset 2px, accent color)
- Min touch target: 48×48px (enforced via CSS on button, input, a)
- `aria-label` on all icon-only buttons
- `lang="hi"` on Devanagari text blocks
- `prefers-reduced-motion` media query disables all animations globally
- High-contrast mode: `.high-contrast` class on `<html>` — dark text on white surfaces, removes tinted fills
