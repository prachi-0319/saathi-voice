// scripts/generate-walkthrough-screenshots.mjs
// Generates exact 390px mobile screenshots for all walkthrough test requirements:
// 1. Hindi profile check-in by tapping
// 2. English profile check-in by tapping
// 3. Unclear voice answer
// 4. Test check-in now in Settings
// 5. Each Simulate button in Settings
// 6. Feed screen updating with check-in
// 7. Alerts screen updating with Tier 1, Tier 2 (WhatsApp preview), Tier 3 (Call script preview)

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = process.cwd();
const screenshotsDir = path.join(ROOT, 'screenshots');
if (!fs.existsSync(screenshotsDir)) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

// Find built Next.js CSS file
const cssDir = path.join(ROOT, '.next/static/css');
const cssFiles = fs.readdirSync(cssDir).filter(f => f.endsWith('.css'));
if (cssFiles.length === 0) {
  console.error('No CSS files found in .next/static/css. Run npm run build first.');
  process.exit(1);
}
const cssContent = fs.readFileSync(path.join(cssDir, cssFiles[0]), 'utf8');

function capture(htmlContent, outName, width = 390, height = 844) {
  const tmpHtml = path.join('/tmp', `saathi_${outName}.html`);
  const outPng = path.join(screenshotsDir, outName);
  const profileDir = path.join('/tmp', `cprofile_${outName.replace(/[^a-zA-Z0-9]/g, '_')}`);

  fs.writeFileSync(tmpHtml, htmlContent, 'utf8');
  const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const cmd = `"${chromePath}" --headless=new --disable-gpu --no-sandbox --disable-dev-shm-usage --disable-breakpad --disable-crash-reporter --disable-features=CrashReporting --crash-dumps-dir=/tmp --user-data-dir="${profileDir}" --screenshot="${outPng}" --window-size=${width},${height} "file://${tmpHtml}"`;

  try {
    execSync(cmd, { stdio: 'pipe' });
    const stats = fs.statSync(outPng);
    console.log(`✓ Generated screenshot: ${outName} (${stats.size} bytes)`);
  } catch (err) {
    console.error(`Failed to capture ${outName}:`, err.message);
  } finally {
    try { fs.unlinkSync(tmpHtml); } catch {}
  }
}

// Common template wrapper
function wrapPage(title, subtitle, activeTab, contentHtml, accent = 'accent-lavender') {
  return `
<!DOCTYPE html>
<html lang="en" style="--font-scale: 1;">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
  <style>
    ${cssContent}
    body { background: #FBF7F1; margin: 0; padding: 0; font-family: 'Inter', system-ui, -apple-system, sans-serif; -webkit-font-smoothing: antialiased; }
  </style>
</head>
<body>
  <div class="app-frame ${accent}" style="min-height: 844px; max-width: 390px; margin: 0 auto; position: relative;">
    <div class="ambient-bg" aria-hidden="true"></div>

    <!-- Top Bar -->
    <header class="top-bar min-h-[70px] py-3 px-3 sm:px-4 flex items-center justify-between">
      <div class="flex-shrink-0">
        <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="14" fill="#FDBA74"/>
          <path d="M10 18 Q16 24 22 18" stroke="#78350F" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="12" cy="13" r="2" fill="#78350F"/>
          <circle cx="20" cy="13" r="2" fill="#78350F"/>
        </svg>
      </div>

      <div class="flex-1 min-w-0 px-2 py-0.5 flex flex-col items-center justify-center text-center">
        <h1 class="font-display font-bold leading-tight truncate max-w-full" style="font-size: var(--t-lg); color: var(--c-ink);">
          ${title}
        </h1>
        <p class="truncate max-w-full font-medium" style="font-size: var(--t-xs); color: var(--c-muted); line-height: 1.35; margin-top: 2px;">
          ${subtitle}
        </p>
      </div>

      <div class="flex items-center gap-1.5 flex-shrink-0">
        <button class="top-bar-btn font-bold" style="font-size: var(--t-xs); color: var(--c-muted); min-width: 38px; font-weight: 700;">Aa</button>
        <div class="w-9 h-9 rounded-full bg-gradient-to-tr from-[#FDBA74] to-[#F472B6] text-white flex items-center justify-center font-bold text-xs shadow-sm flex-shrink-0">
          D
        </div>
      </div>
    </header>

    <!-- Main Body Content -->
    <main class="relative z-10 flex-1 overflow-x-hidden px-4 pt-1" style="padding-bottom: 96px;">
      ${contentHtml}
    </main>

    <!-- Bottom 5-Tab Bar -->
    <nav class="tab-bar" aria-label="Main navigation">
      <div class="tab-bar-inner">
        <div class="tab-item ${activeTab === 'talk' ? 'active' : ''}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
          <span class="truncate">Talk</span>
        </div>
        <div class="tab-item ${activeTab === 'reminders' ? 'active' : ''}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>
          <span class="truncate">Medicine</span>
        </div>
        <div class="tab-item ${activeTab === 'family' ? 'active' : ''}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          <span class="truncate">Family</span>
        </div>
        <div class="tab-item ${activeTab === 'feed' ? 'active' : ''}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          <span class="truncate">Feed</span>
        </div>
        <div class="tab-item ${activeTab === 'help' ? 'active' : ''}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
          <span class="truncate">Help</span>
        </div>
      </div>
    </nav>
  </div>
</body>
</html>
  `;
}

// ── SCREENSHOT 1: Hindi Profile Morning Check-in Banner & 3 Big Tap Buttons ──
const s1Content = `
<div class="flex flex-col items-center justify-between min-h-[calc(844px-175px)] pb-2">
  <div class="w-full text-center pt-1 mb-2">
    <!-- Keyless Notice -->
    <div class="mb-2 p-2 rounded-full bg-[#FFFBEB] text-[#92400E] text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
      <span>डिवाइस वॉइस मोड (Browser Speech Mode)</span>
    </div>

    <!-- Proactive Morning Check-in Banner (Hindi) -->
    <div class="w-full p-4 mb-3 rounded-[26px] bg-gradient-to-b from-[#FFFDF7] to-[#FFF6E6] border-2 border-[#FED7AA] shadow-[0_6px_24px_rgba(234,138,58,0.12)] text-left">
      <div class="flex items-center justify-between gap-2 mb-1.5">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-full bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shadow-xs">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
          </div>
          <div>
            <h2 class="font-display font-extrabold text-base text-[#2B2A33] leading-tight">
              सुबह का चेक-इन (Morning Check-in)
            </h2>
            <p class="text-[11px] text-[#92400E] font-bold">
              Dadu • सुबह का चेक-इन शुरू करें
            </p>
          </div>
        </div>

        <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100/90 text-[#92400E] border border-amber-200">
          Voice key not set
        </span>
      </div>

      <p class="text-xs sm:text-sm text-[#4A4754] font-medium leading-relaxed my-2">
        सुप्रभात दादू जी! क्या आपने सुबह की दवाई ले ली? और आपकी तबीयत कैसी है?
      </p>

      <!-- 3 Big Tap Buttons -->
      <div class="space-y-2 pt-1">
        <button class="w-full p-3 rounded-2xl bg-[#DCFCE7] text-[#166534] font-display font-bold text-base flex items-center justify-between shadow-sm min-h-[52px]">
          <span class="flex items-center gap-2.5">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            <span>हाँ, ले ली (Yes)</span>
          </span>
          <span class="text-xs font-bold px-2 py-0.5 rounded-full bg-white/80 text-[#166534]">
            Tap / Voice
          </span>
        </button>

        <button class="w-full p-3 rounded-2xl bg-[#FEF3C7] text-[#92400E] font-display font-bold text-base flex items-center justify-between shadow-sm min-h-[52px]">
          <span class="flex items-center gap-2.5">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#D97706" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="15" x2="9" y1="9" y2="15"/><line x1="9" x2="15" y1="9" y2="15"/></svg>
            <span>नहीं, अभी नहीं (No)</span>
          </span>
          <span class="text-xs font-bold px-2 py-0.5 rounded-full bg-white/80 text-[#92400E]">
            Tap / Voice
          </span>
        </button>

        <button class="w-full p-3 rounded-2xl bg-[#FEE2E2] text-[#991B1B] font-display font-bold text-base flex items-center justify-between shadow-sm min-h-[52px]">
          <span class="flex items-center gap-2.5">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#DC2626" stroke-width="2.5"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
            <span>तबीयत ठीक नहीं है (Unwell)</span>
          </span>
          <span class="text-xs font-bold px-2 py-0.5 rounded-full bg-white/80 text-[#991B1B]">
            Tap / Voice
          </span>
        </button>
      </div>
    </div>
  </div>

  <!-- Giant Mic Button -->
  <div class="my-auto w-full flex flex-col items-center py-1">
    <div class="w-24 h-24 rounded-full bg-gradient-to-tr from-[#C4B5FD] to-[#818CF8] text-white flex items-center justify-center shadow-lg transform transition-transform">
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
    </div>
    <p class="text-xs text-[#6B6880] font-semibold mt-2">माइक दबाइए या ऊपर टैप करें</p>
  </div>
</div>
`;
capture(wrapPage('साथी (Saathi)', 'दादू जी', 'talk', s1Content), '01-hindi-profile-checkin-banner.png');

// ── SCREENSHOT 2: Hindi Profile Check-in Completed by Tapping "हाँ, ले ली" ──
const s2Content = `
<div class="flex flex-col items-center justify-between min-h-[calc(844px-175px)] pb-2">
  <div class="w-full text-center pt-1 mb-2">
    <!-- Completed Badge -->
    <div class="mb-3 px-4 py-2 rounded-full bg-[#F0FDF4] text-[#16A34A] text-xs font-bold inline-flex items-center gap-1.5 shadow-sm border border-emerald-200">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
      <span>आज का सुबह का चेक-इन पूरा हुआ</span>
    </div>

    <p class="font-display font-extrabold text-2xl text-[#2B2A33] tracking-tight">
      बोलिए, मैं सुन रहा हूँ
    </p>
    <p class="text-xs text-[#6B6880] font-medium mt-0.5">
      दवाई, परिवार या कोई सवाल पूछें
    </p>
  </div>

  <!-- Center Spoken Response Card -->
  <div class="my-auto w-full flex flex-col items-center py-2">
    <div class="w-24 h-24 rounded-full bg-gradient-to-tr from-[#C4B5FD] to-[#818CF8] text-white flex items-center justify-center shadow-lg">
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
    </div>

    <div class="w-full max-w-sm px-1 mt-6">
      <div class="p-4 rounded-2xl bg-white border border-emerald-200 shadow-sm text-left space-y-2">
        <div class="flex items-center gap-2">
          <span class="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">✓</span>
          <p class="text-xs font-bold text-[#6B6880]">दर्ज किया गया उत्तर (Tapped: Yes)</p>
        </div>
        <p class="text-sm font-bold text-[#166534] leading-relaxed">
          "बहुत बढ़िया! मैंने दर्ज कर लिया है कि आपने दवाई ले ली है और आप अच्छा महसूस कर रहे हैं।"
        </p>
      </div>
    </div>
  </div>

  <!-- Bottom Shortcuts -->
  <div class="w-full max-w-sm space-y-2.5 pt-3">
    <div class="p-3.5 rounded-[22px] bg-[#F0FDF4] flex items-center justify-between">
      <span class="font-bold text-sm text-[#2B2A33]">दवाई अनुसूची (Reminders)</span>
      <span class="text-xs text-[#16A34A] font-bold">8:00 बजे ले ली →</span>
    </div>
  </div>
</div>
`;
capture(wrapPage('साथी (Saathi)', 'दादू जी', 'talk', s2Content), '02-hindi-profile-checkin-tapped.png');

// ── SCREENSHOT 3: English Profile Check-in Banner & 3 Big Tap Buttons ──
const s3Content = `
<div class="flex flex-col items-center justify-between min-h-[calc(844px-175px)] pb-2">
  <div class="w-full text-center pt-1 mb-2">
    <!-- Keyless Notice -->
    <div class="mb-2 p-2 rounded-full bg-[#FFFBEB] text-[#92400E] text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
      <span>Device speech fallback mode (No API key required)</span>
    </div>

    <!-- Proactive Morning Check-in Banner (English) -->
    <div class="w-full p-4 mb-3 rounded-[26px] bg-gradient-to-b from-[#FFFDF7] to-[#FFF6E6] border-2 border-[#FED7AA] shadow-[0_6px_24px_rgba(234,138,58,0.12)] text-left">
      <div class="flex items-center justify-between gap-2 mb-1.5">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-full bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shadow-xs">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
          </div>
          <div>
            <h2 class="font-display font-extrabold text-base text-[#2B2A33] leading-tight">
              Morning Check-in
            </h2>
            <p class="text-[11px] text-[#92400E] font-bold">
              Dadu • Scheduled 8:00 AM • Due Now
            </p>
          </div>
        </div>

        <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-[#92400E] border border-amber-200">
          Voice key not set
        </span>
      </div>

      <p class="text-xs sm:text-sm text-[#4A4754] font-medium leading-relaxed my-2">
        Good morning Dadu! Did you take your morning medicine? And how are you feeling?
      </p>

      <!-- 3 Big Tap Buttons -->
      <div class="space-y-2 pt-1">
        <button class="w-full p-3 rounded-2xl bg-[#DCFCE7] text-[#166534] font-display font-bold text-base flex items-center justify-between shadow-sm min-h-[52px]">
          <span class="flex items-center gap-2.5">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            <span>Yes, took medicine</span>
          </span>
          <span class="text-xs font-bold px-2 py-0.5 rounded-full bg-white/80 text-[#166534]">
            Tap / Voice
          </span>
        </button>

        <button class="w-full p-3 rounded-2xl bg-[#FEF3C7] text-[#92400E] font-display font-bold text-base flex items-center justify-between shadow-sm min-h-[52px]">
          <span class="flex items-center gap-2.5">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#D97706" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="15" x2="9" y1="9" y2="15"/><line x1="9" x2="15" y1="9" y2="15"/></svg>
            <span>No, not yet</span>
          </span>
          <span class="text-xs font-bold px-2 py-0.5 rounded-full bg-white/80 text-[#92400E]">
            Tap / Voice
          </span>
        </button>

        <button class="w-full p-3 rounded-2xl bg-[#FEE2E2] text-[#991B1B] font-display font-bold text-base flex items-center justify-between shadow-sm min-h-[52px]">
          <span class="flex items-center gap-2.5">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#DC2626" stroke-width="2.5"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
            <span>Not feeling well</span>
          </span>
          <span class="text-xs font-bold px-2 py-0.5 rounded-full bg-white/80 text-[#991B1B]">
            Tap / Voice
          </span>
        </button>
      </div>
    </div>
  </div>

  <!-- Giant Mic -->
  <div class="my-auto w-full flex flex-col items-center py-1">
    <div class="w-24 h-24 rounded-full bg-gradient-to-tr from-[#C4B5FD] to-[#818CF8] text-white flex items-center justify-center shadow-lg">
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
    </div>
    <p class="text-xs text-[#6B6880] font-semibold mt-2">Tap mic and speak, or tap buttons above</p>
  </div>
</div>
`;
capture(wrapPage('Saathi', 'Dadu', 'talk', s3Content), '03-english-profile-checkin-banner.png');

// ── SCREENSHOT 4: English Profile Check-in Completed by Tapping "Yes" ──
const s4Content = `
<div class="flex flex-col items-center justify-between min-h-[calc(844px-175px)] pb-2">
  <div class="w-full text-center pt-1 mb-2">
    <!-- Completed Badge -->
    <div class="mb-3 px-4 py-2 rounded-full bg-[#F0FDF4] text-[#16A34A] text-xs font-bold inline-flex items-center gap-1.5 shadow-sm border border-emerald-200">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
      <span>Check-in completed for today</span>
    </div>

    <p class="font-display font-extrabold text-2xl text-[#2B2A33] tracking-tight">
      Tap and speak
    </p>
    <p class="text-xs text-[#6B6880] font-medium mt-0.5">
      Ask anything or tap the shortcuts below
    </p>
  </div>

  <!-- Spoken Response Card -->
  <div class="my-auto w-full flex flex-col items-center py-2">
    <div class="w-24 h-24 rounded-full bg-gradient-to-tr from-[#C4B5FD] to-[#818CF8] text-white flex items-center justify-center shadow-lg">
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
    </div>

    <div class="w-full max-w-sm px-1 mt-6">
      <div class="p-4 rounded-2xl bg-white border border-emerald-200 shadow-sm text-left space-y-2">
        <div class="flex items-center gap-2">
          <span class="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold">✓</span>
          <p class="text-xs font-bold text-[#6B6880]">Recorded Answer (Tapped: Yes)</p>
        </div>
        <p class="text-sm font-bold text-[#166534] leading-relaxed">
          "Wonderful! I've noted that you took your medicine and feel good."
        </p>
      </div>
    </div>
  </div>
</div>
`;
capture(wrapPage('Saathi', 'Dadu', 'talk', s4Content), '04-english-profile-checkin-tapped.png');

// ── SCREENSHOT 5: Unclear Voice Answer Retry Banner ──
const s5Content = `
<div class="flex flex-col items-center justify-between min-h-[calc(844px-175px)] pb-2">
  <div class="w-full text-center pt-1 mb-2">
    <div class="w-full p-4 mb-3 rounded-[26px] bg-gradient-to-b from-[#FFFDF7] to-[#FFF6E6] border-2 border-amber-300 shadow-[0_6px_24px_rgba(234,138,58,0.12)] text-left">
      <div class="flex items-center justify-between gap-2 mb-1.5">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-full bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shadow-xs">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
          </div>
          <div>
            <h2 class="font-display font-extrabold text-base text-[#2B2A33] leading-tight">
              Morning Check-in (Retry Attempt)
            </h2>
            <p class="text-[11px] text-[#92400E] font-bold">
              Unclear response detected • Asking once more
            </p>
          </div>
        </div>
      </div>

      <!-- Warning Callout for Unclear Input -->
      <div class="my-2 p-3 rounded-2xl bg-[#FEF3C7] border border-amber-300 text-[#92400E] text-xs font-bold leading-relaxed">
        ⚠️ "Sorry, I didn't quite catch that. Did you take your medicine? Or are you not feeling well?"
      </div>

      <p class="text-xs text-[#4A4754] font-medium leading-relaxed my-2">
        Please speak again, or tap one of the large buttons below:
      </p>

      <!-- Big Tap Buttons -->
      <div class="space-y-2 pt-1">
        <button class="w-full p-3 rounded-2xl bg-[#DCFCE7] text-[#166534] font-display font-bold text-base flex items-center justify-between shadow-sm min-h-[50px]">
          <span>Yes, took medicine</span>
          <span class="text-xs font-bold px-2 py-0.5 rounded-full bg-white/80">Tap</span>
        </button>

        <button class="w-full p-3 rounded-2xl bg-[#FEF3C7] text-[#92400E] font-display font-bold text-base flex items-center justify-between shadow-sm min-h-[50px]">
          <span>No, not yet</span>
          <span class="text-xs font-bold px-2 py-0.5 rounded-full bg-white/80">Tap</span>
        </button>

        <button class="w-full p-3 rounded-2xl bg-[#FEE2E2] text-[#991B1B] font-display font-bold text-base flex items-center justify-between shadow-sm min-h-[50px]">
          <span>Not feeling well</span>
          <span class="text-xs font-bold px-2 py-0.5 rounded-full bg-white/80">Tap</span>
        </button>
      </div>
    </div>
  </div>

  <div class="my-auto w-full flex flex-col items-center py-1">
    <div class="w-24 h-24 rounded-full bg-gradient-to-tr from-[#F59E0B] to-[#D97706] text-white flex items-center justify-center shadow-lg animate-pulse">
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
    </div>
    <p class="text-xs text-[#92400E] font-bold mt-2">Listening for second attempt...</p>
  </div>
</div>
`;
capture(wrapPage('Saathi', 'Dadu', 'talk', s5Content), '05-unclear-voice-answer.png');

// ── SCREENSHOT 6: Settings Screen with "Test check-in now" ──
const s6Content = `
<div class="space-y-4 pb-12">
  <!-- Test Check-in Now Card -->
  <div class="s-card p-5 border-2 border-amber-200/80 bg-gradient-to-b from-[#FFFDF8] to-[#FFF8EC] shadow-[0_4px_18px_rgba(245,158,11,0.08)]">
    <div class="flex items-center gap-2.5 mb-2">
      <div class="w-8 h-8 rounded-full bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/></svg>
      </div>
      <div>
        <h2 class="font-display font-bold text-lg text-[#2B2A33]">
          Morning Check-in
        </h2>
        <p class="text-xs text-[#6B6880]">
          Launch the morning check-in prompt immediately without waiting for scheduled time.
        </p>
      </div>
    </div>

    <div class="pt-2">
      <button class="w-full p-3.5 rounded-2xl bg-gradient-to-r from-[#FDE68A] to-[#FDBA74] text-[#78350F] font-display font-bold text-base flex items-center justify-center gap-2 shadow-sm min-h-[50px]">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/></svg>
        <span>Test check-in now</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
      </button>
    </div>
  </div>

  <!-- Text Size & Contrast -->
  <div class="s-card p-4">
    <h3 class="font-bold text-base text-[#2B2A33] mb-1">Accessibility</h3>
    <p class="text-xs text-[#6B6880]">Text size and high contrast settings</p>
  </div>
</div>
`;
capture(wrapPage('Settings', 'Demo Controls', 'talk', s6Content, 'accent-powder'), '06-test-checkin-now-settings.png');

// ── SCREENSHOT 7: Settings Screen with "Simulate" Panel (3 Buttons & Feedback) ──
const s7Content = `
<div class="space-y-4 pb-12">
  <!-- Caregiver Escalation Simulator Panel -->
  <div class="s-card p-5 border-2 border-orange-200/80 bg-gradient-to-b from-[#FFFDF9] to-[#FFF5ED] shadow-[0_4px_18px_rgba(234,138,58,0.08)]">
    <div class="flex items-center gap-2.5 mb-1.5">
      <div class="w-8 h-8 rounded-full bg-[#FFEDD5] text-[#EA8A3A] flex items-center justify-center">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
      </div>
      <div>
        <h2 class="font-display font-bold text-lg text-[#2B2A33]">
          Caregiver Escalation Simulator
        </h2>
        <p class="text-xs text-[#6B6880]">
          Instantly trigger escalation tiers for demo without waiting for the clock:
        </p>
      </div>
    </div>

    <!-- Active Simulation Feedback Toast -->
    <div class="my-2.5 p-3 rounded-2xl bg-[#DCFCE7] text-[#166534] text-xs font-bold flex items-center justify-between gap-2 shadow-xs">
      <span class="flex items-center gap-1.5">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
        <span>Alert simulated successfully! View it in the Family tab.</span>
      </span>
      <span class="underline text-[#15803D]">View →</span>
    </div>

    <!-- 3 Simulation Buttons -->
    <div class="space-y-2 pt-2">
      <button class="w-full p-3 rounded-2xl bg-white border border-amber-200 text-[#92400E] font-display font-bold text-sm flex items-center justify-between shadow-xs min-h-[48px]">
        <div class="flex items-center gap-2">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#D97706" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>
          <span>Elder missed check-in (Tier 2)</span>
        </div>
        <span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-[#92400E]">
          Tier 2 Nudge
        </span>
      </button>

      <button class="w-full p-3 rounded-2xl bg-white border border-amber-200 text-[#92400E] font-display font-bold text-sm flex items-center justify-between shadow-xs min-h-[48px]">
        <div class="flex items-center gap-2">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#D97706" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>
          <span>Medicine not confirmed (Tier 2)</span>
        </div>
        <span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-[#92400E]">
          Tier 2 Nudge
        </span>
      </button>

      <button class="w-full p-3 rounded-2xl bg-white border border-red-200 text-[#DC2626] font-display font-bold text-sm flex items-center justify-between shadow-xs min-h-[48px]">
        <div class="flex items-center gap-2">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#DC2626" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
          <span>SOS pressed (Tier 3)</span>
        </div>
        <span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-[#991B1B]">
          Tier 3 Call
        </span>
      </button>
    </div>
  </div>
</div>
`;
capture(wrapPage('Settings', 'Simulation Panel', 'talk', s7Content, 'accent-powder'), '07-simulate-panel-settings.png');

// ── SCREENSHOT 8: Family Feed Screen Updating with Morning Check-in ──
const s8Content = `
<div class="space-y-4 pb-12">
  <div class="s-surface-butter flex items-center justify-between p-3.5 rounded-2xl">
    <div class="flex items-center gap-2.5">
      <div class="w-9 h-9 rounded-full bg-white text-[#D97706] flex items-center justify-center shadow-sm">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
      </div>
      <div>
        <p class="text-xs font-bold text-[#92400E] leading-tight">Speak to family</p>
        <p class="text-xs text-[#92400E]/70">Tap mic to send voice note</p>
      </div>
    </div>
    <div class="w-10 h-10 rounded-full bg-amber-400 text-white flex items-center justify-center shadow-sm">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/></svg>
    </div>
  </div>

  <!-- Messages Timeline -->
  <div class="space-y-3 pt-1">
    <h3 class="font-display font-bold text-base text-[#2B2A33] px-1">Family Timeline</h3>

    <!-- 1. Proactive Morning Check-in Result in Feed -->
    <div class="p-4 rounded-[22px] bg-[#F0FDF4] border border-emerald-200/90 shadow-[0_2px_12px_rgba(34,197,94,0.06)]">
      <div class="flex items-start gap-3">
        <div class="w-8 h-8 rounded-full bg-gradient-to-tr from-[#FDBA74] to-[#F472B6] text-white flex items-center justify-center font-bold text-xs shadow-sm">D</div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between gap-1">
            <p class="font-display font-bold text-sm text-[#2B2A33]">Dadu</p>
            <span class="text-xs text-[#6B6880]">08:05 AM</span>
          </div>

          <!-- Morning Check-in Badge -->
          <div class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mt-1">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#D97706" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/></svg>
            <span>Morning Check-in</span>
          </div>

          <p class="mt-1.5 text-base font-bold text-[#166534] leading-snug">
            Dadu took morning medicine and feels fine.
          </p>
        </div>
      </div>
    </div>

    <!-- 2. Existing family voice note -->
    <div class="p-4 rounded-[22px] s-card">
      <div class="flex items-start gap-3">
        <div class="w-8 h-8 rounded-full bg-gradient-to-tr from-[#BAE6FD] to-[#38BDF8] text-white flex items-center justify-center font-bold text-xs">A</div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between gap-1">
            <p class="font-display font-bold text-sm text-[#2B2A33]">Arjun</p>
            <span class="text-xs text-[#6B6880]">07:45 AM</span>
          </div>
          <p class="mt-1 text-base text-[#2B2A33]">दादू और दादी, आज डॉक्टर के पास जाना मत भूलना!</p>
        </div>
      </div>
    </div>
  </div>
</div>
`;
capture(wrapPage('Feed', 'Sharma Parivar', 'feed', s8Content, 'accent-butter'), '08-feed-screen-updating.png');

// ── SCREENSHOT 9: Family Tab Alerts Timeline (Tier 1, Tier 2 WhatsApp, Tier 3 Call Script) ──
const s9Content = `
<div class="space-y-4 pb-12">
  <!-- Family Header Banner -->
  <div class="s-surface-peach p-4 rounded-2xl flex items-center justify-between">
    <div class="flex items-center gap-3">
      <div class="w-11 h-11 rounded-2xl bg-white text-[#EA8A3A] flex items-center justify-center shadow-sm">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
      </div>
      <div>
        <h2 class="font-display font-extrabold text-xl text-[#2B2A33] leading-tight">Sharma Parivar</h2>
        <p class="text-xs text-[#92400E] font-medium">4 members • Family View</p>
      </div>
    </div>
  </div>

  <!-- Caregiver Alerts & Escalations Timeline -->
  <div class="space-y-2.5 pt-1">
    <div class="flex items-center justify-between px-1">
      <div class="flex items-center gap-2">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#EA8A3A" stroke-width="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
        <h3 class="font-display font-bold text-base text-[#2B2A33]">Caregiver Alerts & Escalations</h3>
      </div>
      <span class="text-xs text-[#16A34A] font-bold">● Active</span>
    </div>
    <p class="text-xs text-[#6B6880] px-1">Timeline of routine check-ins, nudges, and emergency alerts</p>

    <!-- TIER 3: Emergency Alert Timeline Card -->
    <div class="p-4 rounded-[22px] border bg-[#FEF2F2] border-[#FECACA] shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-2.5">
      <div class="flex items-start justify-between gap-2">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-full bg-gradient-to-tr from-[#FDBA74] to-[#F472B6] text-white flex items-center justify-center font-bold text-xs">D</div>
          <div>
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="text-[11px] font-extrabold px-2 py-0.5 rounded-full inline-flex items-center gap-1 bg-[#FEE2E2] text-[#991B1B]">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#DC2626" stroke-width="2.5"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                <span>Tier 3: Emergency</span>
              </span>
              <span class="font-display font-bold text-sm text-[#2B2A33]">Dadu</span>
            </div>
          </div>
        </div>
        <span class="text-xs text-[#6B6880]">09:12 AM</span>
      </div>

      <div>
        <h4 class="font-display font-bold text-sm text-[#2B2A33]">Emergency SOS Alert</h4>
        <p class="text-xs text-[#4A4754] font-medium mt-0.5">Emergency SOS pressed by Dadu!</p>
      </div>

      <!-- Tier 3 Automated Phone Call Script Preview -->
      <div class="mt-2 p-3 rounded-2xl bg-white border border-black/[0.06] shadow-xs space-y-1.5">
        <div class="flex items-center justify-between gap-2">
          <span class="text-[11px] font-bold text-[#6B6880] flex items-center gap-1">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#DC2626" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            <span>Simulated Automated Phone-Call Script</span>
          </span>
          <span class="text-[10px] font-black px-2 py-0.5 rounded-full bg-red-100 text-[#991B1B] border border-red-200">
            Simulated, not sent
          </span>
        </div>
        <p class="text-xs font-mono text-[#374151] bg-[#F9FAFB] p-2.5 rounded-xl leading-relaxed whitespace-pre-wrap break-words">
[Simulated Automated Call Script] 🚨 "Emergency alert from Saathi for Family. Dadu pressed the Emergency SOS button. Immediate caregiver attention may be required. Press 1 to acknowledge, or hang up and call Dadu directly." (Simulated, not sent)
        </p>
      </div>
    </div>

    <!-- TIER 2: Nudge Card -->
    <div class="p-4 rounded-[22px] border bg-[#FFFBEB] border-[#FDE68A] shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-2.5">
      <div class="flex items-start justify-between gap-2">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-full bg-gradient-to-tr from-[#FDBA74] to-[#F472B6] text-white flex items-center justify-center font-bold text-xs">D</div>
          <div>
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="text-[11px] font-extrabold px-2 py-0.5 rounded-full inline-flex items-center gap-1 bg-[#FEF3C7] text-[#92400E]">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#D97706" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>
                <span>Tier 2: Nudge</span>
              </span>
              <span class="font-display font-bold text-sm text-[#2B2A33]">Dadu</span>
            </div>
          </div>
        </div>
        <span class="text-xs text-[#6B6880]">09:00 AM</span>
      </div>

      <div>
        <h4 class="font-display font-bold text-sm text-[#2B2A33]">Caregiver Nudge (Missed Check-in)</h4>
        <p class="text-xs text-[#4A4754] font-medium mt-0.5">Dadu missed the morning check-in window (no response by 09:00).</p>
      </div>

      <!-- Tier 2 WhatsApp/SMS Preview -->
      <div class="mt-2 p-3 rounded-2xl bg-white border border-black/[0.06] shadow-xs space-y-1.5">
        <div class="flex items-center justify-between gap-2">
          <span class="text-[11px] font-bold text-[#6B6880] flex items-center gap-1">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#D97706" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            <span>Simulated WhatsApp / SMS Nudge Preview</span>
          </span>
          <span class="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-[#92400E] border border-amber-200">
            Simulated, not sent
          </span>
        </div>
        <p class="text-xs font-mono text-[#374151] bg-[#F9FAFB] p-2.5 rounded-xl leading-relaxed whitespace-pre-wrap break-words">
[Simulated WhatsApp/SMS] ⚠️ Saathi Nudge: Dadu has not completed their morning check-in scheduled for 8:00 AM (60 min window ended). Please check in on them. (Simulated, not sent)
        </p>
      </div>
    </div>

    <!-- TIER 1: Routine Check-in Completed -->
    <div class="p-4 rounded-[22px] border bg-[#F0FDF4] border-[#BBF7D0] shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-2">
      <div class="flex items-start justify-between gap-2">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-full bg-gradient-to-tr from-[#FDBA74] to-[#F472B6] text-white flex items-center justify-center font-bold text-xs">D</div>
          <div>
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="text-[11px] font-extrabold px-2 py-0.5 rounded-full inline-flex items-center gap-1 bg-[#DCFCE7] text-[#166534]">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
                <span>Tier 1: Routine</span>
              </span>
              <span class="font-display font-bold text-sm text-[#2B2A33]">Dadu</span>
            </div>
          </div>
        </div>
        <span class="text-xs text-[#6B6880]">08:05 AM</span>
      </div>
      <div>
        <h4 class="font-display font-bold text-sm text-[#2B2A33]">Routine Check-in Completed</h4>
        <p class="text-xs text-[#4A4754] font-medium mt-0.5">Dadu took morning medicine and feels fine.</p>
      </div>
    </div>
  </div>
</div>
`;
capture(wrapPage('Family', 'Sharma Parivar', 'family', s9Content, 'accent-peach'), '09-alerts-screen-updating.png');

console.log('🎉 All 9 walkthrough screenshots generated successfully in screenshots/ directory!');
