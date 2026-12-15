// Run against the local production preview after npm run build.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
const { origin, hostname } = new URL(process.env.PREVIEW_URL || 'http://127.0.0.1:5188');
assert(['localhost', '127.0.0.1'].includes(hostname));
const paths = Array.from(
  readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g),
  (match) => new URL(match[1]).pathname,
);
assert(paths.includes('/'));
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH });
const issues = [];

async function check(width, routes) {
  const page = await browser.newPage({ viewport: { width, height: 844 }, reducedMotion: 'no-preference' });
  page.on('pageerror', (e) => issues.push([width, page.url(), e.message]));
  await page.route('**/*', (route) => {
    const req = route.request();
    return req.method() === 'GET' && new URL(req.url()).origin === origin ? route.continue() : route.abort();
  });
  // Remember even the elements that finished before the first assertion.
  await page.addInitScript(() => {
    window.queued = new WeakSet();
    new MutationObserver((records) => {
      for (const change of records) window.queued.add(change.target);
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-ax-wait'] });
  });
  for (const path of routes) {
    await page.goto(origin + path, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-ax-ready]', { state: 'attached', timeout: 5000 });
    await page.waitForSelector('main h1', { state: 'attached', timeout: 5000 });
    const missed = await page.evaluate(() => {
      const missing = [];
      for (const el of document.querySelectorAll('main *')) {
        if (
          !el.getBoundingClientRect().height ||
          el.closest('script,style,noscript,template,.ax-effect,[hidden]')
        )
          continue;
        const text = Array.from(el.childNodes).some(
          (n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim(),
        );
        if (!text && !el.matches('img,canvas,svg,video,iframe,button,input,select,textarea')) continue;
        let node = el;
        while (node && !window.queued.has(node)) node = node.parentElement;
        if (!node) missing.push(el.tagName + ' ' + el.textContent.trim().slice(0, 36));
      }
      if (document.documentElement.scrollWidth > innerWidth + 1) missing.push('horizontal overflow');
      return missing;
    });
    if (missed.length) issues.push([width, path, missed.slice(0, 5)]);
  }
  await page.close();
}
try {
  await Promise.all([390, 1440].map((w) => check(w, paths)));
  assert.deepEqual(issues, []);
  console.log(
    'PASS ' +
      paths.length +
      ' public URLs at 390 and 1440px. All initially rendered content belongs to a motion group.',
  );
} finally {
  await browser.close();
}
