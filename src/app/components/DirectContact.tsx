import { useEffect, useState } from 'react';
import { Copy, MessageSquare, Phone } from 'lucide-react';
import { brand } from '../data/medicalPositioning';

export function ConsultButtonLabel() {
  return <><img className="consult-symbol" src="/images/brand-v1/ls-symbol-20261027.svg?v=2" width="18" height="18" alt="" />AI 상담</>;
}

export function DirectContact({ label = '전화 문의', onConsult }: {label?:string; onConsult?:()=>void} = {}) {
  const [notice, setNotice] = useState('');
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  async function copyPhone() {
    try {
      await navigator.clipboard.writeText(brand.phone);
      setNotice('전화번호를 복사했습니다.');
    } catch {
      setNotice('전화번호를 선택해 복사해 주세요.');
    }
  }

  return <div className="direct-contact" role="group" aria-label="석현이 대표에게 컨설팅 문의">
    {onConsult && <button type="button" className="header-ai" aria-haspopup="dialog" onClick={onConsult}>
      <ConsultButtonLabel />
    </button>}
    <a className="direct-call" href={brand.dial} aria-label={label + ' 석현이 대표에게 전화하기'}>
      <span><Phone size={13} aria-hidden="true"/>{label}</span>
    </a>
    <a className="direct-sms" href={brand.dial.replace('tel:', 'sms:')} aria-label={'석현이 대표에게 문자 보내기 ' + brand.phone}>
      <MessageSquare size={17} aria-hidden="true"/>문자
    </a>
    <button className="direct-copy" type="button" onClick={copyPhone} aria-label="전화번호 복사">
      <Copy size={16} aria-hidden="true"/>복사
    </button>
    <span className="direct-notice" role="status">{notice}</span>
  </div>;
}
