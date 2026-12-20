import { useSearchParams } from 'react-router';
import { Inquiry } from '../components/Inquiry';
import { DirectContact } from '../components/DirectContact';
import { Eyebrow, MedicalSEO } from '../components/medical/MedicalUI';
import { topics } from '../../inquiry';
import { brand } from '../data/medicalPositioning';
import { getDiagnosisConcern } from '../data/freeDiagnosis';

export function Contact() {
  const [params] = useSearchParams();
  const requested = params.get('topic') || (params.get('type') === 'ax' ? '기업 AX' : '');
  const topic = Object.hasOwn(topics,requested) ? requested : '';
  const free = topic === 'free-diagnosis';
  const intent = params.get('intent');
  const fromDiagnosis = params.get('from') === 'free-diagnosis';
  const diagnosisConcern = fromDiagnosis ? getDiagnosisConcern(params.get('concern')) : undefined;
  const preset = topic === 'website' && intent === 'renewal' ? '홈페이지 개편 견적과 유지관리비가 궁금합니다.'
    : topic === 'marketing' && intent === 'estimate' ? '취재·촬영 범위별 대행 견적을 받고 싶습니다.'
    : intent === 'story' ? '우리 병원 이야기를 콘텐츠로 소개하고 싶습니다.' : '';
  return <div className="med-site">
    <MedicalSEO title="병원 컨설팅·홍보대행·홈페이지 제작 문의" description="병원컨설팅, 홍보대행, AI 최적화 홈페이지 제작, 해피케어 시연과 무료 온라인 진단을 신청하세요." path="/contact" />
    <section className={`med-section med-wrap med-split contact-form-layout${free ? ' diagnosis-layout' : ''}`}>
      <div>
        <Eyebrow>LS AX 컨설팅</Eyebrow>
        <h1>{free ? '무료 온라인 진단표 신청' : '병의원 컨설팅 문의'}</h1>
        <p className="med-lead">{free ? '공개된 검색 결과와 홈페이지를 살펴보고 먼저 고칠 한 가지를 알려드립니다.':'확인 후 연락드리겠습니다.'}</p>
        {fromDiagnosis && <p className="med-note">무료 온라인 진단에서 오셨습니다. {diagnosisConcern ? <>선택하신 고민은 ‘{diagnosisConcern.label}’입니다.</> : '아래에서 상담 주제를 선택해 주세요.'}</p>}
        {!free && <>
          <DirectContact/>
          <a className="med-text-link" href={'mailto:'+brand.email}>{brand.email}</a>
        </>}
      </div>
      <Inquiry key={topic+preset} preset={preset} initial={topic} fixed={free}/>
    </section>
  </div>;
}
