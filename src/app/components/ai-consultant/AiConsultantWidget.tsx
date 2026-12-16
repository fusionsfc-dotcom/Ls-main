import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router';
import { ArrowUp, ArrowUpLeft, LoaderCircle, X, RefreshCw, PencilLine, PanelsTopLeft, Hospital, Sparkles, Search, Clock } from 'lucide-react';
import { BrandSymbol } from '../BrandSymbol';
import { replyBlocks } from './replyBlocks';
import { ConsultWave } from './ConsultWave';
import { ChatReport, reportNotice, type Turn } from './chatReport';
import { contacts, failures, post, recent, starters,
  type Message, type Reply, type LeadResult, type Links } from './chatClient';

function ContactLinks({links=contacts}:{links?:Links}) {
  return <div className="aic-links">
    <a href={links.tel}>전화 문의</a><a href={links.sms}>문자</a><a href={links.mailto}>메일</a>
  </div>;
}

type LeadDraft = {current:Partial<Record<'hospital'|'name'|'phone'|'topic'|'message',string>>};

function LeadCard({topic,history,dismiss,draft}:{topic:string;history:Message[];dismiss:()=>void;draft:LeadDraft}) {
  function remember(event:FormEvent<HTMLFormElement>) {
    const {name,value} = event.target as HTMLInputElement | HTMLTextAreaElement;
    if (name && name !== 'consent') draft.current = {...draft.current,[name]:value};
  }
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
    const submitted = draft.current;
    setStatus('sending');
    try {
      const result=await post<LeadResult>('lead',{hospital,name,phone,consent,topic:field('topic'),
        message:field('message'),transcript:history.slice(-10).map(m=>({role:m.role,content:m.content.slice(0,500)}))});
      if (result.ok && result.delivered==='email') {
        if (draft.current === submitted) draft.current = {};
        setStatus('email');
        return;
      }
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
  return <form className="aic-lead" onInput={remember} noValidate onSubmit={submit} method="post">
    <h3>무료 진단·상담 신청</h3>
    {fields.map(([key,label,max])=><label key={key}>{label}{key!=='topic' && ' (필수)'}
      <input name={key} type={key==='phone'?'tel':'text'} maxLength={max} required={key!=='topic'}
        aria-invalid={!!errors[key]} readOnly={status==='sending'} defaultValue={draft.current[key] ?? (key==='topic'?topic:undefined)}/>
      <span aria-live="polite">{errors[key]}</span></label>)}
    <label>문의 내용 (선택)<textarea name="message" maxLength={1000} rows={3} readOnly={status==='sending'} defaultValue={draft.current.message ?? latest.slice(0,1000)}/></label>
    <p>환자분 개인정보(환자명·증상·주민번호·의무기록)는 적지 마세요. 입력하신 내용은 상담 목적으로만 사용됩니다.</p>
    <label className="aic-consent"><input type="checkbox" name="consent" required/>
      상담을 위해 신청 정보와 최근 대화 최대 10건을 상담 담당자에게 전달하는 데 동의합니다. (필수)</label>
    <span aria-live="polite">{errors.consent}</span>
    <button className="aic-primary" disabled={status==='sending'}>{status==='sending'?'신청하는 중…':'무료 진단·상담 신청'}</button>
    <button type="button" disabled={status==='sending'} onClick={dismiss}>나중에 할게요</button>
  </form>;
}

function AssistantReply({text}:{text:string}) {
  return <>{replyBlocks(text).map((block,index)=>{
    if (block.kind==='paragraph') return <p key={index}>{block.text}</p>;
    const List=block.kind;
    return <List key={index}>{block.items.map((item,i)=>
      <li key={i} value={item.number}>
        {item.title && <strong>{item.title}</strong>}
        {item.text}
      </li>
    )}</List>;
  })}</>;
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

export function AiConsultantWidget({onClose,initialQuestion=''}:{onClose:()=>void;initialQuestion?:string}) {
  const [group,setGroup]=useState(0);
  const editor=useRef<HTMLTextAreaElement>(null);
  const report=useRef<ChatReport | null>(null);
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
  const leadDraft = useRef<LeadDraft['current']>({});
  const [card,setCard]=useState<'new'|'shown'|'dismissed'>('new');
  useEffect(()=>{
    const current=new ChatReport();
    report.current=current;
    const leave=()=>{current.close(true);onClose()};
    window.addEventListener('pagehide',leave);
    return ()=>{
      window.removeEventListener('pagehide',leave);
      current.close();
    };
  },[]);
  useLayoutEffect(()=>{
    const previous=lastPreset.current;
    setInput(prev=>!prev || prev===previous ? initialQuestion : prev);
    lastPreset.current=initialQuestion;
  },[initialQuestion]);
  useEffect(()=>{
    const el=editor.current;
    if(!el)return;
    el.style.height='44px';
    el.style.height=el.scrollHeight+'px';
  },[input,card]);
  useLayoutEffect(()=>{
    const node=dialog.current!, origin=document.activeElement;
    const page=document.documentElement;
    const viewport=window.visualViewport;
    const resize=()=>{
      // The white dialog stays full size. Only its contents track the keyboard.
      node.style.setProperty('--aic-height', (viewport?.height || window.innerHeight)+'px');
      node.style.setProperty('--aic-top', (viewport?.offsetTop ?? 0)+'px');
    };
    resize();
    node.showModal();
    page.setAttribute('data-aic-open','');
    close.current?.focus({preventScroll:true});
    window.addEventListener('resize',resize);
    viewport?.addEventListener('resize',resize);
    viewport?.addEventListener('scroll',resize);
    return ()=>{
      window.removeEventListener('resize',resize);
      viewport?.removeEventListener('resize',resize);
      viewport?.removeEventListener('scroll',resize);
      page.removeAttribute('data-aic-open');
      node.close();
      if (origin instanceof HTMLElement && origin.isConnected) origin.focus({preventScroll:true});
    };
  },[]);
  useEffect(()=>{
    const node=feed.current;
    if (!node) return;
    if(card==='shown'){
      node.scrollTop=0;
      return;
    }
    const latest=node.querySelector<HTMLElement>('.aic-error,.aic-wait') ||
      node.querySelector<HTMLElement>('.aic-bubble.assistant:last-child');
    if (!latest) {
      node.scrollTop=messages.length?node.scrollHeight:0;
      return;
    }
    // Keep a short question in view when the full reply fits beneath it.
    const question=latest.previousElementSibling;
    const showBoth=question instanceof HTMLElement && question.matches('.aic-bubble.user') &&
      latest.offsetTop+latest.offsetHeight-question.offsetTop+24<=node.clientHeight;
    node.scrollTop=Math.max(0,showBoth ? question.offsetTop-8 : latest.offsetTop-12);
  },[messages,card,error,waiting]);
  async function send(value:string,retry=false) {
    const content=value.trim();
    const current=report.current;
    if (!content || busy.current || !current) return;
    let turn:Turn|null|undefined;
    current.begin();
    busy.current=true;
    const history:Message[]=retry?messages:[...messages.slice(-19),{role:'user',content}];
    if (!messages.length) setTopic(starters.find(([,text])=>content===text)?.[0] || 'AI 상담');
    setMessages(history);
    if (!retry && value === input) setInput('');
    setWaiting(true);setError(null);setSuggestions([]);
    let promptLead=/상담|신청|연락|견적|진단받|비용|기간|진행/.test(content);
    try {
      const result=await post<Reply>('ai-consult',{messages:recent(history),page:pathname,reportNotice,session:current.session});
      if (!result.reply) throw 500;
      turn=result.turn;
      setMessages([...history.slice(-19),{role:'assistant',content:result.reply}]);
      setReportFailed(!turn);
      setSuggestions(result.suggestions || []);
      promptLead ||= result.askLead || history.filter(m=>m.role==='assistant').length>=1;
    } catch (e) {setError(typeof e==='number' && e in failures ? e : 500)}
    finally {
      current.finish(turn);
      busy.current=false;setWaiting(false);
      setOffer(promptLead);
    }
  }
  return createPortal(
    <dialog ref={dialog} className="aic-panel" role="dialog" aria-modal="true" aria-labelledby="aic-title"
      onCancel={e=>{e.preventDefault();onClose()}} onKeyDown={e=>{
        if (e.key!=='Tab') return;
        const items=Array.from(e.currentTarget.querySelectorAll<HTMLElement>('button:enabled,a[href],input:enabled,textarea:enabled'));
        const first=items[0],last=items.at(-1)!;
        if (e.shiftKey && document.activeElement===first) {e.preventDefault();last.focus()}
        if (!e.shiftKey && document.activeElement===last) {e.preventDefault();first.focus()}
      }}>
      <div className="aic-viewport">
        <header>
          <BrandSymbol alt="LS" size={28} />
          <h2 id="aic-title">AI 상담</h2>
          <button className="aic-representative" disabled={waiting} onClick={()=>setCard(card==='shown'?'dismissed':'shown')}>{card==='shown'?'대화로 돌아가기':'대표 상담'}</button>
          <button aria-label="AI 상담 닫기" ref={close} onClick={onClose}><X/></button>
        </header>
        <div className="aic-feed" ref={feed}>
          {card!=='shown' && <>
          {!messages.length && <div className="aic-greeting">
            <div className="aic-welcome">
              <ConsultWave />
              <h3>우리 병의원, 환자가 먼저<br/><span>선택하게 만들려면?</span></h3>
              <p>병원명만 알려주시면 검색 노출부터<br/>홈페이지·AI 전환까지 바로 짚어드립니다.</p>
            </div>
            <div><div className="aic-sub">이렇게 물어보세요<button onClick={()=>setGroup(1-group)}><RefreshCw size={15}/>다른 질문</button></div>
            <div className="aic-start" key={group}>{starters.slice(group*3,group*3+3).map(([label,text],i)=>{
              const Icon=icons[i+group*3];
              return <button key={label} onClick={()=>{setInput(text);editor.current?.focus()}}><Icon size={20}/>{text}<ArrowUpLeft size={17}/></button>;
            })}</div></div>
          </div>}
          <div aria-live="polite">{messages.map((m,i)=>
            <div key={i} className={'aic-bubble '+m.role}>
              {m.role==='assistant' ? <AssistantReply text={m.content}/> : m.content}
            </div>
          )}</div>
          {waiting && <Waiting/>}
          {reportFailed && <p role="status">담당자에게 대화를 전달하지 못했습니다. 회신이 필요하면 상담을 신청해 주세요.</p>}
          {error!==null && <div role="alert" className="aic-error">{failures[error]}
            {error===500 && <button onClick={()=>send(messages.at(-1)!.content,true)}>다시 시도</button>}
            {(error===429||error===503) && <ContactLinks/>}</div>}
          <div className="aic-chips">{suggestions.map((s,i)=><button key={i} disabled={waiting} onClick={()=>send(s)}>{s}</button>)}</div>
          {offer && !waiting && <button className="aic-follow" onClick={()=>setCard('shown')}>석현이 대표에게 상담 신청</button>}
          </>}
          {card==='shown' && <div><ContactLinks/><LeadCard draft={leadDraft} topic={topic} history={messages} dismiss={()=>setCard('dismissed')}/></div>}
        </div>
        {card!=='shown' && <form className="aic-compose"
          onClick={e=>{if(e.target===e.currentTarget)editor.current?.focus()}}
          onSubmit={e=>{e.preventDefault();send(input)}}>
          <textarea ref={editor} rows={1} aria-label="병원명 또는 상담 질문"
            placeholder={messages.length ? '이어서 질문해 주세요' : '병원명이나 질문을 입력하세요'} maxLength={1500} value={input}
            disabled={waiting} onChange={e=>setInput(e.target.value)}
            onKeyDown={e=>{
              if(e.key==='Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode!==229){
                e.preventDefault(); send(input);
              }
            }}/>
          <button aria-label="질문 보내기" disabled={waiting||!input.trim()}>{waiting?<LoaderCircle/>:<ArrowUp/>}</button>
        </form>}
      </div>
    </dialog>,
    document.body
  );
}
