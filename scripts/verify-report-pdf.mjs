import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
const origin = new URL(process.env.PREVIEW_URL || 'http://127.0.0.1:5187').origin;
assert.match(origin, /^http:\/\/127\.0\.0\.1:\d+$/, 'Use a local built-site preview');

const downloads = [
  ['/research/patient-persona-execution', 'LS AX 컨설팅_암환자질문유형기반병원컨설팅실행보고서.pdf'],
  ['/research/pvm-hospital-switch', 'LS AX 컨설팅_암환자는언제병원을바꾸는가.pdf'],
];
const pdfVendor = /\/(?:html2canvas\.esm|jspdf\.es\.min)-/;
const browser = await chromium.launch({
  headless: true,
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
});

async function openReport(path) {
  const context = await browser.newContext({
    acceptDownloads: true,
    viewport: { width: 1280, height: 900 },
    reducedMotion: 'reduce',
  });
  await context.route('**/*', route => {
    const request = route.request();
    return request.method() === 'GET' && new URL(request.url()).origin === origin
      ? route.continue()
      : route.abort();
  });
  const page = await context.newPage();
  const vendorRequests = new Set();
  const errors = [];
  page.on('request', request => {
    if (pdfVendor.test(request.url())) vendorRequests.add(request.url());
  });
  page.on('console', message => {
    if (message.type() === 'error' && message.text().startsWith('PDF generation failed:')) errors.push(message.text());
  });
  page.on('pageerror', error => errors.push(error.message));
  const response = await page.goto(origin + path);
  assert.equal(response.status(), 200, path);
  await page.locator('main #report-content').waitFor();
  assert.equal(vendorRequests.size, 0, path + ': PDF vendors loaded before clicking');
  return { context, page, vendorRequests, errors };
}

async function verifyDownload(report, button, filename, label) {
  const { page, vendorRequests, errors } = report;
  const settled = Promise.race([
    page.waitForEvent('download', { timeout: 30_000 }).then(download => ({ download })),
    page.waitForEvent('dialog', { timeout: 30_000 }).then(async dialog => {
      const message = dialog.message();
      await dialog.dismiss();
      return { message };
    }),
  ]);
  const [result] = await Promise.all([settled, button.click()]);
  assert(!result.message, label + ': ' + result.message + ' ' + errors.join('\n'));
  assert.equal(result.download.suggestedFilename(), filename);
  const prefix = readFileSync(await result.download.path()).subarray(0, 5).toString('ascii');
  assert.equal(prefix, '%PDF-');
  assert.equal(vendorRequests.size, 2, label + ': expected both lazy vendor chunks');
  assert.deepEqual(errors, []);
  console.log('PASS', label, filename, prefix, 'two vendor chunks after click');
}

try {
  for (const [path, filename] of downloads) {
    const report = await openReport(path);
    try {
      await verifyDownload(report, report.page.getByRole('button', { name: 'PDF 다운로드', exact: true }), filename, path);
    } finally {
      await report.context.close();
    }
  }

  const preview = await openReport(downloads[1][0]);
  try {
    const { page } = preview;
    await page.locator('main #report-content').evaluate((content, href) => {
      const link = document.createElement('a');
      link.href = href;
      link.textContent = '열기 PDF 검증 보고서';
      content.prepend(link);
    }, downloads[0][0]);
    await page.getByRole('link', { name: '열기 PDF 검증 보고서', exact: true }).click();
    const sheet = page.locator('dialog[open] #report-content');
    await sheet.waitFor();
    assert.equal(await page.locator('[id="report-content"]').count(), 2);
    await page.locator('main #report-content').evaluate(background => { background.style.display = 'none'; });
    assert.equal(preview.vendorRequests.size, 0);
    await verifyDownload(preview, sheet.getByRole('button', { name: 'PDF 다운로드', exact: true }), downloads[0][1], 'active detail sheet');
  } finally {
    await preview.context.close();
  }

  const { context, page, vendorRequests, errors } = await openReport('/research/pvm-kpi-execution-report');
  const notice = page.waitForEvent('dialog', { timeout: 5000 }).then(async dialog => {
    const message = dialog.message();
    await dialog.dismiss();
    return message;
  });
  await page.getByRole('button', { name: 'PDF 리포트 다운로드', exact: true }).click();
  assert.equal(await notice, '고객사전용 서비스 입니다');
  assert.equal(vendorRequests.size, 0);
  assert.deepEqual(errors, []);
  await context.close();
  console.log('PASS existing customer-only report notice; zero PDF vendor requests');
} finally {
  await browser.close();
}
