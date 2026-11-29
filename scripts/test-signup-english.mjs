import puppeteer from 'puppeteer-core';
import path from 'path';

const SCREENSHOT_DIR = '/Users/prachikansal/.gemini/antigravity/brain/4d5f4e8c-9cc6-40ec-b248-35fbbd52d70e/screenshots';

async function testEnglishSignup() {
  const browser = await puppeteer.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true });

  // 1. Go to landing page and click English
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle0' });
  const buttons = await page.$$('div.flex.items-center.gap-1 button');
  if (buttons[1]) {
    await buttons[1].click(); // English
    await new Promise(r => setTimeout(r, 400));
  }

  // 2. Click "For Family" card
  const familyCard = await page.$('a[href="/signup?type=family"]');
  if (familyCard) {
    await familyCard.click();
    await page.waitForNavigation({ waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 600));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03-signup-family-english.png') });
    console.log('Captured 03-signup-family-english.png');
  }

  // 3. Navigate to individual signup in English
  await page.goto('http://localhost:3000/signup?type=individual', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03-signup-individual-english.png') });
  console.log('Captured 03-signup-individual-english.png');

  // 4. Navigate to FAQ to verify warnings
  await page.goto('http://localhost:3000/faq', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '11-faq-warnings-english.png') });
  console.log('Captured 11-faq-warnings-english.png');

  await browser.close();
}

testEnglishSignup();
