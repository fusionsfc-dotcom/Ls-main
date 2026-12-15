// The keyboard can shrink the visual viewport without resizing the page.
// Keep the area under the translucent iOS keyboard accessories opaque.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const pw = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
const origin = process.env.PREVIEW_URL || 'http://127.0.0.1:5187';
assert.equal(new URL(origin).hostname,'127.0.0.1');

for (const engine of ['webkit','chromium']) {
  const browser = await pw[engine].launch(engine==='chromium' ? {executablePath:process.env.CHROME_PATH} : {});
  try {
    const page = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    page.setDefaultTimeout(9500);
    await page.route('**/*',r=>r.request().method()==='GET' && r.request().url().startsWith(origin+'/') ? r.continue() : r.abort());
    await page.goto(origin+'/');
    await page.locator('header .actions .pill').first().click();
    const editor = page.locator('.aic-compose textarea');
    await editor.fill('홍보 상담');
    const panel = page.locator('dialog.aic-panel[open]');
    const viewport = (height,offsetTop)=>page.evaluate(({height,offsetTop})=>{
      Object.defineProperties(visualViewport,{
        height:{configurable:true,value:height},offsetTop:{configurable:true,value:offsetTop}
      });
      visualViewport.dispatchEvent(new Event('resize'));
      visualViewport.dispatchEvent(new Event('scroll'));
    },{height,offsetTop});
    for (const [height,top] of [[428,0],[375,28],[844,0]]) {
      await viewport(height,top);
      const bounds = await panel.boundingBox();
      const entry = await editor.boundingBox();
      assert.equal(bounds.y,top);
      assert.equal(bounds.height,height);
      assert(entry.y >= top && entry.y+entry.height <= top+height);
      assert.equal(await editor.inputValue(),'홍보 상담');
      assert.equal(await panel.evaluate(el=>getComputedStyle(el,'::backdrop').backgroundColor),'rgb(255, 255, 255)');
      assert.equal(await panel.evaluate(el=>getComputedStyle(el).boxShadow),'none');
    }
    await page.locator('.aic-representative').click();
    await page.locator('.aic-lead [name=hospital]').fill('테스트의원');
    await viewport(415,0);
    assert.equal((await panel.boundingBox()).height,415);
    await viewport(844,0);
    await page.locator('[aria-label="AI 상담 닫기"]').click();
    await panel.waitFor({state:'detached'});
    await page.setViewportSize({width:1280,height:900});
    await page.locator('header .actions .pill').first().click();
    assert((await panel.boundingBox()).width < 600);
    assert.notEqual(await panel.evaluate(el=>getComputedStyle(el,'::backdrop').backgroundColor),'rgb(255, 255, 255)');
    console.log('PASS',engine,'mobile keyboard resize, offset, restore, lead and desktop dialog');
  } finally {
    await browser.close();
  }
}
