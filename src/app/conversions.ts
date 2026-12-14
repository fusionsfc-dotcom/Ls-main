type EventName = 'free_diagnosis_click' | 'free_diagnosis_submit_success' | 'jeju_landing_view'
  | 'cta_click' | 'contact_submit_success' | 'jeju_package_click' | 'newsletter_submit';

let domain = '';
export function enableConversions(site:string) {
  if (!site) return;
  domain = site;
  document.addEventListener('click',trackAction,true);
}

// Only fixed labels are accepted. Never forward the browser URL, query, referrer or form values.
export function track(name:EventName, props:Record<string,string> = {}) {
  if (!domain || typeof window === 'undefined') return;
  void fetch('https://plausible.io/api/event', {
    method:'POST', headers:{'Content-Type':'text/plain'}, credentials:'omit',
    referrerPolicy:'no-referrer', keepalive:true,
    body:JSON.stringify({domain,name,url:'https://'+domain+(name === 'jeju_landing_view' ? '/jeju' : '/'),props})
  }).catch(()=>{ /* Metrics must never block a submission. */ });
}

export function trackAction(event:MouseEvent) {
  const link = event.target instanceof Element && event.target.closest('a');
  if (!link) return;
  const location = link.closest('.cover-stage') ? 'home_hero'
    : link.closest('.clinic-audiences') ? 'audience'
    : link.closest('.med-contact-band') ? 'bottom'
    : link.closest('.jeju-service .med-page-hero') ? 'jeju_hero'
    : link.closest('.jeju-service') ? 'jeju_body'
    : link.closest('.med-header,.fixed-inquiry') ? 'header' : 'content';
  const href = link.getAttribute('href') || '';
  const destination = href === '#diagnosis' || href === '/contact?topic=free-diagnosis' ? 'free_diagnosis'
    : href.startsWith('tel:') ? 'phone' : href.startsWith('sms:') ? 'sms'
    : href.startsWith('/contact') ? 'contact' : href === '/jeju' ? 'jeju'
    : href === '#package' ? 'packages' : '';
  if (!destination) return;
  if (destination === 'free_diagnosis') track('free_diagnosis_click',{location});
  const tier = link.closest('[data-package]')?.getAttribute('data-package');
  if (tier && ['스타트','스탠다드','프리미엄'].includes(tier)) track('jeju_package_click',{package:tier});
  track('cta_click',{location,destination});
}
