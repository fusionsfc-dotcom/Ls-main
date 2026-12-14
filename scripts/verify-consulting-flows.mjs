// Run against the local built-site preview. No external navigation, mail, calls or submissions.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
const origin = new URL(process.env.PREVIEW_URL || 'http://127.0.0.1:5188').origin;
assert(['localhost', '127.0.0.1'].includes(new URL(origin).hostname));
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH });
const errors = [];
const jejuMessage = `[제주 병의원 1개월 무료 테스트 · 방문 진단 문의]
- 병원명:
- 지역(제주시/서귀포시):
- 희망 사항(블로그 1페이지 노출 / 홈페이지 제작·리뉴얼 / 10분 방문 진단):`;
const jejuApply = '방문 진단 · 1개월 무료 테스트 신청';
const pages = ['/', '/projects', '/healthcare', '/marketing', '/website', '/about', '/ax', '/ax/medical', '/ax/cases',
  '/ax/medical/jeju', '/contact', '/patients', '/insights'];

async function localPage(options) {
  const page = await browser.newPage(options);
  page.setDefaultTimeout(5000);
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
    const request = route.request();
    if (request.method() === 'GET' && new URL(request.url()).origin === origin) return route.continue();
    return route.abort();
  });
  return page;
}

try {
  const plain = await localPage({ javaScriptEnabled: false });
  await plain.goto(origin + '/patients');
  assert.equal(await plain.locator('main a[href="https://happylifecare.kr/"]').count(), 1);
  assert.match(await plain.locator('main').innerText(), /환자·보호자 안내/);
  await plain.close();
  console.log('PASS Patient guide without JavaScript');

  // Pausing motion used to freeze the PVM panel halfway through its fade.
  const pvm = await localPage({viewport:{width:600,height:1061}, reducedMotion:'no-preference'});
  await pvm.goto(origin + '/#pvm-practice');
  const motion = pvm.locator('.ls-motion-toggle');
  const tabs = pvm.locator('#pvm-practice [role=tab]');
  const panel = pvm.locator('#pvm-practice [role=tabpanel]');
  for (const paused of [false,true]) {
    if (paused) await motion.click();
    assert.equal(await motion.getAttribute('aria-pressed'), String(paused));
    for (const index of [1,2,0]) {
      const tab = tabs.nth(index);
      await tab.click();
      assert.equal(await tab.getAttribute('aria-selected'),'true');
      assert((await panel.innerText()).includes(['입원 준비 체크리스트','내일의 병동 일정표','퇴원 후 연락처'][index]));
      const readable = await panel.evaluate(el => {
        const elements = [el,...el.querySelectorAll('*')];
        return elements.every(node => getComputedStyle(node).opacity === '1') &&
          parseFloat(getComputedStyle(el.querySelector('li')).fontSize) >= 16;
      });
      assert(readable, 'PVM tab ' + index + ' with motion paused=' + paused);
    }
  }
  await pvm.close();
  console.log('PASS All PVM tabs with motion running and paused');

  for (const [width, height] of [[320,568],[390,844],[600,844],[768,1024],[1024,768],[1440,900]]) {
    const page = await localPage({viewport:{width,height}, hasTouch:width<1024, reducedMotion:'reduce'});
    const link = name => page.getByRole('link',{name,exact:true}).first();
    const go = async path => {
      const response = await page.goto(origin + path);
      assert.equal(response.status(),200,path);
      await page.locator('main h1').waitFor();
      await page.locator('.med-header').waitFor();
    };
    for (const path of pages) {
      await go(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (overflow > 1) errors.push([width,path,'overflow',overflow]);
      const small = await page.locator('a, button, input, textarea, select, summary').evaluateAll(items =>
        items.filter(e => {
          // A wrapped checkbox/radio is activated by the entire visible label.
          const target = e.matches('input:is([type=radio],[type=checkbox])') ? e.closest('label') || e : e;
          const {width,height} = target.getBoundingClientRect();
          return width && height && !e.closest('[hidden]') && !e.matches('.med-skip') &&
            getComputedStyle(e).visibility !== 'hidden' && (width < 44 || height < 44);
        }).map(e=>[e.tagName, e.className, e.textContent.trim().slice(0,12)]));
      if (small.length) errors.push([width,path,'small targets',small.slice(0,6)]);
      if (width < 768) {
        const controls = page.locator('.med-mobile-tabbar').locator('a,button');
        assert.equal(await controls.count(),5);
        assert(await controls.evaluateAll(nodes=>nodes.every(e => e.scrollWidth <= e.clientWidth + 1 &&
          e.offsetHeight >= 56 && parseFloat(getComputedStyle(e).fontSize) >= 12)), width+'px '+path+' bottom menu');
        if (path === '/projects') {
          const current = page.locator('.med-mobile-tabbar [aria-current=page]');
          assert.equal(await current.innerText(),'프로젝트');
          assert(await current.evaluate(e=>getComputedStyle(e).backgroundImage.includes('gradient') || getComputedStyle(e).backgroundColor==='rgb(255, 255, 255)'));
          assert(await page.locator('.med-mobile-tabbar').evaluate(e=>getComputedStyle(e).backdropFilter.includes('blur')));
        }
      }
      if (path === '/') {
        const hero = page.locator('.ls-cover');
        assert.equal(await hero.locator('.consultant-experience > div').count(),2);
        assert.equal(await hero.locator('.home-offers a').count(),3);
        assert(await hero.evaluate(root => {
          const row = sel => Array.from(root.querySelectorAll(sel), el=>el.getBoundingClientRect());
          const offers = row('.home-offers a');
          const buttons = row('.med-actions > a');
          const [layout] = row('.cover-layout');
          const [career] = row('.med-text-link');
          return offers.every(r=>Math.abs(r.width-offers[0].width)<1) &&
            Math.abs(offers[0].left-layout.left)<1 && Math.abs(offers[2].right-layout.right)<1 &&
            buttons.length===2 && buttons[0].top===buttons[1].top &&
            (innerWidth>=768 || Math.abs(buttons[0].width-buttons[1].width)<1) &&
            career.left>=layout.left-1 && career.right<=layout.right+1;
        }),width+'px cover, services and experience alignment');
        assert(await hero.locator('.home-offers a').evaluateAll(cards=>cards.every(card=>
          card.scrollWidth<=card.clientWidth+1 && Math.abs(card.offsetHeight-cards[0].offsetHeight)<1 &&
          card.offsetTop===cards[0].offsetTop)),width+'px service row');
        for (const [direction,destination] of [['다음','/contact?topic=marketing'],['다음','/ax/medical#inquiry-demo'],['이전','/contact?topic=marketing'],['이전','/contact?topic=diagnosis']]) {
          await hero.getByRole('button',{name:direction+' 서비스 소개'}).click();
          assert.equal(await hero.locator('.med-actions a').first().getAttribute('href'),destination);
          assert(await hero.locator('.med-actions a').evaluateAll(links=>links.every(a=>a.scrollWidth<=a.clientWidth+1)));
          assert(await hero.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
        }
        for (const name of ['병원 운영 진단 문의','수행 사례 보기']) {
          const box = await link(name).boundingBox();
          assert(box.y>=0 && box.y+box.height<=height, width+' '+name);
        }
      }
      {
        const phone = page.locator('.med-header-inner .direct-call:visible, .fixed-inquiry .direct-call:visible');
        assert.equal(await phone.count(),1,'one persistent phone '+path);
        assert.equal(await phone.getAttribute('href'),'tel:+821092970940');
        assert.match(await phone.innerText(),/문의[\s\S]*010-9297-0940/);
        const box = await phone.boundingBox();
        assert(box.y>=0 && box.y+box.height<=height && box.x+box.width<=width,'phone clear '+width);
        if (width===390) assert(await page.locator('.fixed-inquiry a[href="sms:+821092970940"]').isVisible());
        if (width>=1024) assert(await page.locator('.fixed-inquiry .direct-copy').isVisible());
        if (width<768) {
          const menu = await page.locator('.med-mobile-tabbar').boundingBox();
          assert(box.y+box.height<=menu.y,'phone clear of navigation');
        }
        if (path==='/') {
          await page.evaluate(()=>window.scrollTo({top:document.body.scrollHeight,behavior:'instant'}));
          const end = await phone.boundingBox();
          assert(Math.abs(end.y-box.y)<1, 'phone remains fixed while scrolling');
          assert(await phone.evaluate(el=>{
            const r=el.getBoundingClientRect();
            return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
          }), 'phone clickable at end of page');
          await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
        }
      }
      if (width < 768 && path === '/contact') {
        const toggle = await page.locator('.ls-motion-toggle').boundingBox();
        const guide = await page.locator('.med-header-inner .direct-contact:visible, .med-header-inner .patient-home-link:visible').boundingBox();
        assert(toggle.y+toggle.height <= 72 && guide.x+guide.width <= toggle.x, 'separate mobile controls');
      }
      if (path === '/about') {
        assert.equal(await page.locator('.hospital-career-records > ol > li').count(),9);
        assert.equal(await page.locator('.hospital-career-photo img').count(),3);
      }
      if (path === '/ax/medical/jeju') {
        assert.equal(await page.locator('.ed-history-layout .med-question-list a').count(),5);
        assert.equal(await page.locator('.ed-history-layout figcaption span').innerText(),'뷰티풀한방병원');
      }
      if (path === '/projects') {
        const titles = await page.locator('article.med-project h2').allInnerTexts();
        assert.equal(titles.length,9);
        assert.equal(await page.locator('.med-project-image img').count(),3);
        assert.deepEqual(titles.slice(0,3),['서울힐링요양병원','러스크서울병원','뷰티풀한방병원']);
      }
      if (path === '/insights') {
        for (const name of ['암 리포트', '환자 목소리 연구', '병원·헬스케어 AX']) {
          const filter = page.getByRole('button', {name, exact:true});
          await filter.click();
          await page.locator('.med-filters button[aria-pressed=true]').filter({hasText:name}).waitFor();
          const categories = await page.locator('.med-report-card .med-pill').allInnerTexts();
          assert(categories.length > 0 && categories.every(text=>text===name));
        }
      }
      if (path === '/ax/cases') assert.equal(await page.locator('.med-ax-case').count(),4);
      if (path === '/ax/medical') assert.equal(await page.locator('.inquiry-scenes li').count(),3);
    }
    const sheet = page.locator('dialog.ls-sheet[open]');
    const active = sheet.locator('.ls-sheet-page:not([hidden])');
    const closeSheet = async () => {
      await sheet.getByRole('button',{name:'상세 화면 닫기'}).click();
      await sheet.waitFor({state:'detached'});
    };
    if (width === 390 || width === 1440) {
      await go('/insights');
      const filter = page.getByRole('button',{name:'병원·헬스케어 AX',exact:true});
      await filter.click();
      const card=page.locator('.med-report-card[href$=".html"]').first();
      await card.scrollIntoViewIfNeeded();
      const at=await page.evaluate(()=>scrollY);
      await card.click();
      await active.frameLocator('iframe').locator('h1').waitFor();
      assert.equal(page.url(),origin+'/insights');
      await page.goBack();
      await sheet.waitFor({state:'detached'});
      assert.equal(await filter.getAttribute('aria-pressed'),'true');
      assert(Math.abs((await page.evaluate(()=>scrollY))-at)<3,'archive scroll retained');
      for (const [i,target] of ['/about#campaign-career','/report/cancer-journey-execution-manual','/ax/medical#happy-care'].entries()) {
        await go('/');
        await page.locator('.ls-cover .med-text-link').click();
        const block = page.locator('.home-strengths .strength').nth(i);
        await block.scrollIntoViewIfNeeded();
        await block.locator('img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
        await block.click();
        await active.locator(target.includes('#') ? '#'+target.split('#')[1] : 'h1').first().waitFor();
        assert.equal(page.url(),origin+'/#hospital-marketing');
        await closeSheet();
      }
    }
    await go('/');
    const summaries = page.locator('.guide-grid summary');
    assert.equal(await summaries.count(),6);
    for (const i of [1,2,3,4,5,0]) {
      await summaries.nth(i).click();
      await page.locator('.guide-grid details').nth(i).locator('a:visible').waitFor();
      assert.equal(await page.locator('.guide-grid details[open]').count(),1);
    }
    await go('/');
    const jejuEntry = link('제주 병의원 홍보대행 · 첫 달 0원 →');
    const entryRect = await jejuEntry.boundingBox();
    assert(entryRect.y >= 0 && entryRect.y+entryRect.height <= height,'Jeju above fold '+width);
    assert(await jejuEntry.evaluate(el=>{
      const r=el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(r.x+r.width/2,r.bottom-4));
    }), 'Jeju link clear of fixed controls '+width);
    await jejuEntry.click();
    await active.locator('.jeju-service').waitFor();
    assert.equal(page.url(),origin+'/');
    assert.equal(await active.locator('.local-examples dt').count(),4);
    assert.deepEqual(await active.locator('.med-price strong').evaluateAll(items=>items.map(el=>el.firstChild.textContent)),['50','80','150']);
    const packageLinks=active.locator('.med-price a');
    assert.equal(await packageLinks.count(),3);
    for (const a of await packageLinks.all()) {
      assert.equal(await a.getAttribute('href'),'/contact?topic=jeju');
      assert.equal((await a.innerText()).trim(),jejuApply);
    }
    assert(await active.locator('.ls-sheet-body').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Jeju overflow '+width);
    await packageLinks.first().click();
    const jejuDraft=active.getByLabel('문의 내용',{exact:true});
    assert.equal(await jejuDraft.inputValue(),jejuMessage);
    await jejuDraft.fill(jejuMessage+' 홈페이지 제작');
    await sheet.getByRole('button',{name:'이전 내용 보기'}).click();
    await active.getByRole('link',{name:jejuApply,exact:true}).last().click();
    assert.equal(await jejuDraft.inputValue(),jejuMessage+' 홈페이지 제작');
    await closeSheet();
    await go('/');
    await page.locator('.home-offers a[href="/ax/medical#inquiry-demo"]').click();
    await active.locator('#inquiry-demo').waitFor();
    const demoTitle = await active.locator('#demo-heading').boundingBox();
    const demoBody = await active.locator('.ls-sheet-body').boundingBox();
    assert(demoTitle.y>=demoBody.y && demoTitle.y-demoBody.y<160 &&
      demoTitle.y+demoTitle.height<=demoBody.y+demoBody.height,'AX demo visible '+width);
    await active.locator('.ls-sheet-cta a:last-child').click();
    assert.equal(await active.locator('select').inputValue(),'happycare');
    await closeSheet();
    for (const service of ['marketing','website']) {
      await go('/');
      if (width === 390) {
        const entry = page.locator('.home-offers a[href="/'+service+'"]');
        const tile = await entry.boundingBox();
        assert(tile.y+tile.height <= (await page.locator('.med-mobile-tabbar').boundingBox()).y);
        await entry.click();
        await active.locator('.offer-case').waitFor();
        const bounds = await active.locator('.ls-sheet-body').boundingBox();
        for (const part of ['.offer-cost','.offer-case','.offer-estimate']) {
          const box = await active.locator(part).boundingBox();
          assert(box.y>=bounds.y && box.y+box.height<=bounds.y+bounds.height, service+' visible '+part);
        }
        await active.locator('.offer-estimate').click();
        assert.equal(await active.locator('select').inputValue(),service);
        assert.match(await active.getByLabel('문의 내용',{exact:true}).inputValue(),/견적/);
        await active.getByLabel('기관명',{exact:true}).fill('예시 의원');
        await active.getByLabel('문의 내용',{exact:true}).fill('직접 작성한 문의');
        await sheet.getByRole('button',{name:'이전 내용 보기'}).click();
        await active.locator('.offer-case').click();
        await active.locator('.med-project-grid').waitFor();
        await active.locator('.ls-sheet-cta a:last-child').click();
        assert.equal(await active.locator('select').inputValue(),service);
        assert.equal(await active.getByLabel('기관명',{exact:true}).inputValue(),'예시 의원');
        assert.equal(await active.getByLabel('문의 내용',{exact:true}).inputValue(),'직접 작성한 문의');
        await active.getByRole('button',{name:'전체 초안 지우기'}).click();
        await closeSheet();
        await entry.click();
        await active.locator('.ls-sheet-cta a:last-child').click();
        assert.equal(await active.getByLabel('기관명',{exact:true}).inputValue(),'');
        assert.equal(await active.getByLabel('문의 내용',{exact:true}).inputValue(),'');
        await sheet.getByRole('button',{name:'이전 내용 보기'}).click();
        await active.locator('.story-inquiry').click();
        assert.match(await active.getByLabel('문의 내용',{exact:true}).inputValue(),/이야기/);
        await closeSheet();
      }
      if (width >= 768 && width < 1024) await page.getByRole('button',{name:'메뉴 열기',exact:true}).click();
      const nav = width < 768 ? '.med-mobile-tabbar' : width < 1024 ? '.med-mobile-menu' : '.med-desktop-nav';
      await page.locator(nav+' a[href="/'+service+'"]').click();
      await active.locator('.offer-'+service).waitFor();
      assert.equal(page.url(),origin+'/');
      await active.locator('.offer-jump').click();
      assert(await active.locator('.ls-sheet-body').evaluate(el=>el.scrollTop>0));
      for (const [label,text] of [['외래 재활','재활의학과'],['보호자 방문','주차'],['입원 상담','입원 첫날']]) {
        await page.getByRole('button',{name:label,exact:true}).click();
        assert((await page.locator('.offer-sample').innerText()).includes(text));
      }
      await page.locator('.med-faq summary').first().click();
      assert(await page.locator('.med-faq details').first().evaluate(el=>el.open));
      const scroll = await active.locator('.ls-sheet-body').evaluate(el=>el.scrollTop);
      await active.locator('.ls-sheet-cta a:last-child').click();
      await active.locator('.sheet-contact-intro').waitFor();
      assert.equal(await active.locator('select').inputValue(),service);
      await sheet.getByRole('button',{name:'이전 내용 보기'}).click();
      await active.locator('.offer').waitFor();
      assert.equal(await active.locator('.ls-sheet-body').evaluate(el=>el.scrollTop),scroll);
      await page.keyboard.press('Escape');
      await sheet.waitFor({state:'detached'});
      if(width<768) {
        await page.getByRole('button',{name:'전체 메뉴 열기'}).click();
        assert.equal(await page.locator('.med-mobile-menu nav a').count(),7);
        await page.keyboard.press('Escape');
        await page.locator('.med-mobile-menu').waitFor({state:'hidden'});
      }
    }
    for (const [path,cta,key,label] of [
      ['/marketing','홍보대행 문의','marketing','병의원 홍보대행'],
      ['/website','홈페이지 제작 문의','website','AI 최적화 홈페이지 제작'],
      ['/','병원 운영 진단 문의','diagnosis','병원 운영 진단'],
      ['/ax/medical','해피케어 시연 문의','happycare','해피케어 시연'],
      ['/ax/medical/jeju','10분 '+jejuApply,'jeju','제주 의원 문의']
    ]) {
      await go(path);
      if (path === '/') {
        await link('수행 사례 보기').click();
        await page.locator('.med-project-grid').waitFor();
      }
      const inquiry = path === '/' ? active.getByRole('link',{name:cta,exact:true}).first() : link(cta);
      await inquiry.click();
      await active.locator('.sheet-contact-intro').waitFor();
      assert.equal(page.url(),origin+path);
      assert.equal(await active.locator('select').inputValue(),key);
      assert.equal(await active.locator('legend').innerText(),label);
      if (key==='jeju') {
        assert.equal(await active.locator('textarea').first().inputValue(),jejuMessage);
        const message = new URL(await active.getByRole('link',{name:'메일 앱으로 보내기'}).getAttribute('href'));
        assert.equal(message.searchParams.get('body'),jejuMessage);
      } else await active.locator('.sheet-suggestions button').first().click();
      assert((await active.locator('textarea').first().inputValue()).length>8);
      const messageLabel = ['website','marketing','jeju'].includes(key) ? '문의 내용' : '현재 과제';
      for (const field of key==='jeju' ? ['담당자/연락처',messageLabel] : ['기관명','담당자/연락처',messageLabel]) {
        await active.getByLabel(field,{exact:true}).fill('예시 & '+field);
      }
      const draft = new URL(await active.getByRole('link',{name:'메일 앱으로 보내기'}).getAttribute('href'));
      assert.equal(draft.protocol, 'mailto:');
      assert(draft.searchParams.get('subject').includes(label));
      assert(draft.searchParams.get('body').includes('예시 & '+messageLabel));
      assert.equal(await active.locator('a[href="tel:+821092970940"]').count(),1);
      assert.equal(await active.locator('a[href="sms:+821092970940"]').count(),1);
      assert(await active.locator(width<1024?'.direct-sms':'.direct-copy').isVisible());
      assert(await active.locator('.ls-sheet-body').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'no sheet overflow');
      const actions = await active.locator('.inquiry-actions').boundingBox();
      assert(Math.abs(actions.y+actions.height-height)<=1 && actions.y>=0,'actions in viewport '+width);
      await closeSheet();
      await go('/contact?topic='+key);
      assert.equal(await page.locator('.topic-picker [aria-pressed=true]').innerText(),label);
      if(key==='jeju') assert.equal(await page.getByLabel('문의 내용',{exact:true}).inputValue(),jejuMessage);
    }
    await page.close();
    console.log('Checked '+width+'px: 13 routes and five inquiry paths');
  }
  if (errors.length) console.error(JSON.stringify(errors));
  assert.equal(errors.length, 0);
  console.log('PASS viewport, controls, projects, demos, contact selection and draft');
} finally {
  await browser.close();
}
