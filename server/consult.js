import { createHash } from 'node:crypto';

const defaults = ['https://www.lsconsulting.co.kr','https://lsconsulting.co.kr',
  'http://localhost:5173','http://localhost:5174','http://127.0.0.1:5173','http://127.0.0.1:5174'];
if (!process.env.VERCEL) defaults.push('http://127.0.0.1:5187','http://localhost:5187');
export const bodyLimit = 32768;
export const reportLimit = 512 * 1024; // Up to 40 signed question and answer pairs.
export const clean = value => value.replace(/[\x00-\x1f\x7f-\x9f\s]+/g,' ').trim();
export const invalid = (res,field) => res.status(400).json({
  error:'invalid_input',field,message:'입력 형식과 글자 수를 확인해 주세요.'
});

export function request(req,res,limit=bodyLimit) {
  res.setHeader?.('Cache-Control','no-store');
  if (req.method !== 'POST') {
    res.status(405).json({error:'method_not_allowed'});
    return;
  }
  const allowed = process.env.ALLOWED_ORIGINS?.trim()
    ? process.env.ALLOWED_ORIGINS.split(',').map(s=>s.trim()) : defaults;
  const origin = req.headers.origin;
  if (origin && !allowed.includes(origin)) {
    res.status(403).json({error:'forbidden_origin'});
    return;
  }
  try {
    const body = req.body;
    const raw = typeof body === 'string' || Buffer.isBuffer(body) ? body.toString() : JSON.stringify(body);
    if (Number(req.headers['content-length']) > limit || Buffer.byteLength(raw) > limit) throw Error();
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error();
    const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()
      || req.headers['x-real-ip'] || req.socket?.remoteAddress || 'unknown';
    return {data,id:createHash('sha256').update(ip+'ls-ax').digest('hex').slice(0,10)};
  } catch {
    invalid(res,'body');
  }
}

export const day = 86400000;
export function rejectLimit(res,until) {
  const retryAfter = Math.max(1,Math.ceil((until-Date.now())/1000));
  res.setHeader?.('Retry-After',String(retryAfter));
  return res.status(429).json({error:'rate_limited',message:'요청 한도를 초과했습니다. 잠시 후 다시 시도해 주세요.',retryAfter});
}

// 서버리스 인스턴스마다 분리되며 재시작 시 초기화된다. 전체 서비스의 비용 상한은 아니다.
export function limiter(period,limit) {
  const buckets = new Map();
  return (id,now) => {
    for (const [key,value] of buckets) if (value.until <= now) buckets.delete(key);
    const bucket = buckets.get(id) || {count:0,until:now+period};
    if (bucket.count >= limit || (!buckets.has(id) && buckets.size >= 10000)) return bucket.until;
    bucket.count++;
    buckets.set(id,bucket);
    return 0;
  };
}
