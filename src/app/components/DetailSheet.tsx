import { observeReveals } from './experience/scrollReveal';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type MouseEvent } from 'react';
import { BrowserRouter, MemoryRouter, useLocation, useNavigate } from 'react-router';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { DirectContact } from './DirectContact';
import { medicalMarketingPaths } from '../data/siteNavigation';
import { useExperience } from './experience/ExperienceProvider';
import { DraftCache, InDetailSheet, type InquiryDraft } from './SheetContext';

const sectionNames: Record<string,string> = {
  '/marketing':'병의원 홍보대행', '/website':'AI 최적화 홈페이지 제작', '/healthcare':'병원 컨설팅',
  '/projects':'병원 프로젝트', '/about':'대표 소개', '/contact':'상담 문의', '/patients':'환자·보호자 안내',
  '/insights':'암 리포트', '/ax':'AX 개발 사례', '/ax/medical':'의료 AX', '/ax/cases':'산업별 AX',
  '/clinic':'병의원 무료 온라인 진단', '/':'LS AX 컨설팅'
};
const offers = {
  diagnosis: ['병원컨설팅 문의','병원에 필요한 컨설팅을 함께 검토합니다.'],
  marketing: ['홍보대행 문의','환자에게 전하고 싶은 병원 이야기를 들려주세요.'],
  website: ['홈페이지 제작 문의','우리 병원에 필요한 화면과 기능을 상담하세요.'],
  happycare: ['해피케어 시연 문의','병원 업무에 맞춰 시연할 내용을 알려주세요.'],
  'free-diagnosis': ['무료 온라인 진단 받기','병의원 공개 정보만으로 진단합니다.'],
  '기업 AX': ['기업 AX 문의','자동화하고 싶은 업무를 알려주세요.']
};
type Topic = keyof typeof offers;
type Entry = { path:string; topic: Topic };
function topicFor(url:URL, previous:Topic = 'diagnosis'):Topic {
  if (url.pathname === '/clinic') return 'free-diagnosis';
  if (url.pathname === '/website' || ['#beautiful','#onco-plus','#ai-website'].includes(url.hash)) return 'website';
  if (url.pathname === '/marketing' || ['#campaign-career','#communication','#baekse','#seoul-healing'].includes(url.hash)) return 'marketing';
  if (url.pathname === '/ax/cases' || url.pathname.startsWith('/reports/business/')) return '기업 AX';
  if (url.pathname.startsWith('/ax') || url.pathname.startsWith('/reports/hospital-ax/')) return 'happycare';
  if (url.pathname === '/healthcare') return 'diagnosis';
  return previous;
}
function internalPath(url:URL) {
  return url.origin === window.location.origin &&
    (medicalMarketingPaths.includes(url.pathname) ||
     /^\/(reports?|disease|research|insights)\//.test(url.pathname) ||
     ['/research','/strategy','/execution','/experience','/services','/business','/consultation'].includes(url.pathname)) &&
    !/\.(?!html$)[a-z\d]+$/i.test(url.pathname);
}

function linkTarget(event:MouseEvent, current:URL) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
  if (!link || link.hasAttribute('download') || (link.getAttribute('target') || '_self') !== '_self') return;
  const href = link.getAttribute('href');
  if (!href || href === '#' || href === '#main-content') return;
  const url = new URL(href,current);
  if (!internalPath(url)) return;
  return url;
}

// The base route keeps its URL, filters, focus and scroll position. One history
// entry lets the browser's Back gesture dismiss the entire reading session.
function Base({children, display}: {children:ReactNode; display:(entry:Entry|null)=>void}) {
  const location = useLocation();
  const navigate = useNavigate();
  useLayoutEffect(() => {
    const entry = location.state?.lsDetail;
    display(entry && typeof entry.path === 'string' && internalPath(new URL(entry.path,window.location.href))
      && Object.hasOwn(offers,entry.topic) ? entry : null);
  }, [location.key, display]);
  function open(event:MouseEvent) {
    if (location.pathname.startsWith('/admin')) return;
    const base = new URL(window.location.href);
    const url = linkTarget(event,base);
    if (!url || (url.pathname === base.pathname && url.search === base.search)) return;
    event.preventDefault();
    const entry:Entry = {path:url.pathname+url.search+url.hash,topic:topicFor(url,topicFor(base))};
    navigate(base.pathname+base.search+base.hash, {state:{...location.state,lsDetail:entry},preventScrollReset:true});
  }
  return <div style={{display:'contents'}} onClickCapture={open}>{children}</div>;
}

export function DetailNavigation({children, page}: {children:ReactNode; page:ReactNode}) {
  const [entry, display] = useState<Entry|null>(null);
  const draft = useRef<InquiryDraft>({organization:'',contact:'',tasks:{}});
  return <DraftCache.Provider value={draft}>
    <BrowserRouter><Base display={display}>{children}</Base></BrowserRouter>
    {entry && <InDetailSheet.Provider value={true}>
      <Sheet key={entry.path} initial={entry}>{page}</Sheet>
    </InDetailSheet.Provider>}
  </DraftCache.Provider>;
}

function scrollToSection(root:HTMLElement,hash:string) {
  if (!hash) {root.scrollTop=0;return true;}
  let id;
  try {id = decodeURIComponent(hash.slice(1));} catch {return false;}
  const target = root.querySelector<HTMLElement>('#'+CSS.escape(id));
  if (!target) return false;
  root.scrollTop += target.getBoundingClientRect().top - root.getBoundingClientRect().top - 16;
  return true;
}

function SheetPage({children,active,entry,open}:{
  children:ReactNode; active:boolean; entry:Entry; open:(item:Entry)=>void;
}) {
  const location = useLocation();
  const { pathname,hash } = location;
  const body = useRef<HTMLDivElement>(null);
  const current = new URL(pathname+location.search+hash, window.location.origin);
  const [cta, hint] = offers[entry.topic];
  const standalone = pathname.endsWith('.html');
  const {paused} = useExperience();
  useEffect(()=>{
    if(active && !paused && !standalone && body.current) return observeReveals(body.current);
  },[active,paused,standalone]);
  const contact = pathname === '/contact';
  const patient = pathname === '/patients';
  // The parent opens the dialog in a layout effect. Measure anchors after it has a layout.
  useEffect(() => {
    const root = body.current!;
    if (!hash || standalone) return;
    const jump = () => scrollToSection(root, hash);
    if (jump()) return;
    const observer = new MutationObserver(()=>{ if (jump()) observer.disconnect(); });
    observer.observe(root,{childList:true,subtree:true});
    return ()=>observer.disconnect();
  },[pathname,hash,standalone]);

  function follow(url:URL) {
    if (url.pathname === pathname && url.search === location.search && !standalone) {
      scrollToSection(body.current!,url.hash);
      return;
    }
    open({path:url.pathname+url.search+url.hash,topic:topicFor(url,entry.topic)});
  }
  function capture(event:MouseEvent) {
    const url = linkTarget(event,current);
    if (!url) return;
    event.preventDefault();
    follow(url);
  }
  return <div className="ls-sheet-page" hidden={!active} onClickCapture={capture}>
    <div className={'ls-sheet-body'+(standalone?' ls-sheet-document':'')} ref={body} tabIndex={0}
      role="region" aria-label={sectionNames[pathname] || '리포트 본문'}>
      {standalone ? <iframe title="리포트 본문" src={entry.path} onLoad={event=>{
        const doc=event.currentTarget.contentDocument;
        doc?.addEventListener('click',e=>{
          const link = (e.target as Element)?.closest('a[href]');
          if (!link || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey ||
            link.hasAttribute('download') || link.getAttribute('target') === '_blank') return;
          const url=new URL(link.getAttribute('href')!,current);
          if (!internalPath(url) || url.pathname === current.pathname) return;
          e.preventDefault();follow(url);
        });
      }}/> : children}
    </div>
    {patient && <div className="ls-sheet-cta patient-consulting">
      <DirectContact label="컨설팅 문의" />
    </div>}
    {!contact && !patient && <div className="ls-sheet-cta">
      <p>{hint}</p>
      <DirectContact />
      <a href={'/contact?topic='+encodeURIComponent(entry.topic)}>{cta}<ArrowRight size={18} aria-hidden="true"/></a>
    </div>}
  </div>;
}

function Sheet({initial,children}:{initial:Entry;children:ReactNode}) {
  const [pages,setPages]=useState([initial]);
  const sheet=useRef<HTMLDialogElement>(null);
  const close=useRef<HTMLButtonElement>(null);
  const {paused}=useExperience();
  const startY=useRef<number|null>(null);
  const current=pages[pages.length-1];
  const path=new URL(current.path,window.location.origin).pathname;
  const dismiss=()=>window.history.back();
  const previous=()=>setPages(list=>list.slice(0,-1));
  const open=(item:Entry)=>setPages(list=>{
    const index=list.findIndex(p=>p.path===item.path);
    return index>=0 ? list.slice(0,index+1) : [...list,item];
  });

  useLayoutEffect(()=>{
    const dialog=sheet.current!;
    const html=document.documentElement;
    const overflow=html.style.overflow;
    const returnTo=document.activeElement;
    html.style.overflow='hidden';
    dialog.showModal();
    return ()=>{
      dialog.close();
      html.style.overflow=overflow;
      if (returnTo instanceof HTMLElement && returnTo.isConnected) returnTo.focus({preventScroll:true});
    };
  },[]);
  useLayoutEffect(()=>{ close.current?.focus({preventScroll:true}); },[current]);
  return <dialog ref={sheet} className="ls-sheet" aria-labelledby="ls-sheet-heading"
    data-motion={paused?'off':'on'} onCancel={event=>{
      if (event.target !== event.currentTarget) return;
      event.preventDefault();
      if(pages.length>1) previous(); else dismiss();
    }} onClick={event=>{
      if (event.target !== event.currentTarget) return;
      const r=event.currentTarget.getBoundingClientRect();
      if (event.clientY<r.top || event.clientX<r.left || event.clientX>r.right) dismiss();
    }}>
    <div className="ls-sheet-handle" aria-hidden="true"
      onPointerDown={e=>{startY.current=e.clientY; e.currentTarget.setPointerCapture(e.pointerId);}}
      onPointerUp={e=>{if(startY.current!==null && e.clientY-startY.current>48) dismiss(); startY.current=null;}}
      onPointerCancel={()=>{startY.current=null;}}/>
    <div className="ls-sheet-bar">
      {pages.length>1 && <button type="button" onClick={previous} aria-label="이전 내용 보기"><ArrowLeft size={22}/></button>}
      <h2 id="ls-sheet-heading">{sectionNames[path] || '리포트'}</h2>
      <button type="button" ref={close} aria-label="상세 화면 닫기" onClick={dismiss}><X size={23}/></button>
    </div>
    {pages.map((entry,index)=><MemoryRouter key={entry.path} initialEntries={[entry.path]}>
      <SheetPage active={index===pages.length-1} entry={entry} open={open}>{children}</SheetPage>
    </MemoryRouter>)}
  </dialog>;
}
