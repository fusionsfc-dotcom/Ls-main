export async function relay(kind,text,session=undefined) {
  const secret=process.env.LS_CONSULT_MAIL_SECRET;
  if (!secret) return false;
  try {
    const response=await fetch('https://srlyxadncjladllbwmdk.supabase.co/functions/v1/ls-consult-mail',{
      method:'POST',signal:AbortSignal.timeout(7000),
      headers:{Authorization:'Bearer '+secret,'Content-Type':'application/json'},
      body:JSON.stringify({kind,text,session})
    });
    return response.ok && (await response.json()).ok===true;
  } catch { return false; }
}
