import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const origin = 'https://www.lsconsulting.co.kr';
const pages = ['/', '/healthcare', '/marketing', '/website', '/projects', '/about', '/insights', '/ax', '/ax/medical', '/ax/cases', '/clinic', '/patients', '/contact'];
const shareImage='/images/share/1215_01_lsax-consulting.jpg';
function verifyPreview(html, route) {
  const head=html.split('</head>')[0];
  for (const tag of ['og:image', 'twitter:image']) {
    const tags=head.match(new RegExp('<meta[^>]+(?:name|property)="'+tag+'"[^>]*>','g')) || [];
    assert.equal(tags.length,1,route+' unique '+tag);
    assert(tags[0].includes('content="'+origin+shareImage+'"'),route+' '+tag);
  }
  for (const [name,value] of [['width','1200'],['height','675'],['type','image/jpeg']]) {
    assert(head.includes('property="og:image:'+name+'" content="'+value+'"'),route+' image '+name);
  }
}
for (const route of pages) {
  const file = route === '/' ? 'dist/index.html' : `dist${route}/index.html`;
  const html = readFileSync(file, 'utf8');
  verifyPreview(html,route);
  const head = html.slice(0, html.indexOf('</head>'));
  assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, `${route} has one prerendered H1`);
  assert.equal((head.match(/<title(?:\s|>)/g) || []).length, 1, `${route} title is unique`);
  assert.equal((head.match(/<meta[^>]*name="description"[^>]*content="[^"]+"/g) || []).length, 1, route + ' description');
  if (route === '/') {
    assert(html.includes('300건 이상') && html.includes('대기업·정부기관 홍보 기획'), 'home consulting experience');
    assert(html.includes('검색되는 병원에서') && html.includes('선택되는 병원으로'), 'home headline');
    for (const href of ['/contact?topic=free-diagnosis','/contact?topic=diagnosis','/marketing','/website','/healthcare','/ax/medical','/projects#seoul-healing']) {
      assert(html.includes('href="'+href+'"'), 'home action '+href);
    }
  }
  if (['/marketing', '/website'].includes(route)) {
    assert(html.includes('기업·기관 홍보컨설팅') && html.includes('300<span>건</span>'), route + ' consulting work');
  }
  if (route === '/patients') {
    const main = html.split('<main')[1].split('</main>')[0];
    assert(main.includes('환자·보호자 안내') && main.includes('href="https://happylifecare.kr/"'), 'patient information and link without JS');
  }
  assert.equal((html.match(/rel="canonical"/g) || []).length, 1, `${route} canonical is unique`);
  assert(html.includes(`href="${origin}${route}"`), `${route} canonical path`);
  assert(!/165개|15,000건|국내 유일|업계 최초|신규 환자 \+30%|\/Users\//.test(html), `${route} old claims or internal paths`);
  for (const script of html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) JSON.parse(script[1]);
}
const fallback = readFileSync('dist/app.html', 'utf8');
assert(fallback.includes('<div id="root"></div>'));
assert(!fallback.includes('<h1'));
assert(!existsSync('dist/admin'), 'Admin is never prerendered');
assert(fallback.includes('noindex, follow'));
const publications=JSON.parse(readFileSync('dist/publication-index.json','utf8'));
for(const report of publications){
 const pathname=new URL(report.url).pathname;
 const html=readFileSync(pathname.endsWith('.html')?'dist'+pathname:'dist'+pathname+'/index.html','utf8');
 verifyPreview(html,pathname);
 assert(html.includes('<h1'),pathname+' public report has initial HTML');
 assert(html.includes(report.url),pathname+' canonical');
}
const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
for (const route of pages) assert(sitemap.includes(`<loc>${origin}${route}</loc>`));
assert(!/<loc>[^<]*(\/admin|\/services|\/business)<\/loc>/.test(sitemap));
for(const report of publications)assert(sitemap.includes('<loc>'+report.url+'</loc>'));
assert(!/비밀번호 필요|소개 사진|기존 AI 상담 열기/.test(pages.map(route=>readFileSync(route==='/'?'dist/index.html':`dist${route}/index.html`,'utf8')).join('')));
assert(readFileSync('dist/index.html','utf8').includes('naver-site-verification'));
assert(readFileSync('dist/index.html','utf8').includes('google-site-verification'));
assert(existsSync('dist'+shareImage));
console.log(`PASS ${pages.length} prerendered pages: unique metadata, canonical, H1, valid JSON-LD, no old claims or internal paths.`);
console.log('PASS Public report HTML, noindexed utility fallback, verified search ownership tags, sitemap and OG asset.');
if (process.env.PREVIEW_URL) {
  const base = process.env.PREVIEW_URL;
  for (const [from, to] of [['/consultation', '/contact'], ['/services', '/ax'], ['/business', '/ax/cases']]) {
    const response = await fetch(base + from + '?source=check', {
      redirect: 'manual'
    });
    assert.equal(response.status, 308);
    assert.equal(response.headers.get('location'), to + '?source=check');
  }
  for (const route of pages) {
    const r = await fetch(base + route);
    assert.equal(r.status, 200);
    const s = await r.text();
    assert(s.includes(`href="${origin}${route}"`));
  }
  const report = await fetch(base + '/disease/breast-cancer-report');
  assert.equal(report.status, 200);
  assert((await report.text()).includes('<h1'));
  const photo = await fetch(base + shareImage);
  assert.equal(photo.status,200);
  assert.equal(photo.headers.get('content-type'), 'image/jpeg');
  console.log('PASS Local built-site HTTP: initial page metadata, permanent redirects with query retention, public report body and static assets.');
}
