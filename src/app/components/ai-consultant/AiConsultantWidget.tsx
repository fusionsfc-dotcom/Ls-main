import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { useLocation } from 'react-router';
import { ArrowUp, ArrowUpLeft, LoaderCircle, X, RefreshCw, PencilLine, PanelsTopLeft, Hospital, Sparkles, Search, Clock } from 'lucide-react';
import { chatKey, contacts, failures, post, recent, starters,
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
      상담을 위해 신청 정보와 최근 대화 최대 10건을 상담 담당자에게 전달하는 데 동의합니다. (필수)</label>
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

const icons=[PencilLine,PanelsTopLeft,Hospital,Sparkles,Search,Clock];

export function AiConsultantWidget({open,onClose,initialQuestion=''}:{open:boolean;onClose:()=>void;initialQuestion?:string}) {
  const [group,setGroup]=useState(0);
  const editor=useRef<HTMLTextAreaElement>(null);
  const lastPreset=useRef('');
  const [offer,setOffer]=useState(false);
  const {pathname}=useLocation();
  const dialog=useRef<HTMLDialogElement>(null);
  const close=useRef<HTMLButtonElement>(null), feed=useRef<HTMLDivElement>(null);
  const busy=useRef(false);
  const [reportFailed,setReportFailed]=useState(false);
  const [messages,setMessages]=useState<Message[]>([]);
  const [input,setInput]=useState(''), [topic,setTopic]=useState('AI 상담');
  const [suggestions,setSuggestions]=useState<string[]>([]);
  const [waiting,setWaiting]=useState(false), [error,setError]=useState<number|null>(null);
  const [card,setCard]=useState<'new'|'shown'|'dismissed'>('new');
  useEffect(()=>{
    try {
      const saved=JSON.parse(sessionStorage.getItem(chatKey)||'[]');
      if (Array.isArray(saved) && saved.every(m=>['user','assistant'].includes(m?.role)&&typeof m.content==='string')) {
        setMessages(saved.slice(-20));
        setTopic(starters.find(([,q])=>q===saved[0]?.content)?.[0] || 'AI 상담');
      }
    } catch { /* 새 대화로 시작 */ }
  },[]);
  useLayoutEffect(()=>{
    if(!open)return;
    const previous=lastPreset.current;
    setInput(prev=>!prev || prev===previous ? initialQuestion : prev);
    lastPreset.current=initialQuestion;
  },[open,initialQuestion]);
  useEffect(()=>{
    const el=editor.current;
    if(!el || !open)return;
    el.style.height='44px';
    el.style.height=el.scrollHeight+'px';
  },[input,open,card]);
  useEffect(()=>{
    if (!open) return;
    const node=dialog.current!, origin=document.activeElement;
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
      if (origin instanceof HTMLElement) origin.focus({preventScroll:true});
    };
  },[open]);
  useEffect(()=>{
    const node=feed.current;
    if (!open || !node) return;
    if(card==='shown'){
      node.scrollTop=0;
      return;
    }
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
    let promptLead=/상담|신청|연락|견적|진단받|비용|기간|진행/.test(content);
    try {
      const result=await post<Reply>('ai-consult',{messages:recent(history),page:pathname,reportNotice:"email-v1"});
      if (!result.reply) throw 500;
      save([...history.slice(-19),{role:'assistant',content:result.reply}]);
      setReportFailed(result.reported===false);
      setSuggestions(result.suggestions || []);
      promptLead ||= result.askLead || history.filter(m=>m.role==='assistant').length>=1;
    } catch (e) {setError(typeof e==='number' && e in failures ? e : 500)}
    finally {
      busy.current=false;setWaiting(false);
      setOffer(promptLead);
    }
  }
  return <>
    <dialog ref={dialog} className="aic-panel" role="dialog" aria-modal="true" aria-labelledby="aic-title" aria-describedby="aic-notice"
      onCancel={e=>{e.preventDefault();onClose()}} onKeyDown={e=>{
        if (e.key!=='Tab') return;
        const items=Array.from(e.currentTarget.querySelectorAll<HTMLElement>('button:enabled,a[href],input:enabled,textarea:enabled'));
        const first=items[0],last=items.at(-1)!;
        if (e.shiftKey && document.activeElement===first) {e.preventDefault();last.focus()}
        if (!e.shiftKey && document.activeElement===last) {e.preventDefault();first.focus()}
      }}>
      <header>
        <img alt="LS" width="30" height="30" src="/images/brand-v1/apple-touch-20261027.png"/>
        <h2 id="aic-title">AI 상담</h2>
        <button className="aic-representative" disabled={waiting} onClick={()=>setCard(card==='shown'?'dismissed':'shown')}>{card==='shown'?'대화로 돌아가기':'대표 상담'}</button>
        <button aria-label="AI 상담 닫기" ref={close} onClick={onClose}><X/></button>
      </header>
      <div className="aic-feed" ref={feed}>
        {card!=='shown' && <>
        {!messages.length && <div className="aic-greeting">
          <div className="aic-welcome">
            <img src="/images/brand-v1/consultation-wave.svg" alt=""/>
            <h3>우리 병원 이야기를<br/>어떻게 전할까요?</h3>
            <p>홍보부터 개원과 운영까지<br/>궁금한 점을 편하게 물어보세요.</p>
          </div>
          <div><div className="aic-sub">이렇게 물어보세요<button onClick={()=>setGroup(1-group)}><RefreshCw size={15}/>다른 질문</button></div>
          <div className="aic-start" key={group}>{starters.slice(group*3,group*3+3).map(([label,text],i)=>{
            const Icon=icons[i+group*3];
            return <button key={label} onClick={()=>{setInput(text);editor.current?.focus()}}><Icon size={20}/>{text}<ArrowUpLeft size={17}/></button>;
          })}</div></div>
        </div>}
        <div aria-live="polite">{messages.map((m,i)=><div key={i} className={'aic-bubble '+m.role}>{m.content}</div>)}</div>
        {waiting && <Waiting/>}
        {reportFailed && <p role="status">담당자에게 대화를 전달하지 못했습니다. 회신이 필요하면 상담을 신청해 주세요.</p>}
        {error!==null && <div role="alert" className="aic-error">{failures[error]}
          {error===500 && <button onClick={()=>send(messages.at(-1)!.content,true)}>다시 시도</button>}
          {(error===429||error===503) && <ContactLinks/>}</div>}
        <div className="aic-chips">{suggestions.map((s,i)=><button key={i} disabled={waiting} onClick={()=>send(s)}>{s}</button>)}</div>
        {offer && !waiting && <button className="aic-follow" onClick={()=>setCard('shown')}>석현이 대표에게 상담 신청</button>}
        </>}
        {card==='shown' && <div><ContactLinks/><LeadCard topic={topic} history={messages} dismiss={()=>setCard('dismissed')}/></div>}
      </div>
      {card!=='shown' && <form className="aic-compose" onSubmit={e=>{e.preventDefault();send(input)}}>
        <textarea ref={editor} rows={1} aria-label="병원컨설팅 질문" aria-describedby="aic-notice" placeholder="궁금한 점을 입력하세요" maxLength={1500} value={input}
          disabled={waiting} onChange={e=>setInput(e.target.value)}
          onKeyDown={e=>{
            if(e.key==='Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode!==229){
              e.preventDefault(); send(input);
            }
          }}/>
        <button aria-label="질문 보내기" disabled={waiting||!input.trim()}>{waiting?<LoaderCircle/>:<ArrowUp/>}</button>
      </form>}
      <p className="aic-notice" id="aic-notice">환자명·증상·의무기록은 입력하지 마세요.<br/>질문을 보내면 OpenAI가 답하고 담당자가 대화 내용을 이메일로 받습니다.</p>
    </dialog>
  </>;
}
