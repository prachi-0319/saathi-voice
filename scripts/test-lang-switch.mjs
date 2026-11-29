import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const SCREENSHOT_DIR = '/Users/prachikansal/.gemini/antigravity/brain/4d5f4e8c-9cc6-40ec-b248-35fbbd52d70e/screenshots';

async function testLandingLanguages() {
  const browser = await puppeteer.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true });

  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle0' });

  // 1. Hindi (default or first)
  const buttons = await page.$$('div.flex.items-center.gap-1 button');
  console.log(`Found ${buttons.length} language buttons`);

  // Click Hindi (button 0)
  if (buttons[0]) {
    await buttons[0].click();
    await new Promise(r => setTimeout(r, 400));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'landing-lang-hindi.png') });
    console.log('Captured landing-lang-hindi.png');
  }

  // Click English (button 1)
  if (buttons[1]) {
    await buttons[1].click();
    await new Promise(r => setTimeout(r, 400));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'landing-lang-english.png') });
    console.log('Captured landing-lang-english.png');
  }

  // Click Hinglish (button 2)
  if (buttons[2]) {
    await buttons[2].click();
    await new Promise(r => setTimeout(r, 400));
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'landing-lang-hinglish.png') });
    console.log('Captured landing-lang-hinglish.png');
  }

  await browser.close();
  console.log('Language testing finished successfully!');
}

testLandingLanguages();
