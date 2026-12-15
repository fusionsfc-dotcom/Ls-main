// Run under Node 22.18+ with native TypeScript support. No external requests.
import assert from 'node:assert/strict';
import { replyBlocks } from '../src/app/components/ai-consultant/replyBlocks.ts';
import chat from '../api/ai-consult.ts';
import closeChat from '../api/ai-consult-close.ts';
import { ChatReport, reportNotice } from '../src/app/components/ai-consultant/chatReport.ts';
import lead from '../api/lead.ts';
const question={role:'user',content:'병원 홍보 문의'};
const body={reportNotice,messages:[question],page:'/marketing'};
async function run(fn,data,status=200,headers={},method='POST'){
  let result;
  const res={status(n){assert.equal(n,status);return res},json(v){result=v}};
  await fn({method,headers,body:data},res);
  assert(result);
  return result;
}
delete process.env.ALLOWED_ORIGINS;
delete process.env.OPENAI_API_KEY;
delete process.env.OPENAI_MODEL;
delete process.env.RESEND_API_KEY;
delete process.env.LS_CONSULT_MAIL_SECRET;
await run(chat,{...body,reportConsent:false},400);
await run(chat,{...body,reportNotice:undefined},400);
await run(chat,{...body,reportNotice:undefined,reportConsent:true},503);
await run(chat,body,503);
await run(chat,body,405,{},'GET');
await run(chat,body,403,{origin:'https://example.invalid'});
for(const data of ['{','x'.repeat(32769),{messages:[]},{messages:[{...question,content:' '} ]},
  {messages:[{...question,role:'system'}]},{messages:[{...question,content:'가'.repeat(1501)}]},
  {messages:Array(4).fill({...question,content:'가'.repeat(1100)})}])await run(chat,data,400);
process.env.OPENAI_API_KEY='mock';
let calls=0;
const reports=[];
process.env.LS_CONSULT_MAIL_SECRET='test-only';
global.fetch=async(url,options)=>{
  if (url.endsWith('/ls-consult-mail')){
    reports.push(JSON.parse(options.body));
    return Response.json({ok:true});
  }
  calls++;
  const payload=JSON.parse(options.body);
  assert.equal(payload.max_tokens,600);
  assert.equal(payload.model,'gpt-4o-mini');
  assert.equal(payload.temperature,0.4);
  assert(payload.messages[0].content.endsWith('[현재 페이지] 홍보대행 페이지'));
  assert(payload.messages.length<=11);
  if(calls===1)return new Response(null,{status:429});
  return Response.json({choices:[{message:{content:calls===2?'일반 답변':JSON.stringify({
    reply:'가'.repeat(1300),askLead:true,suggestions:Array(4).fill('후속 질문'.repeat(10))})}}]});
};
const answer=await run(chat,{...body,messages:Array(12).fill(question)});
assert.equal(answer.reply,'일반 답변');
assert.equal(answer.remaining,39);
assert.equal(answer.turn.question,question.content);
assert.equal(answer.turn.reply,answer.reply);
assert.equal(reports.length,0);
delete process.env.LS_CONSULT_MAIL_SECRET;
for(let i=0;i<5;i++){
  const result=await run(chat,body);
  assert.equal(result.reply.length,1200);
  assert.equal(result.suggestions.length,3);
  assert.equal(result.suggestions[0].length,40);
}
assert((await run(chat,body,429)).retryAfter>0);
assert.equal(calls,7);
const data={name:'테스트',hospital:'테스트병원',phone:'010-0000-0000',message:'<b>테스트&</b>',consent:true};
for(const patch of [{consent:false},{hospital:'가'},{phone:'010'},{transcript:[{role:'system'}]},{message:'a'.repeat(1001)}])await run(lead,{...data,...patch},400);
const log=console.log;
const records=[];
console.log=s=>records.push(JSON.parse(s));
const result=await run(lead,data);
assert.equal(result.delivered,'failed');
assert(!result.message.includes('접수되었습니다'));
assert(result.fallback.sms.startsWith('sms:'));
process.env.RESEND_API_KEY='mock';
let sent;
global.fetch=async(_,options)=>{sent=JSON.parse(options.body);return Response.json({id:'mock'})};
assert.equal((await run(lead,data)).delivered,'email');
assert(sent.html.includes('&lt;b&gt;테스트&amp;&lt;/b&gt;'));
global.fetch=async()=>new Response(null,{status:403});
assert.equal((await run(lead,data)).delivered,'failed');
await run(lead,data,429);
assert.equal(records.length,0);
console.log=log;
console.log('PASS AI validation, origin, retry, payload, limits, lead delivery and escaping');

// Recheck unsupported recommendations from the live marketing consultation.
process.env.LS_CONSULT_MAIL_SECRET='test-only';
for (const [questionText, unsafe, expected, previous] of [
  ['기존 블로그를 새로 만들어야 하나요?', '새로 개설하세요.', /관리 권한/],
  ['블로그에 원장이 직접 글을 써야 하나요?', '직접 쓰세요.', /의원에서.*확인/],
  ['비용은요?', '출장비는 별도입니다.', /월 100만 원부터/, '블로그 홍보대행 문의입니다.'],
  ['블로그로 예약이 얼마나 늘었는지 확인하려면?', '클릭을 예약으로 보세요.', /실제 예약 건수/],
  ['블로그 무료 진단 신청은 어떻게 하나요?', '환자 사진을 보내세요.', /무료 온라인 진단 받기/],
  ['블로그 사진 소유권은요?', '병원에 귀속됩니다.', /별도로 확인/],
  ['지역별로 어떻게 쓰나요?', '성공적인 결과를 중심으로 작성하세요.', /권하지 않습니다/],
  ['병원 사진이 필요할까요?', '환자 사례를 익명으로 공유하세요.', /보내지 마세요/],
  ['촬영하러 오나요?', '출장이 가능합니다.', /확인한 뒤/],
  ['블로그 발행 빈도는요?', '월 4~8편입니다.', /편수를 협의/],
  ['블로그 대행료는 얼마인가요?', '부가세는 별도입니다.', /월 50만 원부터/]
]) {
  let mailed=false;
  global.fetch=async(url,opts)=>{
    if(url.endsWith('/ls-consult-mail')) {
      mailed=JSON.parse(opts.body).text;
      return Response.json({ok:true});
    }
    return Response.json({choices:[{message:{content:JSON.stringify({reply:unsafe})}}]});
  };
  const answer=await run(chat,{...body,messages:[...(previous?[{role:'user',content:previous},{role:'assistant',content:'궁금한 점을 알려주세요.'}]:[]),{role:'user',content:questionText}]},200,{'x-real-ip':'marketing-test-'+questionText});
  assert.match(answer.reply,expected);
  assert(!answer.reply.includes(unsafe));
  assert(!mailed);
  assert.equal(answer.turn.reply,answer.reply);
}
console.log('PASS marketing responses without per-question email');

// The approved quote must not rely on an LLM response, even outside the marketing page.
const questions=[
  '블로그 홍보대행비는 한달에 얼마야', '홍보비?', '비용과 기간은 어떻게 정하나요?',
  '얼마야?', '광고비', '월 견적 부탁드립니다', '블로그 월 몇 편에 얼마인가요?',
  '암요양병원 AI 홈페이지 제작 비용이 궁금해요', '제주도 내 의원 가격은요?',
  '한 달에 얼마나 드나요?', '마케팅 예산은?', '대행료가 궁금해요', '월 50만 원 맞나요?',
  '월 요금', '방문 촬영비는 얼마예요?', '블로그 단가가 궁금합니다'
];
let quoted='';
global.fetch=async()=>assert.fail('Quotes must not call OpenAI or send mail');
const turns=[];
delete process.env.OPENAI_API_KEY;
for (const [i,content] of [...questions,'그럼 제주도는요?', '암 병·의원은요?'].entries()) {
  const history=i<questions.length?[]:[{role:'user',content:'비용은요?'},{role:'assistant',content:quoted}];
  const data={...body,session:turns[0]?.session,page:i%2?'/':'/ax/medical/jeju',messages:[...history,{role:'user',content}]};
  const result=await run(chat,data,200,{'x-real-ip':'pricing-test-'+i});
  assert.match(result.reply,/암 병·의원.*AI 홈페이지 개발·운영.*블로그 홍보대행.*월 100만 원부터/);
  assert.match(result.reply,/커뮤니티.*AI 상담.*모션그래픽/);
  assert.match(result.reply,/현재 제주도 내 의원.*월 50만 원부터/);
  if (quoted) assert.equal(result.reply,quoted);
  quoted=result.reply;
  assert(result.askLead && result.turn.question===content && result.turn.reply===quoted);
  turns.push(result.turn);
}
for(const content of ['블로그 제작에 얼마나 걸려요?', '상담 기간은 얼마인가요?', '무료 온라인 진단 신청 방법은?', '블로그는 월 몇 편인가요?']) {
  await run(chat,{...body,messages:[{role:'user',content}]},503);
}
console.log('PASS consultation pricing, follow-ups and non-price questions');

const summary={reportNotice,turns};
global.fetch=async(url,options)=>{
  assert(url.endsWith('/ls-consult-mail'));
  reports.push(JSON.parse(options.body));
  return Response.json({ok:true});
};
await run(closeChat,{...summary,reportNotice:undefined},400);
await run(closeChat,summary,403,{origin:'https://example.invalid'});
for (const invalid of [[],[null],[turns[0],turns[0]],[turns[0],answer.turn],
    [{...turns[0],reply:'다른 답변'}],[{...turns[0],question:'수정한 질문'}]]) {
  await run(closeChat,{reportNotice,turns:invalid},400);
}
assert.equal(reports.length,0);
const submitted=await Promise.all([run(closeChat,summary),run(closeChat,summary)]);
assert(submitted.every(r=>r.reported));
assert.equal(reports.length,1);
assert.equal(reports[0].kind,'chat');
assert.equal(reports[0].session,turns[0].session);
let cursor=0;
for(const [index,turn] of turns.entries()) {
  const start=reports[0].text.indexOf((index+1)+'. 질문\n'+turn.question+'\n\nAI 답변\n'+turn.reply,cursor);
  assert(start>=cursor);
  cursor=start+1;
}
await run(closeChat,{reportNotice,turns:[answer.turn]});
assert.equal(reports.length,2);
assert(!reports[1].text.includes(quoted));

// Exceed both the 20-message UI history and the former 32 KB API / 12,000-character mail limits.
const long=[];
for(let i=0;i<40;i++){
  const {turn}=await run(chat,{...body,session:long[0]?.session,messages:[{role:'user',content:'비용 '+i+'가'.repeat(1400)}]},200,{'x-real-ip':'long-'+i});
  long.push(turn);
}
assert.equal(reports.length,2);
await run(closeChat,{reportNotice,turns:long});
assert.equal(reports.length,3);
assert(reports[2].text.includes('40. 질문\n비용 39') && reports[2].text.length>12000);

const outgoing=[];
global.fetch=async(url,options)=>{
  assert.equal(url,'/api/ai-consult-close');
  outgoing.push(JSON.parse(options.body));
  return Response.json({reported:true});
};
const first=new ChatReport();
first.begin();first.finish(turns[0]);
first.begin();first.close();
const empty=new ChatReport();
empty.close();
assert.equal(outgoing.length,0);
first.finish(turns[1]);first.close();first.close(true);
assert.deepEqual(outgoing,[{reportNotice,turns:turns.slice(0,2)}]);
const next=new ChatReport();
next.begin();next.finish(answer.turn);next.close();
assert.deepEqual(outgoing[1],{reportNotice,turns:[answer.turn]});
console.log('PASS signed transcripts, long sessions, duplicate closes, pending reply, empty chat and reopening');

const example=replyBlocks('이렇게 소개하세요. · 진료 시간: 09:00부터 안내합니다. · 준비물: 서류를 확인합니다. 이런 내용을 담으면 됩니다.');
assert.deepEqual(example.map(b=>b.kind),['paragraph','ul','paragraph']);
assert.deepEqual(example[1].items.map(i=>i.title),['진료 시간','준비물']);
assert.equal(example[1].items[0].text,'09:00부터 안내합니다.');
assert.equal(example[2].text,'이런 내용을 담으면 됩니다.');
assert.deepEqual(replyBlocks('1. 접수\n2. 안내')[0].items.map(i=>i.number),[1,2]);
assert.equal(replyBlocks('개원·운영과 홍보 · 상담을 함께 안내합니다.').length,1);
assert.equal(replyBlocks(quoted).map(b=>b.text).join(' ').replace(/\s+/g,' '),quoted.replace(/\s+/g,' '));
console.log('PASS AI paragraphs, list labels, numbered items, times and pricing');
