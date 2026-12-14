import { relay } from '../server/consult-mail.js';
import { topics, validate } from '../src/inquiry.js';

// Per warm function instance. Do not retain request bodies or log contact data.
const attempts = new Map();
function limited(ip) {
  const now = Date.now();
  for (const [key, value] of attempts) if (value.until <= now) attempts.delete(key);
  if (!attempts.has(ip)) {
    if (attempts.size >= 5000) return true;
    attempts.set(ip, {count: 0, until: now + 60000});
  }
  return ++attempts.get(ip).count > 8;
}

export default async function handler(req, res) {
  const finish = status => {
    res.writeHead(status, {'Content-Type':'application/json','Cache-Control':'no-store'});
    res.end(JSON.stringify({success:status === 200}));
  };
  if (req.method !== 'POST') return finish(405);
  if (limited(req.headers['x-real-ip'] || req.socket?.remoteAddress)) return finish(429);
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') return finish(415);
  const data = req.body;
  if (validate(data)) return finish(400);
  const {topic, organization, contact, department, area, concern, task, manager} = data;
  const to = process.env.CONTACT_RECEIVER_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  const key = process.env.RESEND_API_KEY;

  const fields = topic === 'free-diagnosis'
    ? {기관명:organization, 진료과:department, 지역:area, 고민:concern, 연락처:contact}
    : {기관명:organization, 담당자:manager, 연락처:contact, 과제:task};
  const text = ['topic: '+topic, ...Object.entries(fields).map(([k,v])=>k+': '+(v || '')), '개인정보 수집·이용 동의: 예'].join('\n');
  if (!to || !from || !key) {
    if (!process.env.LS_CONSULT_MAIL_SECRET) return finish(503);
    return finish(await relay('contact',text) ? 200 : 502);
  }
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method:'POST', signal:AbortSignal.timeout(8000),
      headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
      body:JSON.stringify({from,to:[to],subject:'[LS AX] '+topics[topic],text})
    });
    if (!response.ok || !(await response.json()).id) return finish(502);
  } catch {
    return finish(502);
  }
  return finish(200);
}
