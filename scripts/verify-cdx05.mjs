import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { canAcceptDiagnosis, createLocalDiagnosisMiddleware, institutionDigest, localDiagnosisEndpoint, primaryDigests, redactPublicHospitalNames } from './free-diagnosis-guard.mjs';

const html = readFileSync('dist/free-diagnosis/index.html', 'utf8');
for (const text of ['Start', 'Growth', 'Pro AX', 'Partner', 'SaaS', '50만 원/월', '100만 원/월',
  '150만 원/월', '100~300만 원/월', '19~49만 원/월', '우리 병원 무료 진단',
  'free-diagnosis', '환자명·증상·진료자료·결제정보', '의료광고 규정 점검 필요', '100점']) {
  assert(html.includes(text), 'Missing published draft text: ' + text);
}
assert.equal((html.match(/부가세 별도/g) || []).length, 5);
assert.equal((html.match(/<(?:input|select)[^>]+\bname=/g) || []).length, 4);
const rubric = [...html.replaceAll('<!-- -->', '').matchAll(/<th scope="row">[^<]+<\/th><td>(\d+)점<\/td>/g)].map(match => Number(match[1]));
assert.deepEqual(rubric, [15, 15, 10, 8, 7, 15, 12, 8, 10, 100]);
assert.equal(rubric.slice(0, 9).reduce((sum, value) => sum + value, 0), 100);
assert(readFileSync('dist/contact/index.html', 'utf8').includes('href="mailto:'));
assert(readFileSync('dist/contact/index.html', 'utf8').includes('href="tel:'));
assert.match(readFileSync('dist/insights/index.html', 'utf8'), /<h1/);
assert(JSON.parse(readFileSync('vercel.json', 'utf8')).rewrites.some(
  rewrite => rewrite.source === '/free-diagnosis' && rewrite.destination === '/free-diagnosis/index.html'));
console.log('PASS pricing, VAT, CTA, form, rubric, prerender and route regressions');

assert.equal(new Set(primaryDigests).size, 10);
assert(primaryDigests.every(digest => /^[a-f0-9]{64}$/.test(digest)));
const guardDigests = readFileSync(new URL('./free-diagnosis-guard.mjs', import.meta.url), 'utf8').match(/[a-f0-9]{64}/g);
assert(guardDigests.length > primaryDigests.length);
for (const file of readdirSync('dist', { recursive: true }).filter(name => /\.(?:html|js|mjs|json|xml|txt|map)$/i.test(name))) {
  const contents = readFileSync('dist/' + file, 'utf8');
  assert(!guardDigests.some(digest => contents.includes(digest)), 'Server guard data in public build');
  assert.equal(redactPublicHospitalNames(contents) === contents, true, 'Excluded names in public build');
}
console.log('PASS ten primary digests and an alias; names and server digests absent from public text build');

const testName = '실험용 청유별 ZQ 의원';
const testAlias = '실험용 라누별 ZX 의원';
const allowedName = '실험용 청유별 ZQ 북관 의원';
const digests = new Set([institutionDigest(testName), institutionDigest(testAlias)]);
assert.equal(redactPublicHospitalNames(testName + '의 외관', digests), '비공개 기관의 외관');
assert.equal(redactPublicHospitalNames(testAlias, digests), '비공개 기관');
assert.equal(redactPublicHospitalNames(allowedName, digests), allowedName);
const payload = { institution: allowedName, url: 'https://example.org', concern: 'website', replyMethod: 'email' };
assert(canAcceptDiagnosis(payload, digests));
for (const name of [
  testName, testName.normalize('NFD'), testAlias,
  '㈜ 의료법인 (실험용·청유별)－ｚｑ 재활병원',
]) {
  assert(!canAcceptDiagnosis({ ...payload, institution: name }, digests));
}
for (const invalid of [{ ...payload, url: 'http://localhost/' }, { ...payload, concern: 'unsupported' }, { ...payload, replyMethod: '' }, { ...payload, extra: 'extra' }]) {
  assert(!canAcceptDiagnosis(invalid, digests));
}

const middleware = createLocalDiagnosisMiddleware(digests);
const server = createServer((request, response) => middleware(request, response, () => response.writeHead(404).end()));
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
try {
  const endpoint = 'http://127.0.0.1:' + server.address().port + localDiagnosisEndpoint;
  const responses = [];
  for (const [candidate, status] of [
    [payload, 200], [{ ...payload, institution: testAlias }, 422], [{ ...payload, url: 'invalid' }, 422],
  ]) {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(candidate),
    });
    assert.equal(response.status, status);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    responses.push(await response.text());
  }
  assert.equal(responses[0], '{"accepted":true}');
  assert.equal(responses[1], responses[2]);
  assert.equal(responses[1], '{"accepted":false}');
} finally {
  await new Promise(resolve => server.close(resolve));
}
console.log('PASS normalization, alias, exact match, invalid input and identical non-acceptance responses');

if (process.env.PREVIEW_URL) {
  const base = new URL(process.env.PREVIEW_URL).origin;
  assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/, 'Use an isolated local preview');
  const require = createRequire(import.meta.url);
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
  });
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const externalRequests = [];
    const localPosts = [];
    await context.route('**/*', route => {
      const request = route.request();
      if (request.method() !== 'GET' && request.method() !== 'HEAD') {
        if (request.url() === base + localDiagnosisEndpoint) localPosts.push(request.url());
        else externalRequests.push(request.url());
      }
      return new URL(request.url()).origin === base ? route.continue() : route.abort();
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const guardSource = await context.request.get(base + '/scripts/free-diagnosis-guard.mjs?raw');
    const servedSource = await guardSource.text();
    assert(!guardDigests.some(digest => servedSource.includes(digest)), 'Dev server must not expose production digests');
    await page.goto(base + '/free-diagnosis');
    await page.getByRole('heading', { name: '병의원 무료 온라인 진단', exact: true }).waitFor();
    const landingCta = page.getByRole('link', { name: '우리 병원 무료 진단', exact: true });
    assert.match(await landingCta.getAttribute('href'), /from=free-diagnosis/);
    assert(await landingCta.evaluate(element => element.getBoundingClientRect().bottom < innerHeight));
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      assert(await page.getByRole('button', { name: '모의 검토 요청' }).evaluate(element => element.getBoundingClientRect().height >= 44));
    }
    await page.getByLabel('기관명', { exact: true }).focus();
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'diagnosis-url');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'diagnosis-concern');

    await page.getByRole('button', { name: '모의 검토 요청' }).click();
    assert.equal(localPosts.length, 0);
    await page.getByLabel('기관명', { exact: true }).fill(allowedName);
    await page.getByLabel('공개 URL').fill('https://example.org');
    await page.getByLabel('고민 유형').selectOption('booking');
    await page.getByLabel('회신 방법').selectOption('email');
    await page.getByRole('button', { name: '모의 검토 요청' }).click();
    await page.getByText('검토 요청이 모의 접수되었습니다.', { exact: false }).waitFor();
    const consultation = page.getByRole('link', { name: '선택한 주제로 상담하기' });
    const query = new URL(await consultation.getAttribute('href'), base).searchParams;
    assert.equal(query.get('from'), 'free-diagnosis');
    assert.equal(query.get('concern'), 'booking');
    assert.equal(query.get('topic'), '상담·직원교육');
    await consultation.click();
    await page.getByText('선택하신 고민은 ‘상담·예약’입니다.', { exact: false }).waitFor();
    const topic = page.getByRole('combobox', { name: '상담 주제 (필수)' });
    assert.equal(await topic.inputValue(), '상담·직원교육');
    for (const key of ['diagnosis', 'happycare', 'marketing', 'website', 'free-diagnosis', '의료 AX', '기업 AX']) {
      assert.equal(await topic.locator('option').evaluateAll((options, value) => options.some(option => option.value === value), key), true);
    }
    await topic.selectOption('의료 AX');
    assert.equal(await topic.inputValue(), '의료 AX');
    const contactSheet = page.locator('dialog[open]');
    await contactSheet.locator('a[href^="mailto:"]').waitFor();
    await contactSheet.locator('a[href^="tel:"]').waitFor();
    await page.goto(base + '/contact?type=ax');
    assert.equal(await topic.inputValue(), '기업 AX');
    await page.goto(base + '/insights');
    await page.locator('main h1').waitFor();
    assert.deepEqual(errors, []);
    assert.equal(localPosts.length, 1);
    assert.equal(externalRequests.length, 0);
    console.log('PASS 390px and 1440px, keyboard, submit, topic selection, contact and insights, one local POST, zero external sends');
  } finally {
    await browser.close();
  }
}
