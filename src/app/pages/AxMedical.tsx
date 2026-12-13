import { ArrowRight, ClipboardCheck, MessageCircle, MailCheck } from 'lucide-react';
import { ActionLink, AxNavigation, MedicalSEO, PageHero, TextLink } from '../components/medical/MedicalUI';
import { AxCaseSection } from '../components/medical/AxCaseSection';
import { medicalAxCases } from '../data/axCases';

const scenes = [
  {
    icon: MessageCircle, app: '해피라이프 · 보호자', title: '입원 문의',
    message: '입원 상담을 받으려면 어떤 서류를 준비해야 하나요?',
    status: '문의 접수 · 직원 확인 전'
  },
  {
    icon: ClipboardCheck, app: '해피케어 · 병원 직원', title: '담당자 확인과 답변',
    message: '상담실에서 준비 서류를 안내해 드리겠습니다. 통화하기 편한 시간을 알려주세요.',
    status: '담당자 확인 후 답변 전송'
  },
  {
    icon: MailCheck, app: '해피라이프 · 환자·보호자', title: '답변 확인',
    message: '상담실에서 보낸 답변을 읽었습니다. 오후 3시에 통화할 수 있어요.',
    status: '통화 희망 시간 전달 · 입원 미확정'
  }
];

export function AxMedical() {
  return <div className="med-site">
    <MedicalSEO title="의료 AX 시연과 병원 업무 설계" description="해피라이프케어 공개 정보 웹과 해피라이프, 해피케어 앱의 역할을 알아보고 입원 문의가 병원 담당자에게 전달되는 과정을 살펴보세요." path="/ax/medical" />
    <PageHero eyebrow="의료 AX" title="입원 문의에 병원 직원이 답하는 과정"
      text="해피라이프케어는 환자와 보호자가 병원 정보를 찾는 공개 웹입니다. 해피라이프는 환자·보호자가 문의하고 답을 읽는 앱이고, 해피케어는 병원 임직원이 문의를 확인하고 답하는 앱입니다.">
      <div className="med-actions">
        <ActionLink to="/contact?topic=happycare">해피케어 시연 문의</ActionLink>
        <TextLink to="/ax/medical/jeju">제주 병의원 홍보·오피스</TextLink>
      </div>
    </PageHero>
    <section className="med-section" id="inquiry-demo" aria-labelledby="demo-heading">
      <div className="med-wrap">
        <span className="demo-label">개발 중인 흐름 · 예시 화면</span>
        <h2 id="demo-heading">보호자가 입원 문의를 하고 답을 받기까지</h2>
        <p className="med-lead">가상의 상담 사례입니다. 문의를 접수해도 입원이 확정되지는 않습니다. 병상과 비용, 입원 가능 여부는 병원 담당자가 별도로 확인합니다.</p>
        <ol className="inquiry-scenes">
          {scenes.map(({icon: Icon, app, title, message, status}, index) => (
            <li key={title}>
              <div className="scene-role"><Icon size={22} aria-hidden="true" />{app}</div>
              <h3>{title}</h3>
              <p>{message}</p>
              <span>{status}</span>
              {index < scenes.length - 1 && <ArrowRight className="scene-next" aria-hidden="true" />}
            </li>
          ))}
        </ol>
        <div className="med-actions">
          <ActionLink to="/contact?topic=happycare">해피케어 시연 문의</ActionLink>
          <a className="med-text-link" href="/reports/hospital-ax/ls-ax-hospital-2026-12-13.html">병원 AI 인계 기준 리포트 <ArrowRight size={17} aria-hidden="true"/></a>
        </div>
      </div>
    </section>
    <AxNavigation />
    <div className="med-wrap">
      <nav className="med-anchor-nav" aria-label="의료 AX 사례">
        {medicalAxCases.map(item => <a key={item.id} href={`#${item.id}`}>{item.name}</a>)}
      </nav>
    </div>
    <section className="med-section">
      <div className="med-wrap">
        {medicalAxCases.map(item => <AxCaseSection key={item.id} item={item}
          contactPath={item.id === 'happy-care' ? '/contact?topic=happycare' : '/contact?topic=의료 AX'} />)}
      </div>
    </section>
    <section className="med-section med-paper">
      <div className="med-wrap med-inline-banner">
        <div><h3>제주 병의원 홍보와 오피스 서비스</h3><p>제주닥터와 병의원 콘텐츠·온라인 운영 패키지를 살펴보세요.</p></div>
        <TextLink to="/ax/medical/jeju">제주 서비스 보기</TextLink>
      </div>
    </section>
  </div>;
}
