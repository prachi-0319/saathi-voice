import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const SCREENSHOT_DIR = '/Users/prachikansal/.gemini/antigravity/brain/4d5f4e8c-9cc6-40ec-b248-35fbbd52d70e/screenshots';
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

async function run() {
  console.log('Launching Chrome with puppeteer-core...');
  const browser = await puppeteer.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-gpu',
      '--user-data-dir=/tmp/chrome-audit-profile',
    ],
  });

  const page = await browser.newPage();
  await page.setViewport({
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });

  const capture = async (name, url, waitMs = 500) => {
    console.log(`Navigating to ${url}...`);
    await page.goto(url, { waitUntil: 'networkidle0', timeout: 15000 }).catch(e => console.log('goto err:', e.message));
    if (waitMs) await new Promise(r => setTimeout(r, waitMs));
    const filePath = path.join(SCREENSHOT_DIR, `${name}.png`);
    await page.screenshot({ path: filePath, fullPage: false });
    console.log(`Captured ${name}.png`);
  };

  try {
    // 1. Landing
    await capture('01-landing', 'http://localhost:3000/');

    // 2. Login
    await capture('02-login', 'http://localhost:3000/login');

    // 3. Signup
    await capture('03-signup', 'http://localhost:3000/signup');

    // Log in via API to get auth token
    console.log('Logging in via API...');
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
      console.log('Cookie set successfully!');
    }

    // 4. Who is talking?
    await capture('04-home-profiles', 'http://localhost:3000/home', 1000);

    // Set activeProfile in sessionStorage
    await page.evaluate(() => {
      const p = {
        id: 'dbd9a274-a879-4c4e-85a2-091ba37b6620',
        name: 'Dadu',
        role: 'grandparent',
        language: 'hi-IN',
        family_id: 'f566100b-6b87-4d11-a545-e4f39fc0905c',
        is_admin: true,
      };
      sessionStorage.setItem('activeProfile', JSON.stringify(p));
    });

    // 5. Talk Page
    await capture('05-talk', 'http://localhost:3000/talk', 1000);

    // 6. Reminders
    await capture('06-reminders', 'http://localhost:3000/reminders', 1000);

    // 7. Family
    await capture('07-family', 'http://localhost:3000/family', 1000);

    // 8. Emergency / SOS
    await capture('08-emergency', 'http://localhost:3000/emergency', 1000);

    // 9. Settings
    await capture('09-settings', 'http://localhost:3000/settings', 800);

    // 10. Profile
    await capture('10-profile', 'http://localhost:3000/profile', 800);

    // 11. FAQ
    await capture('11-faq', 'http://localhost:3000/faq', 800);

    console.log('All screenshots captured successfully!');
  } catch (err) {
    console.error('Audit error:', err);
  } finally {
    await browser.close();
  }
}

run();
