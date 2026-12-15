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
const publicPages = [...new Set([...paths, '/research', '/strategy', '/execution', '/experience',
  '/insights/pvm-report', '/contact?topic=free-diagnosis'])];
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
    window.shells = new WeakSet();
    new MutationObserver((records) => {
      for (const change of records) {
        const set = change.attributeName === 'data-ax-wait' ? window.queued : window.shells;
        set.add(change.target);
      }
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-ax-wait','data-ax-shell'] });
  });
  for (const path of routes) {
    await page.goto(origin + path, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-ax-ready]', { state: 'attached', timeout: 5000 });
    await page.waitForSelector('main h1', { state: 'attached', timeout: 5000 });
    const missed = await page.evaluate(() => {
      const missing = [];
      const scope = document.body.classList.contains('ax-report-motion')
        ? 'body *' : 'main *, .med-header, .med-footer, .med-footer *';
      for (const el of document.querySelectorAll(scope)) {
        if (
          !el.getBoundingClientRect().height ||
          el.closest('script,style,noscript,template,.ax-effect,[hidden]')
        )
          continue;
        const text = Array.from(el.childNodes).some(
          (n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim(),
        );
        let node = el;
        while (node && !window.queued.has(node)) node = node.parentElement;
        if (node) continue;
        if (text || el.matches('img,canvas,svg,video,iframe,button,input,select,textarea')) {
          missing.push(el.tagName + ' ' + el.textContent.trim().slice(0, 36));
        } else if (el instanceof HTMLElement && !window.shells.has(el)) {
          const css = getComputedStyle(el);
          if ((!['rgba(0, 0, 0, 0)', 'rgb(255, 255, 255)'].includes(css.backgroundColor)) ||
              css.backgroundImage !== 'none' || css.boxShadow !== 'none' ||
              ['Top','Right','Bottom','Left'].some(side => parseFloat(css['border'+side+'Width']) > 0)) {
            missing.push('exposed surface ' + el.tagName + '.' + el.className);
          }
        }
      }
      if (document.documentElement.scrollWidth > innerWidth + 1) missing.push('horizontal overflow');
      return missing;
    });
    if (missed.length) issues.push([width, path, missed.slice(0, 5)]);
  }
  // Inspect the actual paint, not just the presence of a queue attribute.
  // Freeze each of the five project cards before the first drag and halfway through it.
  await page.goto(origin + '/');
  await page.waitForSelector('.ax-home[data-ax-ready]', { state: 'attached' });
  const frames = await page.evaluate(async () => {
    const rail = document.querySelector('#work .rail');
    const cards = [...rail.querySelectorAll('.art')];
    const results = [];
    const next = () => new Promise(requestAnimationFrame);
    const deadline = performance.now() + 12000;
    document.querySelector('#work').scrollIntoView({behavior:'instant'});
    for (const card of cards) {
      if (!card.hasAttribute('data-ax-wait') && !card.getAnimations().length) break;
      card.scrollIntoView({block:'center', inline:'nearest', behavior:'instant'});
      while (!card.getAnimations().some(a => a.effect.getKeyframes().some(k => k.clipPath))) {
        if (performance.now() > deadline) return results;
        await next();
      }
      const track = card.parentElement.querySelector('.ax-frame-track');
      if (!track) break;
      const animation = card.getAnimations().find(a=>a.effect.getKeyframes().some(k=>k.clipPath));
      const { delay, duration } = animation.effect.getTiming();
      const group = card.parentElement.getAnimations({subtree:true}).filter(a=>a instanceof Animation && a.effect.target.closest('.project'));
      const seek = time => group.forEach(a=>{ a.pause(); a.currentTime=time; });
      seek(delay / 2);
      const blank = getComputedStyle(card).clipPath.includes('100% 100%');
      seek(delay + duration / 2);
      const clip = getComputedStyle(card).clipPath;
      const rect = card.getBoundingClientRect();
      const cursor = track.querySelector('.ax-pointer').getBoundingClientRect();
      const edge = parseFloat(clip.match(/([.0-9]+)%/)?.[1] ?? 'NaN');
      const delta = Math.abs(cursor.left + 2 - (rect.left + rect.width * (1 - edge / 100)));
      results.push(blank && edge > 0 && edge < 100 && delta < 1);
      group.forEach(a=>a.finish());
      await next();
    }
    return results;
  });
  if (frames.length !== 5 || !frames.every(Boolean)) issues.push([width,'project frames',frames]);
  await page.close();
}
try {
  await Promise.all([390, 1440].map((w) => check(w, publicPages)));
  assert.deepEqual(issues, []);
  console.log(
    'PASS ' +
      publicPages.length +
      ' public views at 390 and 1440px. Checked initial content and painted surfaces.',
  );
} finally {
  await browser.close();
}
