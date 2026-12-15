import { relay } from '../server/consult-mail.js';
import { buildReport } from '../server/consult-report.js';
import { invalid, limiter, rejectLimit, reportLimit, request } from '../server/consult.js';

export const config = { maxDuration: 15 };
const throttle=limiter(60000,6);
// Collapse simultaneous closes locally. The mail provider also gets a stable key across instances.
const deliveries=new Map<string,{expires:number,pending:Promise<boolean>}>();

export default async function handler(req,res) {
  const input=request(req,res,reportLimit);
  if (!input) return;
  const {data,id}=input;
  if (data.reportNotice!=='email-v2') return invalid(res,'reportNotice');
  if (!process.env.LS_CONSULT_MAIL_SECRET) return res.status(503).json({reported:false});
  const now=Date.now();
  const report=buildReport(data.turns,now);
  if (!report) return invalid(res,'turns');
  for (const [key,value] of deliveries) if (value.expires<=now) deliveries.delete(key);
  const {session,text}=report;
  let delivery=deliveries.get(session);
  if (!delivery) {
    const until=throttle(id,now);
    if (until) return rejectLimit(res,until);
    delivery={expires:now+3600000,pending:relay('chat',text,session)};
    deliveries.set(session,delivery);
  }
  const reported=await delivery.pending;
  if (!reported) {
    deliveries.delete(session);
    console.warn('AI consultation summary email delivery failed');
  }
  return res.status(reported?200:502).json({reported});
}
