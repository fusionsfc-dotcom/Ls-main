import { type Scene, typeHeading, drawButton, drawFrame } from './designMotion';
// Observe the untransformed target. Content stays readable without script and during fast scrolling.
const metric = '.nums>div,.med-stats>div,.consultant-experience>div';
const homeParts = [
  '.intro h1,.intro p,.intro .pill,.film-frame',
  '.work h2,.work .sectionhead .actions,.project .art,.project b,.project small,.work .all-work',
  '.duo figure,.duo .over,.duo h2,.duo .choice',
  '.founder-photo,#founder>.over,#founder h2,#founder>p,.nums>div,#founder>.link',
  '#diagnosis .wrap>h2,#diagnosis .wrap>p,#diagnosis .pill',
].join(',');
// Traverse by content instead of maintaining a route-specific allowlist.
// Keep the words, label and icon of a single control together.
const unit = [
  'h1,h2,h3,h4,h5,h6,p,li,dt,dd,blockquote,pre,table,figure,picture,video,iframe,details,summary',
  'a,button,label,select,input,textarea,legend,output,[role=button],[role=tab],[role=status]',
  '.progress-track,.track:has(> #progress-fill)',
  '.med-report-card,.med-lab-toolbar,.med-filters,.med-anchor-nav,.offer-cost,.med-ax-nav',
  '.direct-contact,.med-project-kicker,.ax-screen,.pvm-network,.med-stats>div,.consultant-experience>div',
].join(',');
const omit = 'script,style,noscript,link,meta,template,[hidden],.ax-effect,.aic-panel,dialog';

function collect(container: HTMLElement, add: (el: HTMLElement) => void, shell: (el: HTMLElement) => void) {
  function visit(el: HTMLElement) {
    if (el.matches(omit)) return;
    const children = Array.from(el.children).filter(
      (child): child is HTMLElement => child instanceof HTMLElement && !child.matches(omit),
    );
    const text = Array.from(el.childNodes).some(
      (n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim(),
    );
    if (
      el.matches(unit) ||
      text ||
      !children.length ||
      Array.from(el.children).some((child) => child instanceof SVGElement)
    ) {
      add(el);
      return;
    }
    shell(el);
    children.forEach(visit);
  }
  for (const el of container.children) if (el instanceof HTMLElement) visit(el);
}

// Paint a newly opened surface with its first child, never while the pointer
// is still approaching. A fade avoids clipping sticky content in long reports.
function paintSurfaces(parents: HTMLElement[], scene: Scene): Scene {
  const surfaces = parents.filter((el) => {
    const style = getComputedStyle(el);
    return style.backgroundImage !== 'none' || style.backgroundColor !== 'rgba(0, 0, 0, 0)' ||
      style.boxShadow !== 'none' || [style.borderTopWidth, style.borderBottomWidth,
        style.borderLeftWidth, style.borderRightWidth].some((w) => parseFloat(w) > 0);
  });
  if (!surfaces.length) return scene;
  // A clip on a parent would make its children leave the intersection observer
  // and cancel their animation as soon as the parent starts painting.
  const mask = {
    maskImage: 'linear-gradient(black 46%, transparent 54%)',
    maskSize: '100% 240%',
    maskRepeat: 'no-repeat',
  };
  const fills = surfaces.map((el) => {
    const fade = !CSS.supports('mask-image', mask.maskImage) ||
      el.offsetHeight > innerHeight * 1.5 || el.matches('header,footer');
    const frames = fade
      ? [{ opacity: 0 }, { opacity: 1 }]
      : [{ ...mask, maskPosition: '0% 100%' }, { ...mask, maskPosition: '0% 0%' }];
    return el.animate(frames, {
      duration: fade ? 230 : 340, delay: scene.paintDelay ?? 0,
      easing: 'cubic-bezier(.32,0,.15,1)', fill: 'backwards',
    });
  });
  return {
    paintDelay: scene.paintDelay,
    finished: Promise.allSettled([scene.finished, ...fills.map((fill) => fill.finished)]),
    stop() {
      fills.forEach((fill) => fill.cancel());
      scene.stop();
    },
  };
}

function play(el: HTMLElement): Scene {
  // Each scene finishes before the next begins, including the cursor leaving the frame.
  const title = el.matches('h1,h2,.project b') && !el.closest('.med-footer') ? el : null;
  const photo =
    '.film-frame,.founder-photo,.duo figure,.project .art,.offer-photo,.med-project-image,.med-service-photo,.hospital-career-photo,.ed-hospital-photo';
  const image = el.matches(photo) ? el : el.querySelector<HTMLElement>(photo);
  const button = el.matches(
    '.intro .pill,.all-work,#founder>.link,#diagnosis .pill,.med-button,.offer-estimate,.offer-jump',
  )
    ? el
    : null;
  const scene = title
    ? typeHeading(title)
    : image
      ? drawFrame(image)
      : button
        ? drawButton(button)
        : undefined;
  if (scene) return image && image !== el ? paintSurfaces([el], scene) : scene;
  const logo = el.matches('.ax-brand');
  const open =
    logo ||
    el.matches(
      'p,.ax-header nav,.project small,.med-mobile-tabbar,.med-desktop-nav,.ls-sheet-cta,figure,table,img',
    );
  const start = open
    ? { clipPath: logo ? 'inset(0 100% 0 0)' : 'inset(0 0 100% 0 round 12px)' }
    : { opacity: 0, transform: el.matches(metric) ? 'scale(.83)' : 'translateY(14px)' };
  const end = open ? { clipPath: 'inset(0 0 0 0)' } : { opacity: 1, transform: 'none' };
  const anim = el.animate([start, end], {
    duration: logo
      ? 345
      : el.matches('.intro p')
        ? 265
        : el.closest('.med-footer')
          ? 95
          : el.matches('p')
            ? 190
            : 155,
    easing: 'cubic-bezier(.2,.72,.24,1)',
  });
  return { stop: () => anim.cancel(), finished: anim.finished };
}

export function observeReveals(root: HTMLElement, onHeroReady?: () => void) {
  const home = !!onHeroReady;
  const sheet = root.classList.contains('ls-sheet-body');
  const standalone = root === document.body;
  const base = !sheet && !standalone;
  const returning = sheet && root.hasAttribute('data-ax-ready');
  root.dataset.axReady = 'true';
  if (returning) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || !('IntersectionObserver' in window) || !Element.prototype.getAnimations) {
    onHeroReady?.();
    return;
  }
  const header = base
    ? document.querySelector<HTMLElement>('.ax-header,.med-header:not(.med-mobile-menu)')
    : null;
  const tabs = base ? document.querySelector<HTMLElement>('.med-mobile-tabbar') : null;
  const footer = base ? document.querySelector<HTMLElement>('.med-footer') : null;
  const bar = sheet ? root.closest('dialog')?.querySelector<HTMLElement>('.ls-sheet-bar h2') : null;
  const cta = sheet
    ? root.parentElement?.querySelector<HTMLElement>('.ls-sheet-cta')
    : document.querySelector<HTMLElement>('.fixed-inquiry');
  const shells = new Set<HTMLElement>();
  const shown = new WeakSet<HTMLElement>();
  const chrome = new Set([bar, tabs, cta]);
  function openShell(el: HTMLElement) {
    const opened: HTMLElement[] = [];
    el.removeAttribute('data-ax-wait');
    for (let p = el.parentElement; p && p !== root; p = p.parentElement) {
      if (shells.delete(p)) {
        p.removeAttribute('data-ax-shell');
        opened.push(p);
      }
      shown.add(p);
    }
    return opened;
  }
  const seen = new WeakSet<HTMLElement>();
  const waiting = new Set<HTMLElement>();
  const visible = new Set<HTMLElement>();
  let current: { el: HTMLElement; scene: Scene } | undefined;
  let disposed = false,
    frame = 0;
  let ready = onHeroReady;
  function finishHero() {
    ready?.();
    ready = undefined;
  }
  function skip(el: HTMLElement) {
    waiting.delete(el);
    visible.delete(el);
    openShell(el);
    observer.unobserve(el);
    if (current?.el === el) {
      current.scene.stop();
      current = undefined;
    }
    if (el.matches('.film-frame')) finishHero();
  }
  function schedule() {
    if (!disposed && !frame) frame = requestAnimationFrame(next);
  }
  function next() {
    frame = 0;
    if (disposed || document.hidden || current) return;
    if (
      sheet &&
      root
        .closest('dialog')
        ?.getAnimations()
        .some((a) => a.playState === 'running')
    ) {
      schedule();
      return;
    }
    const list = [...waiting].filter((el) => visible.has(el));
    // Use actual page order on mobile where the portrait precedes the biography.
    const rank = (el: HTMLElement) =>
      header?.contains(el) || el === bar ? 0 : el.closest('.hero') ? 1 : chrome.has(el) ? (home ? 2 : 4) : 3;
    const rows = list.map((el) => ({ el, rect: el.getBoundingClientRect(), rank: rank(el) }));
    rows.sort((a, b) => a.rank - b.rank || (a.rank === 3 ? a.rect.top - b.rect.top : 0));
    for (const { el, rect, rank } of rows) {
      if (
        !el.offsetWidth ||
        !el.isConnected ||
        (rank === 3 && rect.bottom < (sheet ? root.getBoundingClientRect().top : 64)) ||
        el.contains(document.activeElement)
      ) {
        skip(el);
        continue;
      }
      waiting.delete(el);
      const parents = openShell(el);
      const scene = paintSurfaces(parents, play(el));
      current = { el, scene };
      const done = () => {
        if (current?.scene !== scene) return;
        skip(el);
        schedule();
      };
      scene.finished.then(done, done);
      return;
    }
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const el = e.target as HTMLElement;
        if (e.isIntersecting && (e.intersectionRatio >= 0.12 || e.intersectionRect.height > 120)) {
          visible.add(el);
        } else if (!e.isIntersecting) {
          visible.delete(el);
          if (current?.el === el || e.boundingClientRect.bottom <= 0) skip(el);
        }
      }
      schedule();
    },
    {
      root: sheet ? root : null,
      rootMargin: tabs?.offsetWidth ? '0px 0px -78px' : '0px',
      threshold: [0, 0.12],
    },
  );
  function add(el: HTMLElement) {
    if (seen.has(el) || !el.offsetWidth || el.closest('.aic-panel,[role="dialog"]:not(.ls-sheet)')) return;
    seen.add(el);
    waiting.add(el);
    // A fixed bar cannot intersect the reduced viewport used for page content.
    if (chrome.has(el) || header?.contains(el)) visible.add(el);
    else observer.observe(el);
    el.dataset.axWait = '';
  }
  function shell(el: HTMLElement) {
    if (shown.has(el) || shells.has(el) || !el.getClientRects().length || el.contains(document.activeElement))
      return;
    el.dataset.axShell = '';
    shells.add(el);
  }
  function scan() {
    if (home) {
      root.querySelectorAll<HTMLElement>('#services,#diagnosis,.nums').forEach(shell);
      root.querySelectorAll<HTMLElement>(homeParts).forEach(add);
    } else collect(root, add, shell);
    for (const el of waiting) if (!el.isConnected) skip(el);
    for (const el of shells) if (!el.isConnected) shells.delete(el);
  }
  function revealNow() {
    if (current) skip(current.el);
    for (const el of visible) skip(el);
    if (tabs) skip(tabs);
    finishHero();
  }
  function focus(e: Event) {
    const target = e.target;
    if (!(target instanceof Element)) return;
    if (sheet && !root.contains(target)) return;
    if (!sheet && target.closest('dialog')) return;
    if (target.closest('[data-ax-wait]') || current?.el.contains(target) || target.closest('a,button'))
      revealNow();
  }
  function photo(e: Event) {
    const el = e.target;
    if (!(el instanceof HTMLElement) || !el.matches('.duo figure')) return;
    revealNow();
    seen.delete(el);
    add(el);
  }
  const changes = new MutationObserver((records) => {
    if (
      records.some((r) => Array.from(r.addedNodes).some((n) => n instanceof HTMLElement && !n.matches(omit)))
    )
      scan();
  });
  // Keep fixed navigation available if the visitor scrolls past the opening.
  function seek() {
    if ((sheet ? root.scrollTop : window.scrollY) < 70) return;
    if (tabs) skip(tabs);
    if (cta) skip(cta);
    if (bar) skip(bar);
    if (current && (header?.contains(current.el) || current.el.closest('.hero'))) skip(current.el);
    for (const el of waiting) if (header?.contains(el) || el.closest('.hero')) skip(el);
    schedule();
    (sheet ? root : window).removeEventListener('scroll', seek);
  }
  function stop() {
    disposed = true;
    observer.disconnect();
    changes.disconnect();
    cancelAnimationFrame(frame);
    if (current) skip(current.el);
    for (const el of waiting) skip(el);
    for (const el of shells) el.removeAttribute('data-ax-shell');
    shells.clear();
    root.removeEventListener('ax:photo', photo);
    document.removeEventListener('focusin', focus);
    document.removeEventListener('click', focus);
    document.removeEventListener('visibilitychange', schedule);
    window.removeEventListener('beforeprint', stop);
    (sheet ? root : window).removeEventListener('scroll', seek);
    motion.removeEventListener('change', stop);
  }
  if (!home) changes.observe(root, { childList: true, subtree: true });
  if (header) {
    shell(header);
    header
      .querySelectorAll<HTMLElement>(
        '.ax-brand,nav,.actions,.med-happylife-link,.direct-contact,.med-menu-button',
      )
      .forEach(add);
  }
  if (bar) add(bar);
  if (footer) {
    shell(footer);
    collect(footer, add, shell);
  }
  scan();
  if (tabs) add(tabs);
  if (cta) add(cta);
  if (header || bar) schedule();
  if (!standalone) (sheet ? root : window).addEventListener('scroll', seek, { passive: true });
  motion.addEventListener('change', stop);
  document.addEventListener('focusin', focus);
  document.addEventListener('click', focus);
  document.addEventListener('visibilitychange', schedule);
  root.addEventListener('ax:photo', photo);
  window.addEventListener('beforeprint', stop);
  return stop;
}
