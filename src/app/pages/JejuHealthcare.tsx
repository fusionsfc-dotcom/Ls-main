import { ActionLink, FaqList, MedicalSEO, PageHero, SectionHeading } from '../components/medical/MedicalUI';
import { brand } from '../data/medicalPositioning';

const questions = [
  { question: '첫 달에는 어떤 일을 무료로 해 주시나요?', answer: '콘텐츠를 제작하고 실제 검색 노출 결과를 보여드립니다. 채널과 제작 수량은 상담에서 확인해 주세요.' },
  { question: '계약하지 않으면 제작한 콘텐츠는 어떻게 되나요?', answer: '콘텐츠 소유권과 삭제 여부는 신청 전에 문의해 주세요.' },
  { question: '사진과 진료 안내 자료는 누가 준비하나요?', answer: '의원에서 준비할 자료와 저희가 취재할 범위는 상담에서 확인해 주세요.' },
  { question: '홈페이지 제작도 포함되나요?', answer: '프리미엄에는 AI 최적화 홈페이지 제작과 운영이 포함됩니다. 기존 홈페이지 개편과 세부 계약 조건은 별도로 문의해 주세요.' },
  { question: '부가세나 별도 비용이 있나요?', answer: '부가세 포함 여부와 추가 비용은 계약 전에 확인해 주세요.' }
];

function PilotLink() {
  return <ActionLink to="/contact?topic=jeju">방문 진단 · 1개월 무료 테스트 신청</ActionLink>;
}

function JejuPilot() {
  return <div className="jeju-pilot">
    <div>
      <h2>첫 1개월 비용 <strong>0원</strong></h2>
      <p>첫 달에는 비용을 받지 않고 제작한 콘텐츠와 실제 검색 노출 결과를 보여드립니다.</p>
    </div>
    <div>
      <h3>만족하시면 월 50만 원부터</h3>
      <p>결과를 보신 뒤 원하실 때만 스타트 패키지부터 정식 계약을 진행합니다. 원치 않으시면 비용 부담 없이 종료합니다. 검색 순위는 보장하지 않습니다.</p>
      <h3>AI 최적화 홈페이지 제작·리뉴얼</h3>
      <p>홈페이지가 없거나 오래돼 진료 안내와 예약이 불편하다면, 제작과 개편 조건을 상담하세요.</p>
      <PilotLink />
    </div>
  </div>;
}

const tiers = [{
  name: '스타트',
  price: '50',
  who: '온라인 홍보를 시작하는 의원·치과',
  items: ['제주닥터 페이지 관리 대행', '블로그·인스타그램 콘텐츠', '온라인 예약 연계 검토', '월간 리포트']
}, {
  name: '스탠다드',
  price: '80',
  who: '콘텐츠와 안내 접점을 확장하는 의원',
  items: ['스타트 제공 범위', '유튜브 쇼츠 제작·업로드', 'AI 안내 상담 도입 검토', '후속 연락·리콜 업무 설계']
}, {
  name: '프리미엄',
  price: '150',
  who: '웹사이트와 프로그램이 필요한 병원',
  items: ['스탠다드 제공 범위', 'AI 최적화 홈페이지 제작·운영', '병원 맞춤 오피스 개발 범위 협의', '진료과별 페이지·담당자 방문 협의']
}];
export function JejuHealthcare() {
  return <div className="med-site jeju-service">
    <MedicalSEO title="제주 병의원 홍보대행·무료 온라인 진단" description="제주 병의원 1,049곳 DB를 바탕으로 검색 노출, 플레이스, 블로그, 홈페이지 상태를 무료로 진단합니다." path="/jeju" />
    <PageHero eyebrow="제주 병의원 홍보대행"
      title={<>제주 병의원, <br/><span>검색에서 먼저 보이게</span></>}
      text="제주 병의원 1,049곳 DB를 바탕으로 우리 의원의 검색 노출, 플레이스, 블로그, 홈페이지 상태를 무료로 진단해 드립니다.">
      <div className="med-actions">
        <a className="med-button" href="#diagnosis">무료 온라인 진단 받기</a>
        <a className="med-button med-button-secondary" href={brand.dial}>전화 문의</a>
      </div>
      <a className="med-text-link" href="#package">첫 1개월 0원 패키지 보기 ↓</a>
      <p className="med-note">병원 총관리·개원 컨설팅·기업·기관 홍보 300건 경험으로 제주 의원의 홍보를 기획합니다. 검색 순위는 보장하지 않습니다.</p>
    </PageHero>
    <section className="med-section">
      <div className="med-wrap">
        <SectionHeading eyebrow="제주 의원별 점검 예시" title="제주 병의원 1,049곳을 보고 있습니다"
          text="지역과 진료과별로 플레이스·지도 → 진료·이용 안내 → 문의·예약 순서로 환자가 어디에서 멈추는지 살펴봅니다." />
        <dl className="local-examples">
          <dt>정형외과</dt><dd>지도에는 진료 중인데 접수가 끝났다면, 진료 종료와 접수 마감 시각을 나눠 적고 당일 접수 문의 전화를 연결합니다.</dd>
          <dt>재활의학과</dt><dd>치료실 사진을 봐도 처음에 어디로 가야 할지 모른다면, 주차장부터 접수처까지의 길과 초진 예약 방법을 함께 안내합니다.</dd>
          <dt>성형외과</dt><dd>블로그에서 상담 방법을 찾다가 다시 검색해야 한다면, 진료 안내 바로 아래에 상담 신청 경로와 회신 시간을 표시합니다.</dd>
          <dt>일반 의원</dt><dd>리뷰에서 휴진일 문의가 반복된다면, 플레이스와 홈페이지의 휴진 공지를 대조하고 예약 변경 창구를 함께 알립니다.</dd>
        </dl>
        <div className="med-actions"><PilotLink /></div>
      </div>
    </section>
    <section id="package" className="med-section med-paper"><div className="med-wrap"><JejuPilot /><SectionHeading eyebrow="JEJU SERVICE PACKAGES" title="외래 의원 맞춤 패키지" text="제주 병의원을 위한 서비스 패키지입니다. 콘텐츠 수량, 기능 연결, 맞춤 개발과 계약 조건은 상담에서 확인합니다." /><div className="med-pricing-grid">{tiers.map(t => <article className="med-price" key={t.name}><span className="med-caption">{t.who}</span><h3 style={{
              marginTop: 18
            }}>{t.name}</h3><strong><span>월 </span>{t.price}<span>만 원부터</span></strong><ul>{t.items.map(i => <li key={i}>{i}</li>)}</ul><PilotLink /></article>)}</div><p className="med-note">암요양·암재활 전문 컨설팅의 공통 가격이 아닙니다. 콘텐츠 검토와 개발 범위, 부가세 및 별도 비용은 계약 전에 확인합니다. 진료·처방·청구를 수행하는 EMR의 대체 제품으로 안내하지 않습니다.</p></div></section>
    <section id="diagnosis" className="med-section"><div className="med-wrap med-split">
      <SectionHeading eyebrow="제주 병의원" title="무료 온라인 진단표 신청"
        text="검색 노출 상태, 플레이스·지도 정보, 블로그·콘텐츠, 홈페이지 안내와 예약 동선을 살펴보고 개선 우선순위를 정리해 드립니다." />
      <ActionLink to="/contact?topic=free-diagnosis">무료 온라인 진단 받기</ActionLink>
    </div></section>
    <section className="med-section med-paper"><div className="med-wrap">
      <SectionHeading eyebrow="FAQ" title="자주 묻는 질문">
        <ActionLink to="/contact?topic=jeju" secondary>패키지 문의</ActionLink>
      </SectionHeading>
      <FaqList items={questions}/>
      <div className="med-actions">
        <a className="med-button" href="#diagnosis">무료 온라인 진단 받기</a>
        <a className="med-button med-button-secondary" href={brand.dial}>전화 문의</a>
      </div>
    </div></section>
  </div>;
}
