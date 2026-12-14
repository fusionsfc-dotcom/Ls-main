import { useSearchParams } from 'react-router';
import { Inquiry } from '../components/Inquiry';
import { DirectContact } from '../components/DirectContact';
import { Eyebrow, MedicalSEO } from '../components/medical/MedicalUI';
import { topics } from '../../inquiry';
import { brand } from '../data/medicalPositioning';

export function Contact() {
  const [params] = useSearchParams();
  const requested = params.get('topic') || (params.get('type') === 'ax' ? '기업 AX' : '');
  const topic = Object.hasOwn(topics,requested) ? requested : '';
  const intent = params.get('intent');
  const preset = topic === 'website' && intent === 'renewal' ? '홈페이지 개편 견적과 유지관리비가 궁금합니다.'
    : topic === 'marketing' && intent === 'estimate' ? '취재·촬영 범위별 대행 견적을 받고 싶습니다.'
    : intent === 'story' ? '우리 병원 이야기를 콘텐츠로 소개하고 싶습니다.' : '';
  return <div className="med-site">
    <MedicalSEO title="병원 컨설팅·홍보대행·홈페이지 제작 문의" description="병원 운영 진단, 홍보대행, AI 최적화 홈페이지 제작, 해피케어 시연과 제주 의원 상담을 온라인으로 신청하세요." path="/contact" />
    <section className="med-section med-wrap med-split contact-form-layout">
      <div>
        <Eyebrow>LS AX 컨설팅</Eyebrow>
        <h1>{topic === 'free-diagnosis' ? '무료 온라인 진단표 신청' : '병의원 컨설팅 문의'}</h1>
        <p className="med-lead">확인 후 연락드리겠습니다.</p>
        <DirectContact/>
        <a className="med-text-link" href={'mailto:'+brand.email}>{brand.email}</a>
      </div>
      <Inquiry key={topic+preset} preset={preset} initial={topic} fixed={topic === 'free-diagnosis'}/>
    </section>
    <section className="med-section med-paper">
      <div className="med-wrap med-inline-banner">
        <h2>환자·보호자를 위한 정보를 찾으시나요?</h2>
        <a className="med-text-link" href="https://happylifecare.kr/">해피라이프케어에서 건강정보와 병원 안내 보기 ↗</a>
      </div>
    </section>
  </div>;
}
