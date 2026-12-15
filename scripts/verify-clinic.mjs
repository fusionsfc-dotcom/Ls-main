// Local-only browser checks, with no external submissions or analytics.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
const origin=process.env.PREVIEW_URL || 'http://127.0.0.1:5187';
assert.equal(new URL(origin).hostname,'127.0.0.1');
for (const old of ['/jeju','/ax/medical/jeju']) {
const redirect=await fetch(origin+old+'?source=test',{redirect:'manual'});
assert.equal(redirect.status,301);
assert.equal(redirect.headers.get('location'),'/clinic?source=test');
}
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
try {
  for(const width of [390,1440]) {
    const page=await browser.newPage({viewport:{width,height:width===390?844:950},reducedMotion:'reduce'});
    page.setDefaultTimeout(4500);
    let sent=[], errors=[], fail=false;
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',route=>{
      const request=route.request();
      if(request.method()==='POST' && (request.url()===origin+'/api/contact' || request.url().endsWith('/newsletter'))) {
        sent.push(request.postDataJSON());
        return route.fulfill({status:fail?503:200,json:{success:!fail,message:fail?'실패':'구독 완료'}});
      }
      if(request.url().includes('plausible.io')) errors.push('unexpected tracking');
      return request.url().startsWith(origin+'/') && request.method()==='GET' ? route.continue() : route.abort();
    });
    const titles={
      '/':'병의원·암병원 컨설팅과 의료 AX | LS AX 컨설팅',
      '/clinic':'병의원 홍보·무료 온라인 진단 | LS AX 컨설팅',
      '/ax/medical':'병원 업무 AI 전환(AX)과 의료 플랫폼 | LS AX 컨설팅',
      '/insights':'PVM 환자 인사이트와 의료서비스 연구 | LS AX 컨설팅',
      '/about':'석현이 대표 이력 | 병의원·암병원 컨설팅과 의료 AX',
      '/contact':'병원 컨설팅·홍보대행·홈페이지 제작 문의 | LS AX 컨설팅'
    };
    const go=async path=>{
      await page.goto(origin+path);
      await page.locator(path==='/' ? '.intro .pill' : 'main h1').first().waitFor({state:'attached'});
    };
    for(const [path,title] of Object.entries(titles)){
      await go(path);
      await page.waitForFunction(expected=>document.title===expected,title);
      assert.equal(await page.title(),title);
      assert.equal(await page.locator('[property="og:title"]').getAttribute('content'),path==='/'?'LS AX 컨설팅 | 병의원 개원·운영·홍보':title);
      assert.equal(await page.locator('[property="og:description"]').getAttribute('content'),path==='/'?'병의원 홍보대행과 AI 홈페이지 제작, 상담·예약 업무의 AI 전환을 돕습니다.':await page.locator('meta[name=description]').getAttribute('content'));
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://www.lsconsulting.co.kr'+path);
      assert.equal(await page.locator('h1').count(),1);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      if(path==='/'||path==='/clinic'){
        const actions=page.locator(path==='/' ? '.intro .actions, .ax-home #diagnosis .actions' : 'main .diagnosis-actions');
        assert.equal(await actions.count(),2);
        assert((await actions.first().boundingBox()).y<700);
        if(path==='/') {
          assert.equal((await page.locator('h1').innerText()).replace(/\s+/g,' '),'검색되는 병원에서 선택되는 병원으로');
          assert(await page.locator('h1').evaluate(h=>h.offsetHeight<=2*parseFloat(getComputedStyle(h).lineHeight)+1));
        }
        for(const action of await actions.all()) assert.equal((await action.locator('a').first().innerText()).trim(),path==='/'?'무료 온라인 진단':'무료 온라인 진단 받기');
      }
    }
    for(const [path,topic] of [['/','free-diagnosis'],['/clinic','free-diagnosis'],['/contact?topic=diagnosis','diagnosis'],['/contact?topic=marketing','marketing']]){
      await go(path);
      if(path==='/') await page.locator('.intro .pill').first().click();
      if(path==='/clinic') await page.locator('.diagnosis-actions a').first().click();
      const form=page.locator('form.ls-request:visible');
      const submit=form.locator('[type=submit]');
      const count=sent.length;
      await submit.click();
      assert.equal(sent.length,count);
      if(topic==='free-diagnosis'){
        assert.deepEqual(await form.locator('input:visible:not([type=checkbox]),select,textarea')
          .evaluateAll(nodes=>nodes.map(n=>n.name)),['organization','contact','email']);
        assert.equal(await page.getByText('환자·보호자를 위한 정보를 찾으시나요?').count(),0);
        await form.locator('[name=organization]').fill('테스트의원');
        await form.locator('[name=email]').fill('test@example.invalid');
      } else {
        assert.equal(await form.locator('select').inputValue(),topic);
        assert.equal(await form.locator('textarea').getAttribute('maxlength'),'500');
      }
      const contact=form.locator('[name=contact]');
      await contact.fill('invalid');
      await submit.click();
      assert.equal(sent.length,count);
      await form.locator('[name=consent]').check();
      await submit.click();
      await form.getByRole('alert').waitFor();
      assert.equal(sent.length,count);
      await contact.fill(topic==='free-diagnosis'?'010-0000-0000':'test@example.invalid');
      fail=true;
      await submit.click();
      await form.locator('.direct-sms').waitFor();
      assert.equal(sent.at(-1).topic,topic);
      if(topic==='free-diagnosis'){
        assert.equal(sent.at(-1).email,'test@example.invalid');
        assert.equal(sent.at(-1).contact,'010-0000-0000');
        assert.equal(sent.at(-1).organization,'테스트의원');
      }
      fail=false;
      await submit.click();
      await page.getByText('문의가 접수됐습니다. 확인 후 연락드리겠습니다.').waitFor();
      assert.equal(sent.length,count+2);
    }
    await go('/insights');
    const newsletter=page.locator('.med-newsletter form');
    await newsletter.locator('input[type=email]').fill('news@example.invalid');
    await newsletter.locator('button').click();
    assert(!sent.at(-1).email);
    await newsletter.locator('[name=consent]').check();
    await newsletter.locator('button').click();
    await page.getByText('구독 완료').waitFor();
    assert.equal(sent.at(-1).consent,true);
    assert.deepEqual(errors,[]);
    console.log('PASS',width,'metadata, CTA, contact, newsletter and validation');
    await page.close();
  }
} finally { await browser.close(); }
