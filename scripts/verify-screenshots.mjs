// scripts/verify-screenshots.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = process.cwd();
const cssDir = path.join(ROOT, '.next/static/css');
const cssFiles = fs.existsSync(cssDir) ? fs.readdirSync(cssDir).filter(f => f.endsWith('.css')) : [];
const cssContent = cssFiles.length > 0 ? fs.readFileSync(path.join(cssDir, cssFiles[0]), 'utf8') : '';

const screenshotsDir = path.join(ROOT, 'screenshots');
if (!fs.existsSync(screenshotsDir)) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

function capture(htmlContent, outName, width = 390, height = 844) {
  const tmpHtml = path.join('/tmp', `saathi_test_${outName}.html`);
  const outPng = path.join(screenshotsDir, outName);

  fs.writeFileSync(tmpHtml, htmlContent, 'utf8');
  const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const cmd = `"${chromePath}" --headless=new --disable-gpu --no-sandbox --disable-dev-shm-usage --disable-breakpad --disable-crash-reporter --disable-features=CrashReporting --crash-dumps-dir=/tmp --user-data-dir=/tmp/cprofile_${outName} --screenshot="${outPng}" --window-size=${width},${height} "file://${tmpHtml}"`;

  try {
    execSync(cmd, { stdio: 'pipe' });
    console.log(`✓ Generated screenshot: ${outPng} (${fs.statSync(outPng).size} bytes)`);
  } catch (err) {
    console.error(`Failed to capture ${outName}:`, err.message);
  } finally {
    try { fs.unlinkSync(tmpHtml); } catch {}
  }
}

// 1. Top Bar Screenshot (Normal, Large, XL font scales showing 2 lines of text)
const navBarHtml = `
<!DOCTYPE html>
<html lang="hi" style="--font-scale: 1;">
<head>
  <meta charset="utf-8">
  <style>
    ${cssContent}
    body { background: #FBF7F1; margin: 0; padding: 16px; font-family: Inter, system-ui, sans-serif; }
    .scale-card { background: white; border-radius: 20px; padding: 12px; margin-bottom: 20px; box-shadow: 0 4px 16px rgba(0,0,0,0.06); }
  </style>
</head>
<body>
  <h2 style="font-size: 16px; margin: 8px 0 16px; color: #2B2A33;">1. Top Bar: 2 Lines Text ("Sharma Parivar" + "Priya जी") at Normal (1.0x)</h2>
  <div class="scale-card" style="--font-scale: 1; font-size: 16px;">
    <header class="top-bar min-h-[70px] py-3 px-3 sm:px-4 flex items-center justify-between" style="border-radius: 16px;">
      <button class="top-bar-btn mr-1 flex-shrink-0" style="display:flex;align-items:center;justify-content:center;">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"/></svg>
      </button>
      <div class="flex-1 min-w-0 px-2 py-0.5 flex flex-col items-center justify-center text-center">
        <h1 class="font-display font-bold leading-tight sm:leading-snug truncate max-w-full" style="font-size: var(--t-lg); color: var(--c-ink);">
          Sharma Parivar
        </h1>
        <p class="truncate max-w-full font-medium" style="font-size: var(--t-xs); color: var(--c-muted); line-height: 1.35; margin-top: 2px;">
          Priya जी
        </p>
      </div>
      <div class="flex items-center gap-1.5 flex-shrink-0">
        <button class="top-bar-btn font-bold" style="font-size: var(--t-xs); color: var(--c-muted); min-width: 38px; font-weight: 700;">Aa</button>
        <div class="w-9 h-9 rounded-full bg-gradient-to-tr from-[#FDBA74] to-[#F472B6] text-white flex items-center justify-center font-bold text-xs shadow-sm flex-shrink-0">P</div>
      </div>
    </header>
  </div>

  <h2 style="font-size: 16px; margin: 16px 0 16px; color: #2B2A33;">2. Top Bar: 2 Lines Text ("+ Add Family Member" + "Priya जी") at Large (1.2x)</h2>
  <div class="scale-card" style="--font-scale: 1.2; font-size: calc(16px * 1.2);">
    <header class="top-bar min-h-[70px] py-3 px-3 sm:px-4 flex items-center justify-between" style="border-radius: 16px;">
      <button class="top-bar-btn mr-1 flex-shrink-0" style="display:flex;align-items:center;justify-content:center;">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"/></svg>
      </button>
      <div class="flex-1 min-w-0 px-2 py-0.5 flex flex-col items-center justify-center text-center">
        <h1 class="font-display font-bold leading-tight sm:leading-snug truncate max-w-full" style="font-size: var(--t-lg); color: var(--c-ink);">
          + Add Family Member
        </h1>
        <p class="truncate max-w-full font-medium" style="font-size: var(--t-xs); color: var(--c-muted); line-height: 1.35; margin-top: 2px;">
          Priya जी
        </p>
      </div>
      <div class="flex items-center gap-1.5 flex-shrink-0">
        <button class="top-bar-btn font-bold" style="font-size: var(--t-xs); color: var(--c-muted); min-width: 38px; font-weight: 700;">Aa+</button>
        <div class="w-9 h-9 rounded-full bg-gradient-to-tr from-[#FDBA74] to-[#F472B6] text-white flex items-center justify-center font-bold text-xs shadow-sm flex-shrink-0">P</div>
      </div>
    </header>
  </div>

  <h2 style="font-size: 16px; margin: 16px 0 16px; color: #2B2A33;">3. Top Bar: 2 Lines Text at Extra Large (1.4x)</h2>
  <div class="scale-card" style="--font-scale: 1.4; font-size: calc(16px * 1.4);">
    <header class="top-bar min-h-[70px] py-3 px-3 sm:px-4 flex items-center justify-between" style="border-radius: 16px;">
      <button class="top-bar-btn mr-1 flex-shrink-0" style="display:flex;align-items:center;justify-content:center;">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"/></svg>
      </button>
      <div class="flex-1 min-w-0 px-2 py-0.5 flex flex-col items-center justify-center text-center">
        <h1 class="font-display font-bold leading-tight sm:leading-snug truncate max-w-full" style="font-size: var(--t-lg); color: var(--c-ink);">
          My Profile
        </h1>
        <p class="truncate max-w-full font-medium" style="font-size: var(--t-xs); color: var(--c-muted); line-height: 1.35; margin-top: 2px;">
          Priya जी
        </p>
      </div>
      <div class="flex items-center gap-1.5 flex-shrink-0">
        <button class="top-bar-btn font-bold" style="font-size: var(--t-xs); color: var(--c-muted); min-width: 38px; font-weight: 700;">Aa++</button>
        <div class="w-9 h-9 rounded-full bg-gradient-to-tr from-[#FDBA74] to-[#F472B6] text-white flex items-center justify-center font-bold text-xs shadow-sm flex-shrink-0">P</div>
      </div>
    </header>
  </div>
</body>
</html>
`;

capture(navBarHtml, 'navbar-2lines.png', 480, 720);

// 2. Profile Scaling (Comparing Normal 1.0x vs Extra Large 1.4x)
function buildProfileHtml(scale, scaleLabel) {
  return `
  <div style="--font-scale: ${scale}; font-size: calc(16px * ${scale}); margin-bottom: 24px;">
    <div style="font-weight: bold; margin-bottom: 8px; color: #7C3AED; font-size: 0.875rem;">Scale: ${scaleLabel} (${scale}x)</div>
    <div class="s-card p-6 text-center" style="background:white; border-radius: 24px; padding: 1.5rem; box-shadow: 0 4px 20px rgba(0,0,0,0.05); margin-bottom: 12px;">
      <div class="w-20 h-20 rounded-full bg-gradient-to-tr from-[#FDBA74] to-[#F472B6] text-white text-3xl font-extrabold flex items-center justify-center mx-auto mb-3 shadow-[0_6px_20px_rgba(0,0,0,0.1)]">P</div>
      <h2 class="font-display font-extrabold text-2xl text-[#2B2A33]">Priya जी</h2>
      <div class="flex items-center justify-center gap-1.5 mt-1">
        <span class="text-xs font-bold text-[#92400E] bg-[#FFFBEB] px-3 py-0.5 rounded-full">बेटी (Caregiver)</span>
        <span class="text-xs font-medium text-[#6B6880]">• Sharma Parivar</span>
      </div>
    </div>

    <!-- Text size selection card -->
    <div class="s-card p-5 space-y-3" style="background:white; border-radius: 24px; padding: 1.25rem; box-shadow: 0 4px 20px rgba(0,0,0,0.05);">
      <h3 class="font-display font-bold text-base text-[#2B2A33]">अक्षरों का आकार (Text Size)</h3>
      <p class="text-xs text-[#6B6880]">पढ़ने में आसानी के लिए आकार चुनें</p>
      <div style="margin-top: 8px;">
        <div class="p-3 rounded-2xl flex items-center justify-between text-left ${scale === '1.4' ? 'bg-[#E0F2FE] text-[#0369A1] font-bold ring-2 ring-[#38BDF8]' : 'bg-gray-50 text-[#2B2A33]'}" style="margin-bottom: 6px;">
          <div>
            <p class="text-sm font-bold leading-tight">Aa++ (Extra Large)</p>
            <p class="text-xs text-[#6B6880] mt-0.5">22px • सबसे बड़ा और स्पष्ट</p>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

const profileComparisonHtml = `
<!DOCTYPE html>
<html lang="hi">
<head>
  <meta charset="utf-8">
  <style>
    ${cssContent}
    body { background: #FBF7F1; margin: 0; padding: 16px; font-family: Inter, system-ui, sans-serif; }
  </style>
</head>
<body>
  <h1 style="font-size: 18px; margin-bottom: 16px; color: #2B2A33;">Profile Page Font Scaling Verification</h1>
  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
    ${buildProfileHtml('1', 'Normal')}
    ${buildProfileHtml('1.4', 'Extra Large Aa++')}
  </div>
</body>
</html>
`;

capture(profileComparisonHtml, 'profile-font-scaling.png', 800, 780);

// 3. Gujarati Full App Screen
const gujaratiAppHtml = `
<!DOCTYPE html>
<html lang="gu" style="--font-scale: 1.1;">
<head>
  <meta charset="utf-8">
  <style>
    ${cssContent}
    body { background: #FBF7F1; margin: 0; font-family: Inter, 'Noto Sans Devanagari', system-ui, sans-serif; }
    .page-box { max-width: 420px; margin: 0 auto; min-height: 100vh; position: relative; background: #FBF7F1; display: flex; flex-direction: column; }
  </style>
</head>
<body>
  <div class="page-box">
    <!-- Top Bar with Gujarati Honorific -->
    <header class="top-bar min-h-[70px] py-3 px-3 sm:px-4 flex items-center justify-between">
      <button class="top-bar-btn mr-1 flex-shrink-0" style="display:flex;align-items:center;justify-content:center;">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"/></svg>
      </button>
      <div class="flex-1 min-w-0 px-2 py-0.5 flex flex-col items-center justify-center text-center">
        <h1 class="font-display font-bold leading-tight sm:leading-snug truncate max-w-full" style="font-size: var(--t-lg); color: var(--c-ink);">
          મારી પ્રોફાઇલ (Profile)
        </h1>
        <p class="truncate max-w-full font-medium" style="font-size: var(--t-xs); color: var(--c-muted); line-height: 1.35; margin-top: 2px;">
          પ્રિયા જી
        </p>
      </div>
      <div class="flex items-center gap-1.5 flex-shrink-0">
        <button class="top-bar-btn font-bold" style="font-size: var(--t-xs); color: var(--c-muted); min-width: 38px; font-weight: 700;">Aa+</button>
        <div class="w-9 h-9 rounded-full bg-gradient-to-tr from-[#FDBA74] to-[#F472B6] text-white flex items-center justify-center font-bold text-xs shadow-sm flex-shrink-0">P</div>
      </div>
    </header>

    <!-- Main Content in Gujarati -->
    <main style="padding: 16px; flex: 1;">
      <!-- Profile Header -->
      <div class="s-card p-6 text-center" style="background:white; border-radius: 24px; padding: 1.5rem; box-shadow: 0 4px 20px rgba(0,0,0,0.05); margin-bottom: 16px;">
        <div class="w-20 h-20 rounded-full bg-gradient-to-tr from-[#FDBA74] to-[#F472B6] text-white text-3xl font-extrabold flex items-center justify-center mx-auto mb-3 shadow-[0_6px_20px_rgba(0,0,0,0.1)]">P</div>
        <h2 class="font-display font-extrabold text-2xl text-[#2B2A33]">પ્રિયા જી</h2>
        <div class="flex items-center justify-center gap-1.5 mt-1">
          <span class="text-xs font-bold text-[#92400E] bg-[#FFFBEB] px-3 py-0.5 rounded-full">દીકરી</span>
          <span class="text-xs font-medium text-[#6B6880]">• શર્મા પરિવાર</span>
        </div>
      </div>

      <!-- Language Picker in Gujarati -->
      <div class="s-card p-5 space-y-3" style="background:white; border-radius: 24px; padding: 1.25rem; box-shadow: 0 4px 20px rgba(0,0,0,0.05); margin-bottom: 16px;">
        <h3 class="font-display font-bold text-base text-[#2B2A33]">ભાષા (Language)</h3>
        <p class="text-xs text-[#6B6880]">સાથી તમારી સાથે આ ભાષામાં બોલશે અને સાંભળશે</p>
        <div class="grid grid-cols-2 gap-2 pt-1" style="display:grid; grid-template-columns: 1fr 1fr; gap: 8px;">
          <div class="p-2.5 rounded-2xl flex items-center justify-between text-left bg-white/80 text-[#2B2A33] border border-gray-100">
            <div>
              <p class="text-sm font-bold truncate">हिंदी</p>
              <p class="text-xs text-[#6B6880]">Hindi</p>
            </div>
          </div>
          <div class="p-2.5 rounded-2xl flex items-center justify-between text-left bg-[#7C3AED] text-white shadow-sm font-bold ring-2 ring-purple-300">
            <div>
              <p class="text-sm font-bold truncate">ગુજરાતી</p>
              <p class="text-xs text-purple-100">Gujarati</p>
            </div>
            <span style="font-weight: bold;">✓</span>
          </div>
        </div>
      </div>

      <!-- Text Size Picker in Gujarati -->
      <div class="s-card p-5 space-y-3" style="background:white; border-radius: 24px; padding: 1.25rem; box-shadow: 0 4px 20px rgba(0,0,0,0.05);">
        <h3 class="font-display font-bold text-base text-[#2B2A33]">અક્ષરોનું માપ (Text Size)</h3>
        <p class="text-xs text-[#6B6880]">વાંચવામાં સરળતા માટે માપ પસંદ કરો</p>
        <div style="margin-top: 8px;">
          <div class="p-3 rounded-2xl flex items-center justify-between text-left bg-white/80 text-[#2B2A33] border border-gray-100 mb-2">
            <div>
              <p class="text-sm font-bold leading-tight">Aa (સામાન્ય)</p>
              <p class="text-xs text-[#6B6880] mt-0.5">16px • સામાન્ય માપ</p>
            </div>
          </div>
          <div class="p-3 rounded-2xl flex items-center justify-between text-left bg-[#E0F2FE] text-[#0369A1] font-bold shadow-sm ring-2 ring-[#38BDF8]">
            <div>
              <p class="text-sm font-bold leading-tight">Aa+ (મોટા)</p>
              <p class="text-xs text-[#6B6880] mt-0.5">19px • વાંચવામાં સરળ</p>
            </div>
            <span style="color:#0284C7; font-weight:bold;">✓</span>
          </div>
        </div>
      </div>
    </main>

    <!-- Bottom Tab Bar in Gujarati (All 5 Tabs) -->
    <nav class="tab-bar" style="position: sticky; bottom: 12px; margin: 0 12px;" aria-label="Main navigation">
      <div class="tab-bar-inner">
        <a class="tab-item">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>
          <span class="truncate">વાત કરો</span>
        </a>
        <a class="tab-item">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/></svg>
          <span class="truncate">દવા</span>
        </a>
        <a class="tab-item">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
          <span class="truncate">પરિવાર</span>
        </a>
        <a class="tab-item">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          <span class="truncate">ફીડ</span>
        </a>
        <a class="tab-item">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <span class="truncate">મદદ</span>
        </a>
      </div>
    </nav>
  </div>
</body>
</html>
`;

capture(gujaratiAppHtml, 'gujarati-full-app.png', 420, 880);
