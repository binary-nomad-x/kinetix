/* Verification harness: renders pages in real Chrome and captures proof. */
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';

const BASE = 'http://localhost:4500';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = '.ai/screenshots';
mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu'],
});

const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 900 });

const errors = [];
page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
});

async function shoot(path, name, waitSelector = 'app-root *') {
  await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle0', timeout: 60000 });
  await page.waitforTimeout?.(0);
  await page.waitForSelector(waitSelector, { timeout: 20000 }).catch(() => undefined);
  await new Promise((resolve) => setTimeout(resolve, 1500));
  const html = await page.$eval('app-root', (el) => el.innerHTML);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: false });
  console.log(`${path} -> app-root innerHTML length: ${html.length}`);
  return html;
}

const home = await shoot('/', 'home');
console.log(`home has hero: ${home.includes('Practical Angular')}, latest: ${home.includes('Latest posts')}`);

const blog = await shoot('/blog', 'blog-list');
const cardCount = (blog.match(/app-post-card/g) ?? []).length;
console.log(`blog post-card occurrences: ${cardCount}`);

const detail = await shoot('/blog/post/mastering-angular-17-standalone-components', 'post-detail');
console.log(`detail has comments section: ${detail.includes('Comments')}`);

const admin = await shoot('/admin', 'admin-redirect');
console.log(`admin unauthenticated shows login: ${admin.includes('Admin sign in')}`);

// Login flow
await page.type('input[formcontrolname="email"]', 'admin@kinetix.test');
await page.type('input[formcontrolname="password"]', 'admin123');
await Promise.all([
  page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 30000 }).catch(() => undefined),
  page.click('button[type="submit"]'),
]);
await new Promise((resolve) => setTimeout(resolve, 2000));
const dash = await page.$eval('app-root', (el) => el.innerHTML);
await page.screenshot({ path: `${OUT}/admin-dashboard.png` });
console.log(`dashboard url: ${page.url()}`);
console.log(`dashboard has stat cards: ${dash.includes('Posts') && dash.includes('Dashboard')}`);

const posts = await shoot('/admin/posts', 'admin-posts');
console.log(`admin posts table renders: ${posts.includes('Delete selected') || posts.includes('Posts')}`);

console.log(`console/page errors: ${errors.length}`);
for (const error of errors) console.log(`  ${error}`);

await browser.close();
