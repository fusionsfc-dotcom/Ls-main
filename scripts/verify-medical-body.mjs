import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
const base = new URL(process.env.PREVIEW_URL || 'http://127.0.0.1:5187').origin;
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/, 'Use a local built-site preview');
const out = process.env.QA_OUTPUT || '/tmp/ls-body-check';
mkdirSync(out, { recursive: true });

const projectLinks = [
  '/projects#seoul-healing',
  '/ax/medical',
  '/projects#beautiful',
  '/projects#nature',
  '/projects#rusk-seoul',
];
const homeCards = 'main .ax-home #work .rail > a.project';
const checks = [];
const errors = [];

const browser = await chromium.launch({
  headless: true,
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
});

async function localContext(options = {}) {
  const context = await browser.newContext({ reducedMotion: 'reduce', ...options });
  await context.route('**/*', route => {
    const request = route.request();
    const localRead = new URL(request.url()).origin === base && ['GET', 'HEAD'].includes(request.method());
    return localRead ? route.continue() : route.abort();
  });
  return context;
}

try {
  const context = await localContext();
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  page.on('pageerror', error => errors.push(error.message));

  for (const width of [1440, 768, 390, 375, 360]) {
    await page.setViewportSize({ width, height: 844 });
    const response = await page.goto(base + '/');
    assert.equal(response.status(), 200);
    const home = page.locator('main .ax-home');
    await home.locator('h1').waitFor();

    const cards = page.locator(homeCards);
    assert.deepEqual(await cards.evaluateAll(links => links.map(link => link.getAttribute('href'))), projectLinks);
    for (const card of await cards.all()) {
      const images = await card.locator('img').all();
      assert(images.length >= 1, width + 'px: project card needs an image');
      for (const image of images) {
        await image.scrollIntoViewIfNeeded();
        assert(await image.evaluate(async element => {
          await element.decode();
          return element.naturalWidth > 0 && element.getBoundingClientRect().width > 0;
        }), width + 'px: project image failed to render');
      }
    }

    const services = home.locator('#services');
    const serviceButtons = services.locator('button[aria-controls]');
    assert.equal(await serviceButtons.count(), 4);
    assert.equal(await serviceButtons.first().getAttribute('aria-expanded'), 'true');
    assert.equal(await services.locator('button[aria-expanded="true"]').count(), 1);
    const ax = services.getByRole('button', { name: '병원 업무 AX', exact: true });
    await ax.click();
    await services.getByRole('link', { name: '병원 업무 AX 자세히 보기' }).waitFor();
    assert.equal(await serviceButtons.first().getAttribute('aria-expanded'), 'false');
    assert.equal(await ax.getAttribute('aria-expanded'), 'true');
    assert.equal(await services.getByRole('link', { name: '병원 업무 AX 자세히 보기' }).getAttribute('href'), '/ax/medical');
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), width + 'px: page width overflow');

    if (width === 375) {
      const rail = home.locator('#work .rail');
      assert(await rail.evaluate(element => element.scrollWidth > element.clientWidth), 'Project rail scrolls within the viewport');
      await rail.evaluate(element => element.scrollTo({ left: 0, behavior: 'instant' }));
      await home.getByRole('button', { name: '다음 프로젝트', exact: true }).press('Enter');
      await page.waitForFunction(() => document.querySelector('#work .rail').scrollLeft > 2);
      await home.getByRole('button', { name: '이전 프로젝트', exact: true }).press('Enter');
      await page.waitForFunction(() => document.querySelector('#work .rail').scrollLeft <= 2);

      const banner = home.locator('figure.film');
      const slides = banner.getByRole('group', { name: '배너 선택' }).getByRole('button');
      assert.equal(await slides.count(), 3);
      assert(await banner.evaluate(element => element.classList.contains('paused')), 'Reduced motion pauses the carousel');
      await slides.first().press('ArrowRight');
      assert.equal(await slides.nth(1).getAttribute('aria-current'), 'true');
      assert(await slides.nth(1).evaluate(element => element === document.activeElement));

      await home.getByRole('link', { name: '전체 수행 사례 보기' }).click();
      const gallery = page.locator('dialog[open] .med-project-grid');
      await gallery.waitFor();
      for (const link of projectLinks.filter(href => href.startsWith('/projects#'))) {
        assert.equal(await gallery.locator(link.slice('/projects'.length)).count(), 1, 'Home project points to a detail card');
      }
      await page.getByRole('button', { name: '상세 화면 닫기', exact: true }).click();
      await gallery.waitFor({ state: 'hidden' });
      checks.push('375px: keyboard rail and carousel, reduced motion, project detail sheet');
    }
    checks.push(width + 'px: five project cards and images, four service controls, no horizontal page overflow');
  }

  await page.goto(base + '/projects');
  await page.locator('main .med-project-grid > article').first().waitFor();
  assert.equal(await page.locator('main .med-project-grid > article').count(), 10);
  await page.goto(base + '/insights');
  await page.locator('main #medical-reports .med-report-card').first().waitFor();
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  checks.push('Direct projects and insights routes show their current card lists');

  const staticContext = await localContext({ javaScriptEnabled: false, viewport: { width: 375, height: 844 } });
  const staticPage = await staticContext.newPage();
  await staticPage.goto(base + '/', { waitUntil: 'domcontentloaded' });
  assert(await staticPage.locator('main .ax-home h1').isVisible());
  assert.equal(await staticPage.locator(homeCards).count(), 5);
  assert.equal(await staticPage.locator('main .ax-home #services button[aria-controls]').count(), 4);
  checks.push('375px without JavaScript: home heading, five project cards and four service controls');

  assert.deepEqual(errors, []);
  writeFileSync(out + '/verification.json', JSON.stringify({ base, checks, errors }, null, 2));
  checks.forEach(check => console.log('PASS', check));
} finally {
  await browser.close();
}
