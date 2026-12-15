type EventName = 'free_diagnosis_click' | 'free_diagnosis_submit_success' | 'clinic_landing_view'
  | 'cta_click' | 'contact_submit_success' | 'newsletter_submit';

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
    body:JSON.stringify({domain,name,url:'https://'+domain+(name === 'clinic_landing_view' ? '/clinic' : '/'),props})
  }).catch(()=>{ /* Metrics must never block a submission. */ });
}

export function trackAction(event:MouseEvent) {
  const link = event.target instanceof Element && event.target.closest('a');
  if (!link) return;
  const location = (link.closest('.cover-stage') || link.closest('.ax-home .hero')) ? 'home_hero'
    : link.closest('.clinic-audiences') ? 'audience'
    : link.closest('.med-contact-band,.ax-home #diagnosis') ? 'bottom'
    : link.closest('.clinic-service .med-page-hero') ? 'clinic_hero'
    : link.closest('.clinic-service') ? 'clinic_body'
    : link.closest('.med-header,.fixed-inquiry,.ax-header') ? 'header' : 'content';
  const href = link.getAttribute('href') || '';
  const destination = href === '#diagnosis' || href === '/contact?topic=free-diagnosis' ? 'free_diagnosis'
    : href.startsWith('tel:') ? 'phone' : href.startsWith('sms:') ? 'sms'
    : href.startsWith('/contact') ? 'contact' : ['/clinic','/clinic#examples'].includes(href) ? 'clinic'
    : href === '#examples' ? 'examples' : '';
  if (!destination) return;
  if (destination === 'free_diagnosis') track('free_diagnosis_click',{location});
  track('cta_click',{location,destination});
}
