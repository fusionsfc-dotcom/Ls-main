import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
const origin = new URL(process.env.PREVIEW_URL || 'http://127.0.0.1:5187').origin;
assert.match(origin, /^http:\/\/127\.0\.0\.1:\d+$/, 'Use a local built-site preview');

const reports = [
  { path: '/research/patient-persona-execution', filename: 'LS AX 컨설팅_암환자질문유형기반병원컨설팅실행보고서.pdf' },
  { path: '/research/pvm-hospital-switch', filename: 'LS AX 컨설팅_암환자는언제병원을바꾸는가.pdf' },
];
const routes = [
  {
    path: '/',
    cta: 'main .intro .actions a, main #diagnosis .actions a, main #work .all-work, main #heroTalk, main #services .choice button',
    minimum: 10,
  },
  {
    path: '/free-diagnosis',
    cta: 'main .free-diagnosis .med-actions a, main .diagnosis-form .med-button, main #official-pricing .med-button',
    minimum: 6,
  },
  { path: '/clinic', cta: 'main a.med-button, main a.med-text-link, main form button[type=submit]', minimum: 7 },
  { path: '/contact?topic=free-diagnosis', cta: 'main form button[type=submit]', minimum: 1 },
  ...reports.map(report => ({
    ...report,
    cta: 'main #report-content button, main #report-content a[href^="/contact"]',
    minimum: 1,
  })),
];

const browser = await chromium.launch({
  headless: true,
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
});

async function verifyImages(page, label) {
  let count = 0;
  for (const image of await page.locator('header img, main img, footer img').all()) {
    if (!(await image.isVisible())) continue;
    await image.scrollIntoViewIfNeeded();
    const loaded = await image.evaluate(async img => {
      await img.decode().catch(() => {});
      return img.complete && img.naturalWidth > 0 && img.naturalHeight > 0;
    });
    assert(loaded, label + ' has an unreadable image: ' + await image.getAttribute('src'));
    count++;
  }
  return count;
}

async function verifyCtas(page, route, width, label) {
  let count = 0;
  for (const control of await page.locator(route.cta).all()) {
    if (!(await control.isVisible())) continue;
    await control.scrollIntoViewIfNeeded();
    const text = (await control.innerText()).trim() || await control.getAttribute('aria-label');
    const size = await control.evaluate(element => {
      const bounds = element.getBoundingClientRect();
      return { left: bounds.left, right: bounds.right, clipped: element.clientWidth > 0 && element.scrollWidth > element.clientWidth + 1 };
    });
    assert(size.left >= -1 && size.right <= width + 1 && !size.clipped, label + ' CTA does not fit: ' + text + ' ' + JSON.stringify(size));
    await control.click({ trial: true });
    count++;
  }
  assert(count >= route.minimum, label + ' did not render all expected CTAs; found ' + count);
  return count;
}

async function verifyPdf(page, route, vendors, label) {
  assert.equal(vendors.size, 0, label + ' loaded PDF packages before click');
  const pending = Promise.race([
    page.waitForEvent('download', { timeout: 30_000 }).then(download => ({ download })),
    page.waitForEvent('dialog', { timeout: 30_000 }).then(async dialog => {
      const message = dialog.message();
      await dialog.dismiss();
      return { message };
    }),
  ]);
  const [result] = await Promise.all([pending, page.getByRole('button', { name: 'PDF 다운로드', exact: true }).click()]);
  assert(!result.message, label + ' PDF alert: ' + result.message);
  assert.equal(result.download.suggestedFilename(), route.filename, label);
  const bytes = readFileSync(await result.download.path());
  assert.equal(bytes.subarray(0, 5).toString('ascii'), '%PDF-', label);
  assert(bytes.length > 10_000, label + ' PDF has no substantial rendered content');
  assert.equal(vendors.size, 2, label + ' expected both vendor chunks');
  return bytes.length;
}

async function followPrimaryCta(page, path) {
  if (path === '/') {
    await page.locator('main .intro .actions').getByRole('link', { name: '무료 온라인 진단' }).click();
    const panel = page.locator('dialog[open]');
    await panel.locator('form.ls-request').waitFor();
    await panel.getByRole('button', { name: '상세 화면 닫기' }).click();
    await panel.waitFor({ state: 'hidden' });
  }
  if (path === '/free-diagnosis') {
    await page.getByRole('link', { name: '5단계 가격표 보기' }).click();
    assert.equal(new URL(page.url()).hash, '#official-pricing');
    const amounts = await page.locator('#official-pricing .diagnosis-price').evaluateAll(elements => elements.map(element => {
      const style = getComputedStyle(element);
      return element.scrollWidth <= element.clientWidth + 1 &&
        element.getBoundingClientRect().height <= parseFloat(style.lineHeight) + 1;
    }));
    assert.deepEqual(amounts, [true, true, true, true, true], 'Every rate fits on one line');
    await page.locator('#official-pricing').getByRole('link', { name: '무료 진단 신청' }).click();
    assert.equal(new URL(page.url()).hash, '#diagnosis-request');
    await page.locator('form.diagnosis-form input[name=institution]').waitFor();
  }
  if (path === '/clinic') {
    await page.locator('main .diagnosis-actions').first().getByRole('link', { name: '무료 온라인 진단 받기' }).click();
    assert.equal(new URL(page.url()).hash, '#diagnosis');
    await page.locator('main #diagnosis form.ls-request').waitFor();
  }
}

try {
  for (const viewport of [{ width: 360, height: 800 }, { width: 390, height: 844 }]) {
    for (const route of routes) {
      const label = viewport.width + 'x' + viewport.height + ' ' + route.path;
      const context = await browser.newContext({ viewport, isMobile: true, hasTouch: true, acceptDownloads: true, reducedMotion: 'reduce' });
      const errors = [];
      const writeAttempts = [];
      const vendors = new Set();
      try {
        await context.route('**/*', requestRoute => {
          const request = requestRoute.request();
          const isRead = ['GET', 'HEAD'].includes(request.method());
          if (!isRead) writeAttempts.push(request.method());
          return new URL(request.url()).origin === origin && isRead
            ? requestRoute.continue()
            : requestRoute.abort('blockedbyclient');
        });
        const page = await context.newPage();
        page.setDefaultTimeout(7000);
        page.on('pageerror', error => errors.push(error.message));
        page.on('console', message => {
          if (message.type() === 'error' && !message.text().includes('net::ERR_BLOCKED_BY_CLIENT')) errors.push(message.text());
        });
        page.on('request', request => {
          if (/\/(?:html2canvas\.esm|jspdf\.es\.min)-/.test(request.url())) vendors.add(request.url());
        });
        const response = await page.goto(origin + route.path);
        assert.equal(response.status(), 200, label);
        await page.locator('main h1').first().waitFor();
        const width = await page.evaluate(() => ({
          layout: document.documentElement.clientWidth,
          content: document.documentElement.scrollWidth,
        }));
        assert.equal(width.layout, viewport.width, label + ' viewport did not use the declared layout width');
        assert(width.content <= width.layout, label + ' horizontal overflow: ' + JSON.stringify(width));

        const images = await verifyImages(page, label);
        const ctas = await verifyCtas(page, route, width.layout, label);
        await followPrimaryCta(page, route.path);
        const pdf = route.filename ? await verifyPdf(page, route, vendors, label) : undefined;
        assert.deepEqual(errors, [], label + ' browser errors');
        assert.deepEqual(writeAttempts, [], label + ' tried to send a write request');
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), label + ' overflow after interaction');
        console.log('PASS', label, JSON.stringify({ images, ctas, pdfBytes: pdf, errors: errors.length }));
      } finally {
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
}
