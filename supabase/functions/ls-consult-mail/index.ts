// Server-only relay. The caller cannot select a sender, recipient or arbitrary headers.
Deno.serve(async req => {
  const secret = Deno.env.get('LS_CONSULT_MAIL_SECRET');
  if (!secret || req.method !== 'POST' || req.headers.get('authorization') !== 'Bearer '+secret)
    return new Response(null,{status:403});
  const key = Deno.env.get('RESEND_API_KEY');
  if (!key) return new Response(null,{status:503});
  const data = await req.json().catch(()=>null);
  const subjects = new Map([['chat','AI 상담 대화'],['lead','AI 상담 신청'],['contact','홈페이지 문의']]);
  const subject = subjects.get(data?.kind);
  if (!subject || typeof data.text !== 'string' || !data.text.trim() || data.text.length>(data.kind==='chat'?120000:12000))
    return new Response(null,{status:400});
  const headers = new Headers({Authorization:'Bearer '+key,'Content-Type':'application/json'});
  if (data.kind==='chat' && typeof data.session==='string' && /^[a-f0-9-]{36}$/.test(data.session)) {
    headers.set('Idempotency-Key','ls-chat-'+data.session);
  }
  const reply = await fetch('https://api.resend.com/emails',{
    method:'POST',signal:AbortSignal.timeout(5000),
    headers,
    body:JSON.stringify({from:'LS AX Consulting <onboarding@resend.dev>',to:['fusionsfc@gmail.com'],
      subject:'[LS AX] '+subject,text:data.text})
  });
  const result=await reply.json();
  if (!reply.ok || !result.id) return Response.json({error:result.name || 'mail_failed'},{status:502});
  return Response.json({ok:true});
});
