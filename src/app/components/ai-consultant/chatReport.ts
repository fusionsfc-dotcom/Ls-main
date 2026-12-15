export type Turn = {
  session:string; at:number; page:string; question:string; reply:string; signature:string;
};

export const reportNotice='email-v2';

async function deliver(turns:Turn[]) {
  const body=JSON.stringify({reportNotice,turns});
  // Keep the request alive across navigation when within the browser's keepalive budget.
  const keepalive=new Blob([body]).size<64000;
  for (let attempt=0;attempt<2;attempt++) {
    try {
      const res=await fetch('/api/ai-consult-close',{method:'POST',keepalive,body,
        headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(12000)});
      if (res.ok || res.status<500) return;
    } catch { /* Retry once with the same signed session. */ }
    if (!attempt) await new Promise(resolve=>setTimeout(resolve,800));
  }
  console.warn('AI consultation summary delivery unavailable');
}

// Each open dialog owns its own transcript, separate from the short model context.
export class ChatReport {
  private turns:Turn[]=[];
  private closing=false;
  private sending=false;
  private submitted=false;
  get session() {return this.turns[0]?.session}
  begin() {this.sending=true}
  finish(turn?:Turn|null) {
    if (turn) this.turns.push(turn);
    this.sending=false;
    if (this.closing) this.close();
  }
  close(leavingPage=false) {
    this.closing=true;
    if (this.submitted || !this.turns.length || (this.sending && !leavingPage)) return;
    this.submitted=true;
    void deliver(this.turns);
  }
}
