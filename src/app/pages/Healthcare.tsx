import { ServicePhoto } from '../components/medical/ServicePhoto';
import { HospitalPhoto } from '../components/medical/EditorialVisuals';
import { useLocation, Navigate } from 'react-router';
import { ActionLink, ContactBand, Eyebrow, FaqList, MedicalSEO, PageHero, SectionHeading, TextLink } from '../components/medical/MedicalUI';
import { medicalFaqs, medicalServices, processSteps } from '../data/medicalPositioning';
export function Healthcare() {
  const {
    hash
  } = useLocation();
  if (hash === '#package') return <Navigate replace to="/clinic#examples" />;
  if (hash === '#happylifecare') return <Navigate replace to="/ax/medical#happy-life" />;
  return <div className="med-site">
    <MedicalSEO title="병원 개원 기획과 입원 상담 흐름 진단" description="개원 기획, 의료서비스 설계, 상담 체계, 직원교육, 홍보와 디지털 운영을 병원의 단계와 과제에 맞춰 함께 검토합니다." path="/healthcare" jsonLd={{
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: medicalFaqs.map(f => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.answer
        }
      }))
    }} />
    <PageHero eyebrow="MEDICAL CONSULTING" title={<>암요양·암재활 병원을 위한<br /><span>병원컨설팅</span></>} text="환자가 필요로 하는 서비스를 병원 현장에 어떻게 적용할지 제안합니다. 병원의 단계와 과제에 맞춰 기획, 상담, 직원교육, 홍보와 디지털 운영을 함께 검토합니다."><div className="med-actions"><ActionLink to="/healthcare#opening">개원 준비</ActionLink>
        <ActionLink to="/healthcare#diagnosis" secondary>운영 개선</ActionLink></div></PageHero>
    <section id="diagnosis" className="med-section">
      <div className="med-wrap med-split">
        <div>
          <Eyebrow>운영 개선의 첫 단계</Eyebrow>
          <h2>입원 상담 흐름 진단</h2>
          <p className="med-lead">보호자가 홈페이지를 읽고도 같은 질문으로 다시 전화한다면, 웹 안내와 직원의 답변을 함께 살펴봅니다. 누가 언제 회신하는지도 확인합니다.</p>
          <p className="med-note">AI나 별도 프로그램을 도입하지 않아도 진단을 받을 수 있습니다.</p>
          <div className="med-actions"><ActionLink to="/contact?topic=diagnosis">병원컨설팅 문의</ActionLink><ActionLink to="/free-diagnosis" secondary>무료 진단과 상품 가격</ActionLink></div>
        </div>
        <div className="consulting-output">
          <h3>진단 산출물 예시</h3>
          <ul><li>반복 질문 지도</li><li>홈페이지·전화 안내 불일치 목록</li><li>담당자 인계 기준</li><li>2주 개선안</li></ul>
        </div>
      </div>
    </section>
    <div className="med-wrap"><nav className="med-anchor-nav" aria-label="컨설팅 분야">{medicalServices.map(s => <a key={s.id} href={`#${s.id}`}>{s.title}</a>)}</nav></div>
    <section className="med-section"><div className="med-wrap"><SectionHeading eyebrow="SCOPE & DELIVERABLES" title="병원의 과제에 맞춰 함께 만드는 것" text="필요한 업무를 조합해 범위를 정합니다. 아래 산출물은 상담 후 병원의 상황에 맞춰 구체화할 수 있는 제안 범위입니다." />{medicalServices.map(s => <article className="med-service-detail" id={s.id} key={s.id}><div className="ed-service-art"><ServicePhoto kind={s.id}/><span className="med-number">{s.number}</span></div><div><h2>{s.title}</h2><p>{s.description}</p>{s.id === 'service-design' && <TextLink to="/report/cancer-journey-execution-manual">환자 여정 실행 매뉴얼</TextLink>}
          {s.id === 'training' && <TextLink to="/research/pvm-kpi-execution-report">부서별 KPI 리포트</TextLink>}
          {s.id === 'communication' && <div className="service-detail-links"><TextLink to="/marketing">병의원 홍보대행</TextLink><TextLink to="/website">AI 최적화 홈페이지 제작</TextLink></div>}
          {s.id === 'digital' && <TextLink to="/ax/medical">의료 AX 개발 사례</TextLink>}</div><div className="med-deliverables"><span className="med-caption">함께 만드는 산출물</span><ul>{s.output.split(' · ').map(x => <li key={x}>{x}</li>)}</ul></div></article>)}</div></section>
    <section id="process" className="med-section ax-method"><div className="med-wrap"><SectionHeading eyebrow="HOW WE WORK" title="과제를 듣고, 실행과 점검까지" text="병원의 현재 단계와 담당자의 실행 여건에 맞춰 진행 범위와 일정을 정합니다." /><ol className="ax-method-steps">{processSteps.map(([title, text], i) => <li key={title}><span className="ax-method-number" aria-hidden="true">0{i + 1}</span><h3>{title}</h3><p>{text}</p></li>)}</ol></div></section>
    <section className="med-section"><div className="med-wrap med-split"><div><Eyebrow>CARE IN CONTEXT</Eyebrow><h2>암요양과 암재활,<br />각 현장의 맥락을 살핍니다.</h2><p className="med-lead">입원 전 안내와 생활, 환자·보호자 상담부터 일상 복귀를 돕는 서비스 접점까지. 병원의 역할과 환자의 상황에 맞는 운영 과제를 검토합니다.</p><HospitalPhoto id="seoul-healing" /></div><div className="med-question-list"><a href="#service-design">암요양 · 입원과 생활의 서비스 접점<span>01</span></a><a href="#training">암재활 · 일상 복귀와 안내의 연결<span>02</span></a><a href="#consultation">공통 · 상담, 교육, 부서 간 협업<span>03</span></a></div></div></section>
    <section className="med-section med-paper"><div className="med-wrap med-split"><div><Eyebrow>QUESTIONS & ANSWERS</Eyebrow><h2>상담 전에<br />궁금한 점</h2></div><FaqList items={medicalFaqs} /></div></section><ContactBand />
  </div>;
}
