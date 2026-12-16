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
    const frame = panel.locator('.aic-viewport');
    const root = page.locator('#root');
    const viewport = (height,offsetTop)=>page.evaluate(({height,offsetTop})=>{
      Object.defineProperties(visualViewport,{
        height:{configurable:true,value:height},offsetTop:{configurable:true,value:offsetTop}
      });
      visualViewport.dispatchEvent(new Event('resize'));
      visualViewport.dispatchEvent(new Event('scroll'));
    },{height,offsetTop});
    for (const [height,top] of [[428,0],[375,28],[844,0]]) {
      await viewport(height,top);
      const cover = await panel.boundingBox();
      assert.equal(cover.y,0);
      assert(cover.height >= 844 && cover.width === 390);
      assert.equal(await panel.evaluate(el=>el.parentElement === document.body),true);
      assert.equal(await root.evaluate(el=>getComputedStyle(el).visibility),'hidden');
      const bounds = await frame.boundingBox();
      const entry = await editor.boundingBox();
      assert.equal(bounds.y,top);
      assert.equal(bounds.height,height);
      assert(entry.y >= top && entry.y+entry.height <= top+height);
      assert.equal(await editor.inputValue(),'홍보 상담');
      assert.equal(await panel.evaluate(el=>getComputedStyle(el,'::backdrop').backgroundColor),'rgb(255, 255, 255)');
      assert.equal(await panel.evaluate(el=>getComputedStyle(el).boxShadow),'none');
    }
    // Simulate a browser that clips both the dialog and backdrop at the keyboard.
    // Nothing behind the chat should be painted, even without those layers.
    await viewport(380,0);
    const clip = await page.addStyleTag({content:`
      .aic-panel::backdrop { background:transparent!important; }
      .aic-panel { clip-path:inset(0 0 calc(100% - 380px) 0); }
      #root::before { content:""; position:fixed; inset:0; background:red; z-index:2147483647; }
    `});
    const strip = {clip:{x:0,y:382,width:390,height:64},scale:'css'};
    const actual = await page.screenshot(strip);
    const white = await page.addStyleTag({content:'body > #root { display:none!important }'});
    assert((await page.screenshot(strip)).equals(actual),'content leaked under the keyboard');
    await white.evaluate(el=>el.remove());
    await clip.evaluate(el=>el.remove());
    await viewport(844,0);
    await page.locator('.aic-representative').click();
    await page.locator('.aic-lead [name=hospital]').fill('테스트의원');
    await viewport(415,0);
    assert.equal((await frame.boundingBox()).height,415);
    await viewport(844,0);
    await page.locator('[aria-label="AI 상담 닫기"]').click();
    await panel.waitFor({state:'detached'});
    assert.equal(await root.evaluate(el=>getComputedStyle(el).visibility),'visible');
    await page.setViewportSize({width:844,height:390});
    await page.locator('header .actions .pill').first().click();
    await viewport(205,0);
    assert.equal((await frame.boundingBox()).height,205);
    assert.equal(await root.evaluate(el=>getComputedStyle(el).visibility),'hidden');
    await page.locator('[aria-label="AI 상담 닫기"]').click();
    await panel.waitFor({state:'detached'});
    await page.setViewportSize({width:1280,height:900});
    await page.locator('header .actions .pill').first().click();
    assert.equal(await root.evaluate(el=>getComputedStyle(el).visibility),'visible');
    assert((await panel.boundingBox()).width < 600);
    assert.notEqual(await panel.evaluate(el=>getComputedStyle(el,'::backdrop').backgroundColor),'rgb(255, 255, 255)');
    await page.goto(origin+'/contact?topic=marketing');
    await page.setViewportSize({width:390,height:844});
    const organization = page.locator('.ls-request [name=organization]');
    await organization.fill('테스트의원');
    await page.evaluate(()=>window.scrollTo({top:320,behavior:'instant'}));
    const scroll = await page.evaluate(()=>window.scrollY);
    assert(scroll>0);
    const trigger = page.locator('header .header-ai');
    await trigger.click();
    await editor.fill('홍보 상담');
    await viewport(380,0);
    assert.equal(await root.evaluate(el=>getComputedStyle(el).visibility),'hidden');
    await page.locator('[aria-label="AI 상담 닫기"]').click();
    await panel.waitFor({state:'detached'});
    assert.equal(await organization.inputValue(),'테스트의원');
    assert.equal(await page.evaluate(()=>window.scrollY),scroll);
    assert(await trigger.isVisible());
    console.log('PASS',engine,'keyboard, clipped backdrop, rotation, lead, desktop, page scroll and draft');
  } finally {
    await browser.close();
  }
}
