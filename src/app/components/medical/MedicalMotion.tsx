import { observeReveals } from '../experience/scrollReveal';
import { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { Pause, Play } from 'lucide-react';
import { medicalMarketingPaths } from '../../data/siteNavigation';
import { useExperience } from '../experience/ExperienceProvider';
import './medical-motion.css';

const photos = '.hospital-career-photo img,.med-featured-image img,.med-service-photo img,.med-project-image img,.med-portrait img,.ed-hospital-photo img';

/** Prepare the queue before paint, without changing layout or scroll position. */
export function MedicalMotion() {
  const { pathname } = useLocation();
  const { paused, toggle } = useExperience();
  const reading = useRef<HTMLDivElement>(null);
  const marketing = medicalMarketingPaths.includes(pathname);
  useLayoutEffect(() => {
    if (pathname.startsWith('/admin')) return;
    const main = document.querySelector('main');
    if (!main) return;
    if (paused || !('IntersectionObserver' in window)) {
      main.dataset.axReady='true';
      return;
    }
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const small = matchMedia('(max-width:767px), (pointer:coarse)');
    const disconnect=observeReveals(main);
    const photoSet = new Set<HTMLElement>();
    const activePhotos = new Set<HTMLElement>();
    let raf = 0;
    let scanFrame = 0;
    const allowed = () => !reduced.matches && !document.hidden;
    const paint = () => {
      raf = 0;
      if (!allowed()) return;
      const max = document.documentElement.scrollHeight - innerHeight;
      if (reading.current) reading.current.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      // Read all geometry before writing, and never maintain an idle animation loop.
      const positions = [...activePhotos].map(el => {
        const rect = el.parentElement!.getBoundingClientRect();
        return [el, Math.max(-1, Math.min(1, (rect.top + rect.height / 2 - innerHeight / 2) / innerHeight))] as const;
      });
      positions.forEach(([el, position]) => el.style.setProperty('--ls-photo-y', `${position * (small.matches ? -1.5 : -3)}%`));
    };
    const schedule = () => { if (!raf && allowed()) raf = requestAnimationFrame(paint); };
    const photoObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => { const el = entry.target as HTMLElement; entry.isIntersecting ? activePhotos.add(el) : activePhotos.delete(el); });
      schedule();
    });
    const scan = () => {
      scanFrame = 0;
      if (marketing) main.querySelectorAll<HTMLElement>(photos).forEach(el => {
        if (photoSet.has(el)) return;
        photoSet.add(el); el.classList.add('ls-scroll-photo'); photoObserver.observe(el);
      });
      for (const el of photoSet) if (!el.isConnected) { photoObserver.unobserve(el); photoSet.delete(el); activePhotos.delete(el); }
    };
    const mutation = new MutationObserver(() => { if (!scanFrame) scanFrame = requestAnimationFrame(scan); });
    mutation.observe(main, { childList:true, subtree:true });
    const visibility = () => {
      if(document.hidden){cancelAnimationFrame(raf);raf=0;}
      else schedule();
    };
    scan(); schedule();
    window.addEventListener('scroll', schedule, { passive:true });
    window.addEventListener('resize', schedule);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      disconnect?.(); photoObserver.disconnect(); mutation.disconnect();
      cancelAnimationFrame(raf); cancelAnimationFrame(scanFrame);
      photoSet.forEach(el => { el.classList.remove('ls-scroll-photo'); el.style.removeProperty('--ls-photo-y'); });
      window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule);
    };
  }, [pathname, paused, marketing]);
  if (!medicalMarketingPaths.includes(pathname)) return null;
  return <>
    <div className="ls-scroll-progress" ref={reading} aria-hidden="true" />
    <button type="button" className="ls-motion-toggle" onClick={toggle} aria-pressed={paused} aria-label={paused ? '페이지 모션 재생' : '페이지 모션 일시정지'}>
      {paused ? <Play size={15} aria-hidden="true"/> : <Pause size={15} aria-hidden="true"/>}<span>{paused ? '모션 재생' : '모션 정지'}</span>
    </button>
  </>;
}
