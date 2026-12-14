import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Menu, X, ArrowUpRight, HeartPulse, FolderOpen, Megaphone, PanelsTopLeft } from 'lucide-react';
import { DirectContact } from './DirectContact';
import { mainNavigation } from '../data/siteNavigation';
const AiConsultantWidget = lazy(() => import('./ai-consultant/AiConsultantWidget').then(m => ({ default: m.AiConsultantWidget })));
export function BrandLogo({ onClick, lazy }: { onClick?: () => void; lazy?:boolean } = {}) {
  return <Link to="/" className="med-logo" aria-label="LS AX 컨설팅 홈" onClick={onClick}><span className="med-logo-mark med-logo-image"><img loading={lazy ? "lazy" : "eager"} src="/images/brand-v1/ls-user-logo-20261027.png" width="527" height="478" alt="" aria-hidden="true" /></span><span className="med-logo-text"><strong>LS AX 컨설팅</strong><small aria-hidden="true">HEALTHCARE CONSULTING & AX</small></span></Link>;
}
export function Header() {
  const location = useLocation();
  const patientGuide = location.pathname === '/patients';
  const [consultOpen, setConsultOpen] = useState(false);
  const canConsult = !patientGuide && !location.pathname.startsWith('/admin');
  const startConsult = canConsult ? () => setConsultOpen(true) : undefined;
  useEffect(() => setConsultOpen(false), [location.pathname]);
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const mobileTrigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const active = (path: string) => {
    if (path === '/insights') return ['/insights', '/research', '/report', '/disease', '/patients'].some(prefix => location.pathname === prefix || location.pathname.startsWith(prefix + '/'));
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };
  useEffect(() => setOpen(false), [location.pathname, location.search, location.hash]);
  useEffect(() => {
    if (!open) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    close.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        return;
      }
      if (e.key !== 'Tab') return;
      const focusable = Array.from(dialog.current?.querySelectorAll<HTMLElement>('a[href],button:not([disabled])') || []);
      const first = focusable[0],
        last = focusable.at(-1);
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    const resize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };
    document.addEventListener('keydown', key);
    window.addEventListener('resize', resize);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', key);
      window.removeEventListener('resize', resize);
      (window.innerWidth <= 767 ? mobileTrigger : trigger).current?.focus({preventScroll:true});
    };
  }, [open]);
  const shortcuts = [
    {path:'/healthcare', icon:HeartPulse}, {path:'/marketing', icon:Megaphone},
    {path:'/website', icon:PanelsTopLeft}, {path:'/projects', icon:FolderOpen}
  ];
  const currentInMenu = mainNavigation.find(item => active(item.path) && !shortcuts.some(n => n.path === item.path));
  const menuLinks = mainNavigation.map(n => (
    <Link key={n.path} to={n.path} onClick={() => setOpen(false)}
      aria-current={active(n.path) ? 'page' : undefined}>{n.label}</Link>
  ));
  return <>
    <a className="med-skip" href="#main-content">본문으로 바로가기</a>
    <header className="med-header">
      <div className="med-wrap med-header-inner">
        <BrandLogo />
        <nav className="med-desktop-nav" aria-label="주 메뉴">{menuLinks}</nav>
        <a className="med-happylife-link patient-home-link" href="https://happylifecare.kr/" target="_blank" rel="noopener noreferrer" aria-label="해피라이프케어 새 창에서 열기"><span>해피라이프케어</span><ArrowUpRight size={14} aria-hidden="true"/></a>
        <DirectContact onConsult={startConsult} label={patientGuide ? '컨설팅 문의' : '전화 문의'} />
        <button ref={trigger} className="med-menu-button" aria-label="메뉴 열기" aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(true)}><Menu size={25} /></button>
      </div>
    </header>
    {!open && !location.pathname.startsWith('/admin') && <div className="fixed-inquiry">
      <DirectContact onConsult={startConsult} label={patientGuide ? '컨설팅 문의' : '전화 문의'} />
    </div>}
    {canConsult && <Suspense fallback={null}>
      <AiConsultantWidget open={consultOpen} onClose={() => setConsultOpen(false)} />
    </Suspense>}
    <nav className="med-mobile-tabbar" aria-label="모바일 주 메뉴">
      {shortcuts.map(({path,icon:Icon}) => (
        <Link key={path} to={path} aria-current={active(path) ? 'page' : undefined}>
          <Icon size={23} strokeWidth={1.95} aria-hidden="true"/>
          <span>{mainNavigation.find(n => n.path === path)?.label}</span>
        </Link>
      ))}
      <button ref={mobileTrigger} type="button" aria-label="전체 메뉴 열기" aria-expanded={open}
        data-current={currentInMenu?.label} aria-description={currentInMenu && '현재 메뉴 ' + currentInMenu.label}
        aria-controls="mobile-navigation" onClick={() => setOpen(true)}>
        <Menu size={23} aria-hidden="true"/>전체
      </button>
    </nav>
    {open && <div className="med-header med-mobile-menu" id="mobile-navigation" ref={dialog}
      role="dialog" aria-modal="true" aria-label="사이트 메뉴">
      <div className="med-mobile-menu-top">
        <BrandLogo onClick={() => setOpen(false)} />
        <button ref={close} className="med-menu-button" aria-label="메뉴 닫기" onClick={() => setOpen(false)}><X size={26} /></button>
      </div>
      <DirectContact />
      <nav aria-label="전체 메뉴">{menuLinks}</nav>
      <Link to="/contact" className="med-button" onClick={() => setOpen(false)}>병원 컨설팅 상담<ArrowUpRight size={18} /></Link>
      <Link className="patient-menu-link" to="/patients" onClick={() => setOpen(false)}>환자·보호자 안내 · 해피라이프케어<ArrowUpRight size={16}/></Link>
    </div>}
  </>;
}
