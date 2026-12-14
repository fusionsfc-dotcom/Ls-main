// Run under Node 22.18+ with native TypeScript support. No external requests.
import assert from 'node:assert/strict';
import chat from '../api/ai-consult.ts';
import lead from '../api/lead.ts';
const question={role:'user',content:'병원 홍보 문의'};
const body={reportNotice:'email-v1',messages:[question],page:'/marketing'};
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
assert.equal(answer.reported,true);
assert.equal(reports.length,1);
assert(reports[0].text.includes(question.content) && reports[0].text.includes(answer.reply));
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
