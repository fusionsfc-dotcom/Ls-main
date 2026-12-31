import { ArrowRight, ClipboardCheck, MessageCircle, MailCheck } from 'lucide-react';
import { ActionLink, AxNavigation, MedicalSEO, PageHero, TextLink } from '../components/medical/MedicalUI';
import { AxCaseSection } from '../components/medical/AxCaseSection';
import { medicalAxCases } from '../data/axCases';

import { TODO_CONFIRM } from '../data/confirmation';

const products = TODO_CONFIRM.products;
const productRows = [
  ['해피라이프케어', products.platform], ['해피라이프 앱', products.app],
  ['해피케어', products.care], ['AI 최적화 웹사이트', products.website], ['병원 오피스', products.office]
];
const questions = ['개인정보는 어디에 저장하나요?', 'EMR과 연동할 수 있나요?', '도입 비용은 어떻게 산정하나요?', '직원 교육도 포함되나요?'];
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
    <MedicalSEO title="병원 업무 AI 전환(AX)과 의료 플랫폼" description="해피라이프케어, 해피라이프 앱, 해피케어와 병원 오피스 개발 사례를 통해 병원 업무를 AI로 전환하는 과정을 소개합니다." path="/ax/medical" />
    <PageHero eyebrow="의료 AX" title={<>병원 업무 AI 전환(AX)과 <span>의료 플랫폼</span></>}
      text="LS AX 컨설팅이 기획·개발하고, 해피라이프케어는 공개 정보 플랫폼, 해피라이프는 환자·보호자 앱, 해피케어는 병원용 프로그램입니다.">
      <div className="med-actions">
        <ActionLink to="/contact?topic=happycare">해피케어 시연 문의</ActionLink>
        <TextLink to="/clinic">병의원 무료 온라인 진단</TextLink>
      </div>
    </PageHero>
    <section className="med-section" id="inquiry-demo" aria-labelledby="demo-heading">
      <div className="med-wrap">
        <span className="demo-label">개발 중인 흐름 · 예시 화면</span>
        <h2 id="demo-heading">환자와 보호자가 입원 문의를 하고 답을 받기까지</h2>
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
    <section className="med-wrap med-section med-split">
      <div><h2>제품별 도입 현황</h2>
        <table className="clinic-products"><thead><tr><th scope="col">제품</th><th scope="col">도입 상태</th></tr></thead>
          <tbody>{productRows.map(([name,status])=><tr key={name}><th scope="row">{name}</th>
            <td>{status || <TextLink to="/contact?topic=의료 AX">도입 문의</TextLink>}</td></tr>)}</tbody>
        </table>
      </div>
      <div><h2>도입 전 자주 묻는 질문</h2>
        <ul>{questions.map(q=><li key={q}><TextLink to="/contact?topic=의료 AX">{q}</TextLink></li>)}</ul>
        <ActionLink to="/contact?topic=의료 AX">의료 AX 문의</ActionLink>
      </div>
    </section>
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
        <div><h3>병의원 홍보와 홈페이지 진단</h3><p>환자가 진료 정보를 찾고 예약하는 과정을 살펴보세요.</p></div>
        <TextLink to="/clinic">진단 항목 보기</TextLink>
      </div>
    </section>
  </div>;
}
