import { createHmac, randomUUID } from 'node:crypto';
import { day } from './consult.js';

// Authenticate each exchange without storing transcripts in a server-side session.
const sessionPattern=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
function sign({session,at,page,question,reply}) {
  return createHmac('sha256',process.env.LS_CONSULT_MAIL_SECRET)
    .update(JSON.stringify(['chat-v1',session,at,page,question,reply])).digest('base64url');
}

export function recordTurn(session,page,question,reply) {
  if (!process.env.LS_CONSULT_MAIL_SECRET) return null;
  const turn={session:typeof session==='string' && sessionPattern.test(session) ? session : randomUUID(),
    at:Date.now(),page,question,reply};
  return {...turn,signature:sign(turn)};
}

export function buildReport(turns,now) {
  if (!Array.isArray(turns) || !turns.length || turns.length>40) return null;
  const session=turns[0]?.session;
  if (typeof session!=='string' || !sessionPattern.test(session)) return null;
  const seen=new Set();
  for (const turn of turns) {
    if (turn?.session!==session || !Number.isSafeInteger(turn.at) || turn.at<now-day || turn.at>now+60000 ||
        typeof turn.page!=='string' || typeof turn.question!=='string' || typeof turn.reply!=='string' ||
        seen.has(turn.signature) || turn.signature!==sign(turn)) return null;
    seen.add(turn.signature);
  }
  const date=ts=>new Date(ts).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',hour12:false});
  const text=[
    'AI 상담 대화 · 질문 '+turns.length+'건',
    '첫 답변 '+date(turns[0].at)+'  /  마지막 답변 '+date(turns.at(-1).at),
    '페이지 '+turns[0].page,
    ...turns.map(({question,reply},i)=>'\n'+(i+1)+'. 질문\n'+question+'\n\nAI 답변\n'+reply)
  ].join('\n');
  return {session,text};
}
