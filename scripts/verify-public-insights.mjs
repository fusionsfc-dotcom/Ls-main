import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
const require=createRequire(import.meta.url),{chromium}=require('/Users/jian-s/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
// The publisher emits JSON-LD as objects, arrays or @graph containers.
function schemaNodes(value) {
  if (Array.isArray(value)) return value.flatMap(schemaNodes);
  if (!value || typeof value !== 'object') return [];
  return [value, ...schemaNodes(value['@graph'])];
}
const base=process.env.PREVIEW_URL||'http://127.0.0.1:5188',out=process.env.QA_OUTPUT||'/tmp/ls-public-insights';mkdirSync(out,{recursive:true});
const reports=JSON.parse(readFileSync('dist/publication-index.json','utf8'));
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const nojs=await browser.newContext({javaScriptEnabled:false}),staticPage=await nojs.newPage();
const active=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),page=await active.newPage();const checks=[],errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',async d=>{errors.push('Unexpected prompt: '+d.message());await d.dismiss();});
try{
 for(const report of reports){const path=new URL(report.url).pathname;const response=await staticPage.goto(base+path);assert.equal(response.status(),200,path);assert.equal(await staticPage.locator('h1').count(),1,path+' H1');assert((await staticPage.locator('body').innerText()).length>1200,path+' static body');assert.equal(await staticPage.locator('link[rel=canonical]').count(),1,path+' canonical count');assert.equal(await staticPage.locator('link[rel=canonical]').getAttribute('href'),report.url,path);assert(!/noindex/.test(await staticPage.locator('meta[name=robots]').getAttribute('content')),path);const data=await staticPage.locator('script[type="application/ld+json"]').allTextContents();assert(data.flatMap(t=>schemaNodes(JSON.parse(t))).some(s=>s['@type']==='BlogPosting'&&s.isAccessibleForFree===true),path+' article schema');assert(!(await staticPage.locator('body').innerText()).includes('비밀번호를 입력'));
  await page.goto(base+path);await page.locator('h1').first().waitFor();await page.waitForFunction(()=>document.querySelector('meta[property="og:type"]')?.content==='article');assert.equal(await page.locator('input[type=password]').count(),0,path);assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),report.url,path+' client canonical');assert((await page.locator('body').innerText()).length>1200,path+' interactive body');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),path+' mobile overflow');checks.push(path+' public HTML + interactive report');
 }
 await page.goto(base+'/insights');await page.locator('.med-all-reports summary').click();assert.equal(await page.locator('.med-all-reports a').count(),reports.filter(r=>!['기업 AX','건축 리포트'].includes(r.category)).length);const priorProtected=page.locator('.med-all-reports a[href="/disease/breast-cancer-report"]');await priorProtected.click();await page.waitForURL(base+'/disease/breast-cancer-report');await page.locator('h1').waitFor();assert.equal(await page.locator('input[type=password]').count(),0);await page.goBack();await page.getByRole('button',{name:'다음 페이지',exact:true}).click();assert.equal(await page.getByRole('button',{name:'2페이지',exact:true}).getAttribute('aria-current'),'page');
 for(const width of[1440,390,320]){await page.setViewportSize({width,height:900});await page.goto(base+'/insights');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert(!(await page.locator('main').innerText()).includes('비밀번호'));await page.screenshot({path:out+'/insights-'+width+'.png'});}
 const sitemap=await (await page.request.get(base+'/sitemap.xml')).text();for(const report of reports)assert(sitemap.includes(report.url));const feed=await page.request.get(base+'/rss.xml');assert.equal(feed.status(),200);assert((await feed.text()).includes('content:encoded'));
 await staticPage.goto(base+'/insights');const all=await staticPage.locator('.med-all-reports a').evaluateAll(es=>es.map(e=>e.getAttribute('href')));assert(all.includes('/disease/breast-cancer-report'),'archive links available without JS');
 assert.deepEqual(errors,[]);writeFileSync(out+'/verification.json',JSON.stringify({base,reportCount:reports.length,checks,errors},null,2));console.log(`PASS ${reports.length} reports: static full text, public links, metadata/Article schema, no password, mobile layout. Archive, pagination, sitemap and RSS passed.`);
}finally{await browser.close();}
