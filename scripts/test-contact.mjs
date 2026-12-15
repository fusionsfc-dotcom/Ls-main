import assert from 'node:assert/strict';
import handler from '../api/contact.js';
const base = {topic:'diagnosis',contact:'010-0000-0000',consent:'yes'};
const free = {...base,topic:'free-diagnosis',organization:'테스트 의원',email:'test@example.invalid'};
let ip=0;
async function check(body,status,address=String(++ip)) {
  let actual;
  await handler({body,method:'POST',headers:{'content-type':'application/json','x-real-ip':address}},
    {writeHead(code){actual=code},end(json){assert.equal(JSON.parse(json).success,status===200)}});
  assert.equal(actual,status);
}
delete process.env.LS_CONSULT_MAIL_SECRET;
delete process.env.CONTACT_RECEIVER_EMAIL;
await check(base,503);
Object.assign(process.env,{CONTACT_RECEIVER_EMAIL:'office@example.invalid',CONTACT_FROM_EMAIL:'site@example.invalid',RESEND_API_KEY:'mock'});
for (const data of [base,free]) {
  for(const patch of [{topic:''},{contact:'wrong'},{consent:''},{websiteUrl:'spam'},{contact:''}])
    await check({...data,...patch},400);
  global.fetch=async()=>({ok:false});
  await check(data,502);
  global.fetch=async(_,init)=>{
    const mail=JSON.parse(init.body);
    assert.equal(mail.to[0],process.env.CONTACT_RECEIVER_EMAIL);
    assert(mail.text.includes('topic: '+data.topic));
    assert(!mail.text.includes('unknown-field'));
    if (data === free) {
      assert(mail.text.includes('병원명: '+free.organization));
      assert(mail.text.includes('휴대폰 번호: '+free.contact));
      assert(mail.text.includes('이메일 주소: '+free.email));
      assert(!/진료과:|지역:|고민:/.test(mail.text));
    }
    return Response.json({id:'mock'});
  };
  await check({...data,extra:'unknown-field'},200);
}
for (const patch of [{organization:' '},{contact:'02-1234-5678'},{contact:'010-123-4567'},
    {contact:'name@example.invalid'},{email:''},{email:'wrong'},{email:undefined}]) {
  await check({...free,...patch},400);
}
await check({...base,task:'x'.repeat(501)},400);
for(let i=0;i<9;i++) await check(free,i===8?429:200,'limit');
console.log('Inquiry API checks passed with simulated email delivery.');
