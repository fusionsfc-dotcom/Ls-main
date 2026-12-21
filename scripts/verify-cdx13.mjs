import assert from 'node:assert/strict';
import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { localDiagnosisEndpoint, redactPublicHospitalNames } from './free-diagnosis-guard.mjs';

const forbiddenTerm = /(?<![a-z0-9_/-])PVM(?![a-z0-9_/-])/i;
const assertPublicCopy = (text, label) => {
  assert.equal(forbiddenTerm.test(text), false, 'Internal terminology in ' + label);
  assert.equal(redactPublicHospitalNames(text) === text, true, 'Excluded institution name in ' + label);
};

const publicFiles = readdirSync('dist', { recursive: true })
  .filter(file => /\.(?:html|svg|xml|txt)$/i.test(file) || file === 'publication-index.json');
for (const file of publicFiles) assertPublicCopy(readFileSync(join('dist', file), 'utf8'), file);
console.log('PASS public vocabulary and institution checks in ' + publicFiles.length + ' static files');

const path = '/free-diagnosis';
const canonical = 'https://www.lsconsulting.co.kr' + path;
const title = '병의원 무료 온라인 진단과 5단계 가격표 | LS AX 컨설팅';
const description = '병의원 운영자를 위한 무료 온라인 진단입니다. 검색 노출, 홈페이지, 문의·예약 동선의 점검 기준과 월 패키지·도구 구독 요금을 확인하세요.';
const html = readFileSync('dist' + path + '/index.html', 'utf8');
assert(html.includes('<title>' + title + '</title>') || html.includes('<title data-rh="true">' + title + '</title>'));
for (const [attribute, name, content] of [
  ['name', 'description', description],
  ['property', 'og:title', title],
  ['property', 'og:description', description],
  ['property', 'og:url', canonical],
]) assert(html.includes(attribute + '="' + name + '" content="' + content + '"'), name);
assert(html.includes('rel="canonical" href="' + canonical + '"'));
console.log('PASS prerendered title, description, OG metadata and canonical');

if (!process.env.PREVIEW_URL) process.exit(0);
const preview = new URL(process.env.PREVIEW_URL);
const staticPreview = new URL(process.env.STATIC_PREVIEW_URL || preview);
for (const url of [preview, staticPreview]) assert.match(url.origin, /^http:\/\/127\.0\.0\.1:\d+$/);

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
const browser = await chromium.launch({
  headless: true,
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
});
try {
  const context = await browser.newContext({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  let localPosts = 0;
  let unexpectedWrites = 0;
  await context.route('**/*', route => {
    const request = route.request();
    const url = new URL(request.url());
    const read = ['GET', 'HEAD'].includes(request.method());
    if (preview.origin === url.origin && url.pathname === localDiagnosisEndpoint && request.method() === 'POST') {
      localPosts++;
      return route.continue();
    }
    if (!read) {
      unexpectedWrites++;
      return route.abort();
    }
    return [preview.origin, staticPreview.origin].includes(url.origin) ? route.continue() : route.abort();
  });

  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.goto(preview.origin + path, { waitUntil: 'domcontentloaded' });
  const form = page.locator('.diagnosis-form');
  const submit = form.getByRole('button', { name: '모의 검토 요청' });
  await submit.waitFor();
  const price = page.locator('#official-pricing');
  const metrics = [];

  for (const width of [375, 390, 430, 1440]) {
    await page.setViewportSize({ width, height: 812 });
    assert.equal(await price.locator('.diagnosis-price').count(), 5);
    const measured = await page.evaluate(() => ({
      screen: innerWidth,
      document: document.documentElement.scrollWidth,
      amounts: [...document.querySelectorAll('.diagnosis-price')].map(element => ({
        fits: element.scrollWidth <= element.clientWidth + 1,
        lines: Math.round(element.getBoundingClientRect().height / parseFloat(getComputedStyle(element).lineHeight)),
      })),
      minTarget: Math.min(...[...document.querySelectorAll('.free-diagnosis a,.free-diagnosis button,.free-diagnosis input,.free-diagnosis select')]
        .map(element => element.getBoundingClientRect().height)),
    }));
    assert.equal(measured.screen, width);
    assert(measured.document <= width + 1, 'Page overflow at ' + width);
    assert(measured.amounts.every(amount => amount.fits && amount.lines === 1), 'Price wraps or clips at ' + width);
    assert(measured.minTarget >= 44, 'Touch target below 44px at ' + width);
    metrics.push([width, Math.round(measured.minTarget)]);
  }
  console.log('PASS responsive price cards and touch targets: ' + metrics.map(([w, h]) => w + 'px/' + h + 'px').join(', '));

  await page.setViewportSize({ width: 375, height: 812 });
  const institution = form.getByLabel('기관명', { exact: true });
  const publicUrl = form.getByLabel('공개 URL', { exact: true });
  const error = form.getByRole('alert');
  await submit.click();
  assert.equal(localPosts, 0);
  await form.getByText('기관명을 입력해 주세요.', { exact: true }).waitFor();
  assert.equal(await institution.getAttribute('aria-invalid'), 'true');
  assert.match(await institution.getAttribute('aria-describedby'), /diagnosis-institution-error/);
  assert(await institution.evaluate(element => element === document.activeElement));
  assert.match(await error.innerText(), /항목을 확인/);
  await page.keyboard.press('Tab');
  assert(await publicUrl.evaluate(element => element === document.activeElement));
  await institution.fill('검증용 푸른이음의원');
  await publicUrl.fill('주소 오류');
  await form.getByLabel('고민 유형').selectOption('website');
  await form.getByLabel('회신 방법').selectOption('email');
  await submit.click();
  assert.equal(localPosts, 0);
  assert(await publicUrl.evaluate(element => element === document.activeElement));
  await form.getByText('https:// 또는 http://로 시작하는 공개 주소를 입력해 주세요.', { exact: true }).waitFor();
  await form.locator('.diagnosis-field-error').filter({ hasText: '공개 주소' }).scrollIntoViewIfNeeded();
  const qa = process.env.QA_OUTPUT;
  if (qa) {
    mkdirSync(qa, { recursive: true });
    await form.screenshot({ path: join(qa, 'diagnosis-form-errors-375.png') });
    await price.screenshot({ path: join(qa, 'diagnosis-pricing-375.png') });
  }

  await publicUrl.fill('https://example.org');
  await submit.click();
  await form.getByText('검토 요청이 모의 접수되었습니다.', { exact: false }).waitFor();
  assert.equal(localPosts, 1);
  assert.deepEqual(pageErrors, []);
  assert.equal(unexpectedWrites, 0);
  console.log('PASS keyboard focus, required fields, visible URL error, one mock POST and zero external writes');

  const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
  const paths = [...new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]).pathname))];
  assert(paths.includes(path));
  const queue = [...paths];
  await Promise.all(Array.from({ length: 4 }, async () => {
    const tab = await context.newPage();
    let pathname;
    while ((pathname = queue.shift())) {
      await tab.goto(staticPreview.origin + pathname, { waitUntil: 'domcontentloaded' });
      await tab.locator('h1').first().waitFor();
      const copy = await tab.evaluate(() => {
        const humanReadable = value => value && !/^(?:https?:\/\/|\/)/i.test(value);
        const schemaCopy = value => {
          if (typeof value === 'string') return humanReadable(value) ? [value] : [];
          if (Array.isArray(value)) return value.flatMap(schemaCopy);
          return value && typeof value === 'object' ? Object.values(value).flatMap(schemaCopy) : [];
        };
        const meta = [...document.querySelectorAll('meta[content], [alt], [aria-label]')].flatMap(element =>
          ['content', 'alt', 'aria-label'].map(attribute => element.getAttribute(attribute)).filter(humanReadable));
        const schema = [...document.querySelectorAll('script[type="application/ld+json"]')]
          .flatMap(element => schemaCopy(JSON.parse(element.textContent)));
        return [document.title, document.body.innerText, ...meta, ...schema].join('\n');
      });
      assertPublicCopy(copy, pathname);
    }
    await tab.close();
  }));
  assert.equal(unexpectedWrites, 0);
  console.log('PASS public vocabulary and institution checks on ' + paths.length + ' sitemap routes in the browser');
} finally {
  await browser.close();
}
