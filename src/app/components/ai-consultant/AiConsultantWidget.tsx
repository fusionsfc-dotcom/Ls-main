import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLocation } from 'react-router';
import { ArrowUp, LoaderCircle, Sparkles, X } from 'lucide-react';
import { chatKey, contacts, failures, hintKey, post, recent, starters,
  type Message, type Reply, type LeadResult, type Links } from './chatClient';

function ContactLinks({links=contacts}:{links?:Links}) {
  return <div className="aic-links">
    <a href={links.tel}>전화 문의</a><a href={links.sms}>문자</a><a href={links.mailto}>메일</a>
  </div>;
}

function LeadCard({topic,history,dismiss}:{topic:string;history:Message[];dismiss:()=>void}) {
  const [errors,setErrors]=useState<Record<string,string>>({});
  const [status,setStatus]=useState<'idle'|'sending'|'email'|'fallback'>('idle');
  const [links,setLinks]=useState(contacts);
  const latest=history.filter(m=>m.role==='user').at(-1)?.content || '';
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status!=='idle') return;
    const data=new FormData(event.currentTarget);
    const field=(name:string)=>String(data.get(name)||'').trim();
    const hospital=field('hospital'), name=field('name'), phone=field('phone');
    const consent=data.has('consent');
    const issues:Record<string,string>={};
    if (hospital.length<2) issues.hospital='병원명을 두 글자 이상 입력해 주세요.';
    if (!name) issues.name='담당자 성함을 입력해 주세요.';
    if (!/^0\d{8,10}$/.test(phone.replace(/[\s-]/g,''))) issues.phone='0으로 시작하는 전화번호를 9~11자리로 입력해 주세요.';
    if (!consent) issues.consent='신청하려면 개인정보 수집·이용에 동의해 주세요.';
    setErrors(issues);
    if (Object.keys(issues).length) return;
    setStatus('sending');
    try {
      const result=await post<LeadResult>('lead',{hospital,name,phone,consent,topic:field('topic'),
        message:field('message'),transcript:history.slice(-10).map(m=>({role:m.role,content:m.content.slice(0,500)}))});
      if (result.ok && result.delivered==='email') { setStatus('email'); return; }
      if (result.fallback) setLinks(result.fallback);
    } catch { /* 직접 연락 방법을 표시한다. */ }
    setStatus('fallback');
  }
  if (status==='email') return <p className="aic-lead" role="status">접수되었습니다. 석현이 대표가 영업일 기준 1일 안에 연락드립니다.</p>;
  if (status==='fallback') return <div className="aic-lead" role="alert">
    자동 접수를 확인하지 못했습니다. 아래로 바로 보내 주세요.<ContactLinks links={links}/>
    <button type="button" onClick={()=>setStatus('idle')}>다시 작성하기</button>
  </div>;
  const fields=[['hospital','병원명',60],['name','담당자 또는 원장님 성함',40],['phone','연락처',40],['topic','관심 주제',120]] as const;
  return <form className="aic-lead" noValidate onSubmit={submit} method="post">
    <h3>무료 진단·상담 신청</h3>
    {fields.map(([key,label,max])=><label key={key}>{label}{key!=='topic' && ' (필수)'}
      <input name={key} type={key==='phone'?'tel':'text'} maxLength={max} required={key!=='topic'}
        aria-invalid={!!errors[key]} defaultValue={key==='topic'?topic:undefined}/>
      <span aria-live="polite">{errors[key]}</span></label>)}
    <label>문의 내용 (선택)<textarea name="message" maxLength={1000} rows={3} defaultValue={latest.slice(0,1000)}/></label>
    <p>환자분 개인정보(환자명·증상·주민번호·의무기록)는 적지 마세요. 입력하신 내용은 상담 목적으로만 사용됩니다.</p>
    <label className="aic-consent"><input type="checkbox" name="consent" required/>
      신청 정보와 최근 대화 최대 10건을 수집해 서버 로그에 기록하고 상담 담당자에게 전달하는 데 동의합니다. (필수)</label>
    <span aria-live="polite">{errors.consent}</span>
    <button className="aic-primary" disabled={status==='sending'}>{status==='sending'?'신청하는 중…':'무료 진단·상담 신청'}</button>
    <button type="button" disabled={status==='sending'} onClick={dismiss}>나중에 할게요</button>
  </form>;
}

function Waiting() {
  const [step,setStep]=useState(0);
  useEffect(()=>{
    const timer=setInterval(()=>setStep(i=>(i+1)%3),2500);
    return ()=>clearInterval(timer);
  },[]);
  return <div role="status" className="aic-wait"><i/><i/><i/>
    {['질문을 정리하고 있어요','병원 상황에 맞춰 보고 있어요','답변을 준비하고 있어요'][step]}</div>;
}

export function AiConsultantWidget() {
  const {pathname}=useLocation();
  const dialog=useRef<HTMLDialogElement>(null), launch=useRef<HTMLButtonElement>(null);
  const close=useRef<HTMLButtonElement>(null), feed=useRef<HTMLDivElement>(null);
  const lead=useRef<HTMLDivElement>(null), busy=useRef(false);
  const [open,setOpen]=useState(false), [hint,setHint]=useState(false);
  const [messages,setMessages]=useState<Message[]>([]);
  const [input,setInput]=useState(''), [topic,setTopic]=useState('AI 상담');
  const [suggestions,setSuggestions]=useState<string[]>([]);
  const [waiting,setWaiting]=useState(false), [error,setError]=useState<number|null>(null);
  const [card,setCard]=useState<'new'|'shown'|'dismissed'>('new');
  useEffect(()=>{
    try {
      if (!localStorage.getItem(hintKey)) {localStorage.setItem(hintKey,'1');setHint(true)}
    } catch { /* 저장소 차단 */ }
    try {
      const saved=JSON.parse(sessionStorage.getItem(chatKey)||'[]');
      if (Array.isArray(saved) && saved.every(m=>['user','assistant'].includes(m?.role)&&typeof m.content==='string')) {
        setMessages(saved.slice(-20));
        setTopic(starters.find(([,q])=>q===saved[0]?.content)?.[0] || 'AI 상담');
      }
    } catch { /* 새 대화로 시작 */ }
  },[]);
  useEffect(()=>{
    if (!hint) return;
    const hide=()=>setHint(false);
    const timer=setTimeout(hide,5000);
    window.addEventListener('scroll',hide,{once:true});
    return ()=>{clearTimeout(timer);window.removeEventListener('scroll',hide)};
  },[hint]);
  useEffect(()=>{
    if (!open) return;
    const node=dialog.current!, origin=launch.current;
    const before=document.body.style.overflow;
    document.body.style.overflow='hidden';
    node.showModal();
    close.current?.focus({preventScroll:true});
    const viewport=window.visualViewport;
    const resize=()=>{
      const mobile=window.innerWidth<768 && viewport;
      node.style.height=mobile?mobile.height+'px':'';
      node.style.top=mobile?mobile.offsetTop+'px':'';
    };
    resize();
    viewport?.addEventListener('resize',resize);
    viewport?.addEventListener('scroll',resize);
    return ()=>{
      viewport?.removeEventListener('resize',resize);
      viewport?.removeEventListener('scroll',resize);
      node.close();
      document.body.style.overflow=before;
      origin?.focus({preventScroll:true});
    };
  },[open]);
  useEffect(()=>{
    const node=feed.current;
    if (!open || !node) return;
    const latest=node.querySelector<HTMLElement>('.aic-error,.aic-wait') ||
      node.querySelector<HTMLElement>('.aic-bubble.assistant:last-child');
    if (latest) node.scrollTop=Math.max(0,latest.offsetTop-18);
    else node.scrollTop=messages.length?node.scrollHeight:0;
  },[open,messages,card,error,waiting]);
  function save(list:Message[]) {
    setMessages(list);
    try {sessionStorage.setItem(chatKey,JSON.stringify(list))} catch { /* 메모리에서만 유지 */ }
  }
  async function send(value:string,retry=false) {
    const content=value.trim();
    if (!content || busy.current) return;
    busy.current=true;
    const history:Message[]=retry?messages:[...messages.slice(-19),{role:'user',content}];
    if (!messages.length) setTopic(starters.find(([,text])=>content===text)?.[0] || 'AI 상담');
    save(history);
    setInput('');setWaiting(true);setError(null);setSuggestions([]);
    let offer=/상담|신청|연락|견적|진단받|비용|기간|진행/.test(content);
    try {
      const result=await post<Reply>('ai-consult',{messages:recent(history),page:pathname});
      if (!result.reply) throw 500;
      save([...history.slice(-19),{role:'assistant',content:result.reply}]);
      setSuggestions(result.suggestions || []);
      offer ||= result.askLead || history.filter(m=>m.role==='assistant').length>=1;
    } catch (e) {setError(typeof e==='number' && e in failures ? e : 500)}
    finally {
      busy.current=false;setWaiting(false);
      if (offer && card==='new') setCard('shown');
    }
  }
  return <>
    {hint && !open && <div className="aic-hint">병원 홍보·개원·AX, 1분만 물어보세요
      <button aria-label="상담 안내 닫기" onClick={()=>setHint(false)}><X size={16}/></button></div>}
    <button className="ai-consult-fab" ref={launch} aria-label="AI 상담 열기" aria-haspopup="dialog"
      onClick={()=>{setHint(false);setOpen(true)}}><Sparkles size={25}/><span>AI 상담</span></button>
    <dialog ref={dialog} className="aic-panel" role="dialog" aria-modal="true" aria-labelledby="aic-title"
      onCancel={e=>{e.preventDefault();setOpen(false)}} onKeyDown={e=>{
        if (e.key!=='Tab') return;
        const items=Array.from(e.currentTarget.querySelectorAll<HTMLElement>('button:enabled,a[href],input:enabled,textarea:enabled'));
        const first=items[0],last=items.at(-1)!;
        if (e.shiftKey && document.activeElement===first) {e.preventDefault();last.focus()}
        if (!e.shiftKey && document.activeElement===last) {e.preventDefault();first.focus()}
      }}>
      <header><b>LS</b><div><h2 id="aic-title">LS AX AI 상담</h2><small>병원 컨설팅·홍보·AX</small></div>
        <span>AI가 바로 답합니다</span><button aria-label="AI 상담 닫기" ref={close} onClick={()=>setOpen(false)}><X/></button>
      </header>
      <div className="aic-guide"><strong>AI 상담 안내</strong> 이 창의 답변은 AI가 작성합니다. 정확한 견적·일정은 석현이 대표가 확인 후 안내합니다. 환자분 개인정보(이름·증상·의무기록)는 적지 마세요.</div>
      <div className="aic-feed" ref={feed}>
        <div className="aic-bubble">안녕하세요, LS AX AI 상담입니다. 병원 홍보·개원·직원교육·홈페이지·업무 AX까지, 지금 걸리는 부분을 편하게 적어 주세요. 원장님 병원 상황에 맞춰 방향을 정리해 드리고, 필요하면 석현이 대표 상담으로 이어 드립니다.</div>
        {!messages.length && <div className="aic-start">{starters.map(([label,text])=>
          <button key={label} onClick={()=>send(text)}>{label}</button>)}</div>}
        <div aria-live="polite">{messages.map((m,i)=><div key={i} className={'aic-bubble '+m.role}>{m.content}</div>)}</div>
        {waiting && <Waiting/>}
        {error!==null && <div role="alert" className="aic-error">{failures[error]}
          {error===500 && <button onClick={()=>send(messages.at(-1)!.content,true)}>다시 시도</button>}
          {(error===429||error===503) && <ContactLinks/>}</div>}
        <div className="aic-chips">{suggestions.map((s,i)=><button key={i} disabled={waiting} onClick={()=>send(s)}>{s}</button>)}</div>
        {card==='shown' && <div ref={lead}><LeadCard topic={topic} history={messages} dismiss={()=>setCard('dismissed')}/></div>}
      </div>
      <form className="aic-compose" onSubmit={e=>{e.preventDefault();send(input)}}>
        <input aria-label="병원컨설팅 질문" placeholder="병원컨설팅에 대해 물어보세요" maxLength={1500} value={input}
          disabled={waiting} onChange={e=>setInput(e.target.value)}
          onKeyDown={e=>{if(e.key==='Enter' && (e.nativeEvent.isComposing || e.keyCode===229)) e.preventDefault()}}/>
        <button aria-label="질문 보내기" disabled={waiting||!input.trim()}>{waiting?<LoaderCircle/>:<ArrowUp/>}</button>
      </form>
      <footer><ContactLinks/><button disabled={waiting} onClick={()=>{
        setCard('shown');
        requestAnimationFrame(()=>lead.current?.scrollIntoView({block:'start'}));
      }}>상담 신청</button></footer>
    </dialog>
  </>;
}
