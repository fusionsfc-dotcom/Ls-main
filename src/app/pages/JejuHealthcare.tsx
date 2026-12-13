import { HospitalPhoto, PrincipleIcon } from '../components/medical/EditorialVisuals';
import { ArrowUpRight, BadgeCheck, Layers } from 'lucide-react';
import { ActionLink, AxNavigation, MedicalSEO, PageHero, SectionHeading, TextLink } from '../components/medical/MedicalUI';

function PilotLink({hero = false}: {hero?: boolean}) {
  return <ActionLink to="/contact?topic=jeju">
    {hero ? '10분 방문 진단 · 1개월 무료 테스트 신청' : '방문 진단 · 1개월 무료 테스트 신청'}
  </ActionLink>;
}

function JejuStrengths() {
  return <section className="jeju-strengths med-wrap" aria-labelledby="jeju-why">
    <h2 id="jeju-why">첫 달 무료 운영, 왜 가능할까요?</h2>
    <div>
      <article>
        <BadgeCheck aria-hidden="true" size={24}/>
        <h3>병원급 운영 경험을 제주 의원에</h3>
        <p>2010년부터 암요양·한방병원 총관리를 맡고, 10개 이상 병원의 개원·운영에 참여했습니다. 기업·기관 홍보컨설팅 300건을 직접 수행한 석현이 대표가 제주 의원의 홍보를 기획합니다.</p>
      </article>
      <article>
        <Layers aria-hidden="true" size={24}/>
        <h3>자체 AI·콘텐츠 엔진으로 매일 운영</h3>
        <p>자체 프로그램으로 블로그, 유튜브 쇼츠, 네이버 클립, 인스타그램 영상과 AI 최적화 홈페이지 콘텐츠를 매일 제작·운영할 수 있습니다.</p>
        <p>의원과 정한 <strong>핵심 키워드 검색 결과 1페이지 노출</strong>을 목표로 합니다. 검색 순위는 보장하지 않습니다.</p>
      </article>
    </div>
  </section>;
}

function JejuPilot() {
  return <div className="jeju-pilot">
    <div>
      <h2>첫 1개월 비용 <strong>0원</strong></h2>
      <p>첫 달에는 비용을 받지 않고 제작한 콘텐츠와 실제 검색 노출 결과를 보여드립니다.</p>
    </div>
    <div>
      <h3>만족하시면 월 50만 원부터</h3>
      <p>결과를 보신 뒤 원하실 때만 스타트 패키지부터 정식 계약을 진행합니다. 원치 않으시면 비용 부담 없이 종료합니다.</p>
      <h3>AI 최적화 홈페이지 제작·리뉴얼</h3>
      <p>홈페이지가 없거나 오래돼 진료 안내와 예약이 불편하다면, 약정 시 홈페이지 제작이나 리뉴얼도 함께 진행합니다.</p>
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
const websites = [['서울힐링요양병원', 'https://www.seoulhealinghospital.co.kr/'], ['흥덕우리요양병원', 'http://hdwoori.com/'], ['러스크서울병원', 'https://ruskseoul.co.kr/'], ['춘천태동요양병원', 'https://www.taedonghp.co.kr/'], ['뷰티풀한방병원', 'https://www.btful.co.kr/'], ['네이처요양병원', 'https://www.naturehospital.co.kr/']];
export function JejuHealthcare() {
  return <div className="med-site jeju-service">
    <MedicalSEO title="제주 병의원 홍보대행 · 첫 1개월 0원" description="제주 병의원 대상 10분 방문 진단과 1개월 무료 테스트를 신청하세요. 검색 노출과 콘텐츠 결과를 확인하고 정식 계약 여부를 결정합니다." path="/ax/medical/jeju" />
    <PageHero eyebrow="JEJU · LOCAL HEALTHCARE"
      title={<>제주 병의원 검색 노출, <br/><span>첫 1개월 0원</span>으로 먼저 보여드립니다</>}
      text="병원 총관리·개원 컨설팅·기업·기관 홍보 300건 베테랑의 노하우를 제주 의원급에 그대로 적용합니다.">
      <div className="med-actions"><PilotLink hero /></div>
    </PageHero>
    <JejuStrengths />
    <AxNavigation />
    <section className="med-section">
      <div className="med-wrap">
        <SectionHeading eyebrow="제주 의원별 점검 예시" title="지도에서 찾은 의원에 바로 문의할 수 있나요?"
          text="지역 검색(플레이스·지도) → 진료·이용 안내 → 문의·예약 순서로 환자가 어디에서 멈추는지 살펴봅니다." />
        <dl className="local-examples">
          <dt>정형외과</dt><dd>지도에는 진료 중인데 접수가 끝났다면, 진료 종료와 접수 마감 시각을 나눠 적고 당일 접수 문의 전화를 연결합니다.</dd>
          <dt>재활의학과</dt><dd>치료실 사진을 봐도 처음에 어디로 가야 할지 모른다면, 주차장부터 접수처까지의 길과 초진 예약 방법을 함께 안내합니다.</dd>
          <dt>성형외과</dt><dd>블로그에서 상담 방법을 찾다가 다시 검색해야 한다면, 진료 안내 바로 아래에 상담 신청 경로와 회신 시간을 표시합니다.</dd>
          <dt>일반 의원</dt><dd>리뷰에서 휴진일 문의가 반복된다면, 플레이스와 홈페이지의 휴진 공지를 대조하고 예약 변경 창구를 함께 알립니다.</dd>
        </dl>
        <div className="med-actions"><PilotLink /></div>
      </div>
    </section>
    <section className="med-section"><div className="med-wrap"><SectionHeading eyebrow="INFORMATION · COMMUNICATION · OPERATION" title="환자가 찾고, 병원이 안내하는 흐름" /><div className="med-values">{[['01', '병원 정보 정리', '제주닥터의 병원 페이지에서 진료시간, 휴진, 위치와 서비스 정보를 정확하게 안내합니다.'], ['02', '콘텐츠와 홈페이지', '블로그, 인스타그램, 유튜브와 홈페이지의 정보를 병원의 실제 서비스에 맞춰 정리합니다.'], ['03', '병원 오피스', '예약·일정·후속 연락의 업무를 살펴 도입하거나 개발할 범위를 정합니다.']].map(([n, t, p]) => <article key={n}><PrincipleIcon index={Number(n)-1}/><span className="med-caption">{n}</span><h3>{t}</h3><p>{p}</p></article>)}</div><div className="med-actions"><PilotLink /><TextLink to="/ax/medical#hospital-office">병원 오피스 소개</TextLink></div></div></section>
    <section id="package" className="med-section med-paper"><div className="med-wrap"><JejuPilot /><SectionHeading eyebrow="JEJU SERVICE PACKAGES" title="필요한 범위에 맞춘 운영 패키지" text="제주 병의원을 위한 서비스 패키지입니다. 콘텐츠 수량, 기능 연결, 맞춤 개발과 계약 조건은 상담에서 확인합니다." /><div className="med-pricing-grid">{tiers.map(t => <article className="med-price" key={t.name}><span className="med-caption">{t.who}</span><h3 style={{
              marginTop: 18
            }}>{t.name}</h3><strong>{t.price}<span>만 원 / 월부터</span></strong><ul>{t.items.map(i => <li key={i}>{i}</li>)}</ul><PilotLink /></article>)}</div><p className="med-note">암요양·암재활 전문 컨설팅의 공통 가격이 아닙니다. 콘텐츠 검토와 개발 범위, 부가세 및 별도 비용은 계약 전에 확인합니다. 진료·처방·청구를 수행하는 EMR의 대체 제품으로 안내하지 않습니다.</p></div></section>
    <section id="happylifecare" className="med-section"><div className="med-wrap med-inline-banner"><div><h3>환자 앱과 병원 프로그램</h3><p>해피라이프 앱과 해피케어 병원 프로그램의 서비스 구조와 개발 사례를 확인해 보세요.</p></div><TextLink to="/ax/medical#happy-life">의료 AX 보기</TextLink></div></section>
    <section className="med-section med-paper"><div className="med-wrap"><SectionHeading eyebrow="WEBSITE EXPERIENCE" title="병원 웹사이트 관련 사례" text="병원 웹사이트를 직접 살펴보세요. 개원·운영 컨설팅의 수행 연도와 범위는 병원 프로젝트에서 확인할 수 있습니다." /><div className="ed-history-layout"><HospitalPhoto id="taedong" /><div className="med-question-list">{websites.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noopener noreferrer">{name}<ArrowUpRight size={20} /></a>)}</div></div>
      <div className="med-actions"><PilotLink /></div>
    </div></section>
  </div>;
}
