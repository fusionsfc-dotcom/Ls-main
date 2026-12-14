import { Link } from 'react-router';
import { BrandLogo } from './Header';
import { TODO_CONFIRM } from '../data/confirmation';
import { brand } from '../data/medicalPositioning';
import { mainNavigation } from '../data/siteNavigation';
export function Footer(_props: {
  hidePricing?: boolean;
}) {
  return <footer className="med-footer"><div className="med-wrap"><div className="med-footer-grid"><div><BrandLogo lazy /><p className="med-footer-intro"><strong>병의원·암병원 운영 컨설팅과 의료 AX</strong><br />병원 운영 경험과 환자의 목소리를 바탕으로 병의원 홍보와 암특화병원 운영을 돕습니다.</p></div><div><h2>EXPLORE</h2><ul>{mainNavigation.map(n => <li key={n.path}><Link to={n.path}>{n.label}</Link></li>)}<li><Link to="/clinic">병의원 무료 온라인 진단</Link></li></ul></div><div><h2>CONTACT</h2><ul><li><a href={brand.dial}>{brand.phone}</a></li><li><a href={`mailto:${brand.email}`}>{brand.email}</a></li><li><Link to="/contact">컨설팅 상담 안내 ↗</Link></li><li><Link to="/patients">환자·보호자 안내</Link></li><li><a href="https://happylifecare.kr/" target="_blank" rel="noopener noreferrer">해피라이프케어 ↗</a></li></ul></div></div><div>
    {Object.entries({상호:TODO_CONFIRM.business.name, 대표자:TODO_CONFIRM.business.representative,
      사업자등록번호:TODO_CONFIRM.business.registration, 주소:TODO_CONFIRM.business.address})
      .map(([label,value])=>value && <p key={label}>{label} {value}</p>)}
  </div><div className="med-footer-bottom"><span>© LS AX Consulting. 병원 안의 경험으로, 현장에 맞는 답을 만듭니다.</span><span>Healthcare consulting · Research · AX</span></div></div></footer>;
}
