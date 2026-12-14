import { relay } from '../server/consult-mail.js';
import { clean, invalid, limiter, rejectLimit, request } from '../server/consult.js';

export const config = { maxDuration: 20 };
const throttle = limiter(3600000,3);
const escapeHtml = (s:string) => s.replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');

export default async function handler(req,res) {
  const input = request(req,res);
  if (!input) return;
  const {data,id} = input;
  const fields = {hospital:60,name:40,role:60,phone:40,email:254,topic:120,message:1000};
  for (const [key,max] of Object.entries(fields)) {
    if (data[key] === undefined) data[key] = '';
    if (typeof data[key] !== 'string' || data[key].trim().length > max) return invalid(res,key);
    data[key] = clean(data[key]);
  }
  const {hospital,name,role,email,message} = data;
  const phone = data.phone.replace(/[\s-]/g,'');
  const topic = data.topic || 'AI 상담';
  if (hospital.length < 2) return invalid(res,'hospital');
  if (!name) return invalid(res,'name');
  if (!/^0\d{8,10}$/.test(phone)) return invalid(res,'phone');
  if (email && !/^[^\s@<>]+@[^\s@<>.]+(?:\.[^\s@<>.]+)+$/.test(email)) return invalid(res,'email');
  if (data.consent !== true) return invalid(res,'consent');
  const history = data.transcript === undefined ? [] : data.transcript;
  if (!Array.isArray(history) || history.length > 10 || history.some(m=>
    !['user','assistant'].includes(m?.role) || typeof m.content !== 'string' || m.content.length > 500))
    return invalid(res,'transcript');
  const transcript = history.map(m=>({role:m.role,content:clean(m.content)}));
  const until = throttle(id,Date.now());
  if (until) return rejectLimit(res,until);
  const subject = '[LS AX] AI 상담 신청 - '+hospital;
  const details = [hospital, name+' '+role, phone, email, topic, message].filter(Boolean).join('\n');
  const summary = transcript.map(m=>(m.role==='user'?'문의':'AI')+' · '+m.content).join('\n');
  const html = '<h2>무료 진단·상담 신청</h2><pre>'+escapeHtml(details)+'</pre><h3>최근 대화</h3><pre>'+escapeHtml(summary)+'</pre>';
  let delivered = 'failed';
  if (process.env.RESEND_API_KEY) {
    try {
      const response = await fetch('https://api.resend.com/emails',{
        method:'POST',signal:AbortSignal.timeout(10000),
        headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json'},
        body:JSON.stringify({from:process.env.LEAD_FROM_EMAIL || 'LS AX 컨설팅 <onboarding@resend.dev>',
          to:[process.env.LEAD_NOTIFY_TO || 'fusionsfc@gmail.com'],subject,html})
      });
      if (response.ok && (await response.json()).id) delivered='email';
    } catch { /* 직접 연락 경로를 유지한다. */ }
  }
  if (delivered!=='email' && await relay('lead',details+'\n\n최근 대화\n'+summary)) delivered='email';
  const body = encodeURIComponent(details);
  return res.status(200).json({ok:true,delivered,fallback:{
    tel:'tel:+821092970940',sms:'sms:+821092970940?&body='+body,
    mailto:'mailto:fusionsfc@gmail.com?subject='+encodeURIComponent(subject)+'&body='+body
  },message:delivered==='email'?'접수되었습니다. 석현이 대표가 영업일 기준 1일 안에 연락드립니다.'
    :'자동 접수 확인이 어려운 상태입니다. 아래 문자·전화로 바로 보내 주세요.'});
}
