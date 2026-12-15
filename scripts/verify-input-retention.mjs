// Run against the locally served production build. Never submit real inquiries.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readdirSync, readFileSync} from 'node:fs';

const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
const origin = process.env.PREVIEW_URL || 'http://127.0.0.1:5187';
assert.equal(new URL(origin).hostname, '127.0.0.1');
let count = 0;
for (const file of readdirSync('dist', {recursive:true}).filter(f=>f.endsWith('.html'))) {
  const html = readFileSync('dist/'+file, 'utf8');
  if (!html.includes('<div id="root">')) continue;
  for (const [tag] of html.matchAll(/<(?:input|textarea|select)(?=[\s>])[^>]*>/g)) {
    assert.match(tag, /\sdisabled\b/, file);
    count++;
  }
}
assert(count > 0);
console.log('PASS static controls protected:', count);

const browser = await chromium.launch({executablePath:process.env.CHROME_PATH});
const errors = [];
async function open(width) {
  const page = await browser.newPage({viewport:{width,height:844},isMobile:width<700,hasTouch:width<700});
  page.setDefaultTimeout(8000);
  page.on('pageerror', e=>errors.push(e.message));
  await page.route('**/*', r=>r.request().method()==='GET' && r.request().url().startsWith(origin+'/') ? r.continue() : r.abort());
  return page;
}
async function typeKorean(page, field) {
  const cdp = await page.context().newCDPSession(page);
  await field.focus();
  const node = await field.elementHandle();
  for (const text of ['ㅅ','서','서울','서울ㅎ','서울하','서울한','서울한방병원']) {
    if (text==='서울ㅎ' && page.viewportSize().width===390) await page.setViewportSize({width:390,height:510});
    await cdp.send('Input.imeSetComposition',{text,selectionStart:text.length,selectionEnd:text.length});
    await page.waitForTimeout(65);
    assert.equal(await field.inputValue(),text);
  }
  await cdp.send('Input.insertText',{text:'서울한방병원'});
  await cdp.detach();
  assert(await node.evaluate(n=>n.isConnected && document.activeElement===n));
  assert.equal(await field.inputValue(),'서울한방병원');
}
async function loadSlowly(path, width) {
  const page = await open(width);
  let resume;
  const gate = new Promise(resolve=>resume=resolve);
  await page.route('**/assets/index-*.js',async r=>{await gate; await r.continue()});
  await page.goto(origin+path,{waitUntil:'commit'});
  const field = page.locator('form.ls-request [name=organization]');
  await field.waitFor({state:'attached'});
  assert(await field.isDisabled());
  assert(await field.evaluate(n=>{n.focus();return document.activeElement!==n}));
  resume();
  await page.locator('main[data-ax-ready]').waitFor({state:'attached'});
  await typeKorean(page,field);
  await page.close();
}
async function popup(marketing) {
  const page = await open(390);
  await page.goto(origin+'/');
  const enter = async ()=>{
    if (marketing) {
      await page.locator('.med-mobile-tabbar a[href="/marketing"]').click();
      await page.locator('.ls-sheet .offer-estimate').click();
    } else await page.locator('.intro .pill').first().click();
  };
  const form = page.locator('.ls-sheet form.ls-request:visible');
  const get = name=>form.locator('[name='+name+']');
  const close = async ()=>{
    await page.locator('.ls-sheet button[aria-label="상세 화면 닫기"]').click();
    await page.locator('.ls-sheet').waitFor({state:'hidden'});
  };
  await enter();
  await typeKorean(page,get('organization'));
  await page.waitForTimeout(3300);
  assert.equal(await get('organization').inputValue(),'서울한방병원');
  const values = marketing ? {manager:'테스트',contact:'test@example.invalid',task:'홍보대행 견적 문의'} :
    {contact:'010-0000-0000',email:'test@example.invalid'};
  for (const [key,value] of Object.entries(values)) await get(key).fill(value);
  if (marketing) {
    await get('topic').selectOption('website');
    await get('task').fill('홈페이지');
    await get('topic').selectOption('free-diagnosis');
    await get('topic').selectOption('marketing');
  }
  await get('consent').check();
  await close();
  await enter();
  assert.equal(await get('consent').isChecked(),false);
  for (const [key,value] of Object.entries({organization:'서울한방병원',...values})) assert.equal(await get(key).inputValue(),value);
  await page.route('**/api/contact', r=>r.fulfill({json:{success:true}}));
  await get('consent').check();
  await form.locator('button[type=submit]').click();
  await page.locator('.ls-sheet').getByText('문의가 접수됐습니다. 확인 후 연락드리겠습니다.').waitFor();
  await close();
  await enter();
  assert.equal(await get('organization').inputValue(),'');
  await page.close();
}
async function lateReply(newsletter) {
  const page = await open(390);
  let resume;
  const pending = new Promise(resolve=>resume=resolve);
  const path = newsletter ? '**/newsletter' : '**/api/contact';
  await page.route(path,async r=>{
    await pending;
    await r.fulfill({json:{success:true,message:'OK'}});
  });
  await page.goto(origin+(newsletter?'/insights':'/'));
  const openForm = ()=>page.locator('.intro .pill').first().click();
  const close = ()=>page.locator('.ls-sheet button[aria-label="상세 화면 닫기"]').click();
  if (!newsletter) await openForm();
  const form = page.locator(newsletter ? '.med-newsletter form' : '.ls-sheet form.ls-request');
  const email = form.locator('input[type=email]');
  if (!newsletter) {
    await form.locator('[name=organization]').fill('서울한방병원');
    await form.locator('[name=contact]').fill('010-0000-0000');
  }
  await email.fill('first@example.invalid');
  await form.locator('[name=consent]').check();
  const sent = page.waitForRequest(path);
  await form.locator('button[type=submit]').click();
  await sent;
  if (!newsletter) {
    await close();
    await openForm();
  }
  await email.fill('next@example.invalid');
  const response = page.waitForResponse(path);
  resume();
  await response;
  if (newsletter) await page.locator('.med-newsletter [role=status]').waitFor();
  else {
    await close();
    await openForm();
  }
  assert.equal(await email.inputValue(),'next@example.invalid');
  await page.close();
}
async function lead() {
  const page = await open(390);
  await page.route('**/api/lead',r=>r.fulfill({status:503,json:{}}));
  await page.goto(origin+'/');
  await page.locator('header .actions .pill').first().click();
  const toggle = page.locator('.aic-representative');
  const form = page.locator('form.aic-lead');
  await typeKorean(page,page.locator('.aic-compose textarea'));
  await toggle.click();
  await typeKorean(page,form.locator('[name=hospital]'));
  await toggle.click();
  assert.equal(await page.locator('.aic-compose textarea').inputValue(),'서울한방병원');
  await toggle.click();
  await form.locator('[name=name]').fill('테스트');
  await form.locator('[name=phone]').fill('010-0000-0000');
  await form.locator('[name=consent]').check();
  await form.locator('.aic-primary').click();
  await page.getByText('다시 작성하기').click();
  assert.equal(await form.locator('[name=hospital]').inputValue(),'서울한방병원');
  await page.close();
}
try {
  for (const width of [390,1440]) {
    await Promise.all(['/clinic','/contact?topic=marketing','/contact?topic=free-diagnosis'].map(p=>loadSlowly(p,width)));
    console.log('PASS delayed JS + Korean IME:',width);
  }
  await Promise.all([popup(false),popup(true),lead()]);
  await Promise.all([lateReply(true),lateReply(false)]);
  console.log('PASS new input survives delayed contact and newsletter responses');
  assert.deepEqual(errors,[]);
  console.log('PASS popup drafts, topic changes, simulated success and retry');
} finally {
  await browser.close();
}
