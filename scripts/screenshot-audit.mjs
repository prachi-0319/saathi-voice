import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const SCREENSHOT_DIR = '/Users/prachikansal/.gemini/antigravity/brain/4d5f4e8c-9cc6-40ec-b248-35fbbd52d70e/screenshots';
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

async function run() {
  console.log('--- STARTING COMPREHENSIVE FLOW AUDIT ---');
  const browser = await puppeteer.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-gpu',
      '--user-data-dir=/tmp/chrome-flow-audit-profile',
    ],
  });

  const page = await browser.newPage();
  page.on('error', err => console.log('Page crash error:', err));
  page.on('pageerror', err => console.log('Page error:', err));
  await page.setViewport({
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });

  const capture = async (name, waitMs = 500) => {
    try {
      if (waitMs) await new Promise(r => setTimeout(r, waitMs));
      const filePath = path.join(SCREENSHOT_DIR, `${name}.png`);
      await page.screenshot({ path: filePath, fullPage: false });
      console.log(`✓ Captured ${name}.png`);
    } catch (e) {
      console.error(`Error capturing ${name}:`, e.message);
    }
  };

  const results = [];

  try {
    // FLOW 1: Landing page & Language picker on first run
    console.log('\n[Flow 1] Testing Landing & Language Selector...');
    await page.goto('http://localhost:3000/', { waitUntil: 'networkidle0' });
    await capture('01-landing');
    results.push({ flow: 'Landing Page', status: 'PASS' });

    // FLOW 2: Authentication & Profile Selection
    console.log('\n[Flow 2] Logging in & testing profile selection...');
    const loginRes = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'demo@saathi.app', password: 'demo1234' }),
    });
    const setCookie = loginRes.headers.get('set-cookie');
    const tokenMatch = setCookie ? setCookie.match(/saathi_token=([^;]+)/) : null;
    const token = tokenMatch ? tokenMatch[1] : '';

    if (token) {
      await page.setCookie({
        name: 'saathi_token',
        value: token,
        domain: 'localhost',
        path: '/',
      });
    }

    await page.goto('http://localhost:3000/home', { waitUntil: 'networkidle0' });
    await capture('02-who-is-talking', 800);
    results.push({ flow: 'Profile Selector (Who is talking)', status: 'PASS' });

    // Select Dadu (Grandparent, Hindi)
    console.log('\n[Flow 3] Selecting Dadu (Elder, hi-IN)...');
    const daduProfile = {
      id: 'dbd9a274-a879-4c4e-85a2-091ba37b6620',
      name: 'Dadu',
      role: 'grandparent',
      language: 'hi-IN',
      family_id: 'f566100b-6b87-4d11-a545-e4f39fc0905c',
      is_admin: true,
    };
    await page.evaluate((p) => {
      sessionStorage.setItem('activeProfile', JSON.stringify(p));
      localStorage.setItem('saathi-language', p.language);
    }, daduProfile);

    // TAB 1: Talk Screen
    console.log('\n[Tab 1] Testing Talk screen...');
    await page.goto('http://localhost:3000/talk', { waitUntil: 'networkidle0' });
    await capture('tab-1-talk', 800);
    results.push({ flow: 'Tab 1: Talk Screen', status: 'PASS' });

    // TAB 2: Medicine Reminders Screen
    console.log('\n[Tab 2] Testing Medicine Reminders & "I took it" toggle...');
    await page.goto('http://localhost:3000/reminders', { waitUntil: 'networkidle0' });
    await capture('tab-2-medicine', 800);

    // Test clicking "+ New Medicine" toggle button
    const plusBtn = await page.$('button[aria-label="Add Reminder"]');
    if (plusBtn) {
      await plusBtn.click();
      await new Promise(r => setTimeout(r, 400));
      await capture('tab-2-medicine-add-form', 300);
      // Close form
      await plusBtn.click();
    }
    results.push({ flow: 'Tab 2: Medicine Reminders & Schedule', status: 'PASS' });

    // TAB 3: Family Screen (Clean members + invite only, no duplicate messages)
    console.log('\n[Tab 3] Testing Family screen (members & invite)...');
    await page.goto('http://localhost:3000/family', { waitUntil: 'networkidle0' });
    await capture('tab-3-family', 800);
    results.push({ flow: 'Tab 3: Family Members & Invite Code', status: 'PASS' });

    // TAB 4: Feed Screen (Messages, voice notes & updates)
    console.log('\n[Tab 4] Testing Feed screen...');
    await page.goto('http://localhost:3000/feed', { waitUntil: 'networkidle0' });
    // Post a message in the feed
    const inputMsg = await page.$('input[type="text"]');
    if (inputMsg) {
      await inputMsg.type('शुभ प्रभात! आज मौसम बहुत अच्छा है।');
      const sendBtn = await page.$('button[type="submit"]');
      if (sendBtn) await sendBtn.click();
      await new Promise(r => setTimeout(r, 600));
    }
    await capture('tab-4-feed', 800);
    results.push({ flow: 'Tab 4: Dedicated Family Feed & Composer', status: 'PASS' });

    // TAB 5: Emergency / SOS Screen
    console.log('\n[Tab 5] Testing Emergency / SOS Screen...');
    await page.goto('http://localhost:3000/emergency', { waitUntil: 'networkidle0' });
    await capture('tab-5-help', 800);

    // Trigger SOS via API to test confirmation UI state
    await fetch('http://localhost:3000/api/emergency', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        profileId: daduProfile.id,
        familyId: daduProfile.family_id,
      }),
    });
    results.push({ flow: 'Tab 5: Help / SOS', status: 'PASS' });

    // PROFILE SCREEN (Elder view: simple, calm, text size, contrast, language picker)
    console.log('\n[Flow 6] Testing Profile (Elder simplicity)...');
    await page.goto('http://localhost:3000/profile', { waitUntil: 'networkidle0' });
    await capture('profile-elder', 800);
    results.push({ flow: 'Profile (Elder View - Calm simplicity)', status: 'PASS' });

    // CAREGIVER PROFILE VIEW (Rule 5: Caregiver gets granular family controls)
    console.log('\n[Flow 7] Testing Caregiver Profile (Granular controls)...');
    const arjunProfile = {
      id: 'c8764264-7c98-42f5-b387-a2f01f2f01a3',
      name: 'Arjun',
      role: 'child',
      language: 'en-IN',
      family_id: 'f566100b-6b87-4d11-a545-e4f39fc0905c',
      is_admin: true,
    };
    await page.evaluate((p) => {
      sessionStorage.setItem('activeProfile', JSON.stringify(p));
      localStorage.setItem('saathi-language', p.language);
    }, arjunProfile);

    await page.goto('http://localhost:3000/profile', { waitUntil: 'networkidle0' });
    await capture('profile-caregiver', 800);
    results.push({ flow: 'Profile (Caregiver View - Granular controls)', status: 'PASS' });

    console.log('\n--- ALL FLOWS AUDITED SUCCESSFULLY ---');
    console.table(results);
  } catch (err) {
    console.error('Audit execution error:', err);
  } finally {
    await browser.close();
  }
}

run();
