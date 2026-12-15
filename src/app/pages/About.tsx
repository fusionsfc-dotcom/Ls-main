import { CampaignHighlights } from '../components/medical/CampaignHighlights';
import { HospitalCareer } from '../components/medical/HospitalCareer';
import { HospitalPhoto, PrincipleIcon } from '../components/medical/EditorialVisuals';
import { ContactBand, Credentials, Eyebrow, MedicalSEO, PageHero, SectionHeading, TextLink } from '../components/medical/MedicalUI';
function CampaignExperience() {
  return (
    <section className="med-wrap campaign-career" id="campaign-career" aria-labelledby="campaign-heading">
      <h2 id="campaign-heading">대표 주요 이력</h2>
      <CampaignHighlights />
    </section>
  );
}

export function About() {
  return <div className="med-site">
    <MedicalSEO title="석현이 대표 이력 | 병의원·암병원 컨설팅과 의료 AX" description="석현이 대표의 종합광고대행사 기획팀장·기획실장 경력과 보건복지부 대국민 캠페인, 병원컨설팅, PVM·의료 AX 개발 이력을 소개합니다." path="/about" />
    <PageHero eyebrow="석현이 · LS AX 컨설팅 대표 컨설턴트"
      title={<>광고와 공공 캠페인 기획에서<br /><span>병원컨설팅과 의료 AX까지</span></>}
      text="병원 분야에 진출하기 전 기업·기관 홍보컨설팅 300건을 수행했습니다. 종합광고대행사에서 삼성·LG 등의 신제품 발표회 자료를 기획하고 보건복지부 대국민 캠페인 기획을 총괄했습니다. 2012년부터 병원에서 근무했고, 2017년부터 병원컨설팅과 홍보대행을 시작했습니다. 2024년부터는 병원 AI 전환과 의료 플랫폼 개발·운영을 맡고 있습니다." />
    <CampaignExperience />
    <section className="med-section"><div className="med-wrap med-founder med-home-founder med-about-founder"><figure className="med-portrait"><img src="/images/optimized-v1/consultant-960.webp" srcSet="/images/optimized-v1/consultant-480.webp 480w, /images/optimized-v1/consultant-768.webp 768w, /images/optimized-v1/consultant-960.webp 960w, /images/optimized-v1/consultant-1292.webp 1292w" sizes="(max-width: 767px) 128px, 189px" decoding="async" fetchPriority="low" alt="석현이 대표 컨설턴트" loading="lazy" width="380" height="437" /><figcaption>석현이 · LS AX 컨설팅 대표 컨설턴트</figcaption></figure><div><Eyebrow>OUR STARTING POINT</Eyebrow><h2>병원을 움직이는 일과<br />사람의 이야기를 듣는 일</h2><p className="med-lead">“저희는 늘 그렇게 하는데요.” 병원에서 일상처럼 하는 일이 환자에게는 병원을 선택하는 이유가 될 수 있습니다. 의료진과 직원이 편하게 들려주는 이야기에서 그런 장면을 찾아냅니다. 병원이 쏟은 노력과 실제 성과를 함께 확인하고 과장 없이 전합니다.</p><p className="med-lead">2012년부터 2016년까지 암요양·암한방병원의 총관리와 기획을 맡았습니다. 병원 안에서 서비스가 운영되는 과정과 환자·보호자가 마주하는 문제를 가까이에서 경험했습니다.</p><p className="med-lead">2017년부터는 10개 이상의 2차 암병원과 재활병원에서 개원, 직원교육, 홍보와 컨설팅을 수행했습니다. 지금까지 직접 상담한 암환자는 1,000명 이상입니다.</p><TextLink to="/projects">주요 병원 수행 이력</TextLink></div></div></section><Credentials />
    <section className="med-section med-paper"><div className="med-wrap"><SectionHeading eyebrow="EXPERIENCE THAT CONNECTS" title="병원컨설팅과 AX 개발 이력" /><div className="ed-history-layout"><HospitalPhoto id="beautiful" caption="뷰티풀한방병원 · AI 최적화 홈페이지 구축" /><div className="med-timeline" id="career-timeline"><article><time>2012 — 2016</time><div><h3>암요양·암한방병원 총관리와 기획</h3><p>의료서비스를 기획하며 환자와 보호자가 겪는 어려움을 파악했습니다.</p></div></article><article><time>2017 — 현재</time><div><h3>병원컨설팅 및 홍보대행</h3><p>병원의 출발점과 운영 상황에 맞춰 기획과 실행을 연결해 왔습니다.</p></div></article><article><span className="med-caption">2024 — 현재</span><div><h3>병원 AI 전환 및 의료 플랫폼 개발·운영</h3><p>환자의 목소리를 정리하는 PVM과 앱·병원 프로그램·업무 플랫폼 개발을 이어가고 있습니다. 광고·공공 커뮤니케이션 경험도 이해하기 쉬운 설명과 콘텐츠를 설계하는 기반으로 활용합니다.</p></div></article></div></div></div></section>
    <section className="med-section"><div className="med-wrap"><SectionHeading eyebrow="OUR PRINCIPLES" title="함께 일하는 세 가지 기준" /><div className="med-values">{[['01', '환자의 질문을 먼저 듣습니다', '병원이 전달하고 싶은 정보와 환자가 알고 싶은 정보가 만나는 지점을 찾습니다.'], ['02', '병원의 실행 여건을 함께 봅니다', '담당자의 업무와 협업 구조를 이해하고 적용할 수 있는 순서로 과제를 정합니다.'], ['03', '필요한 도구까지 연결합니다', '교육, 콘텐츠, 웹사이트, 업무 프로그램을 과제에 맞춰 연결합니다.']].map(([n, t, p]) => <article key={n}><PrincipleIcon index={Number(n)-1}/><span className="med-caption">{n}</span><h3>{t}</h3><p>{p}</p></article>)}</div></div></section><HospitalCareer /><ContactBand /></div>;
}
