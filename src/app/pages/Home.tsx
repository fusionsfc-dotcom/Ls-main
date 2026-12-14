import { DiagnosisActions } from '../components/Inquiry';
import { ConsultingCover } from '../components/medical/ConsultingCover';
import { useState } from 'react';
import { caseScreens } from '../components/medical/CaseScreenshot';
import { CampaignHighlights } from '../components/medical/CampaignHighlights';
import { CaseVisual } from '../components/medical/EditorialVisuals';
import { ServicePhoto } from '../components/medical/ServicePhoto';
import { ArrowUpRight, Plus } from 'lucide-react';
import { Link } from 'react-router';
import { ContactBand, Credentials, Eyebrow, MedicalSEO, SectionHeading, TextLink } from '../components/medical/MedicalUI';
import { brand, medicalServices } from '../data/medicalPositioning';
import { featuredProjects } from '../data/hospitalProjects';
import { PvmPractice } from '../components/medical/PvmPractice';

function ConsultantStrengths() {
  const hospital = featuredProjects.find(project => project.id === 'seoul-healing')!;
  const office = caseScreens['happy-care'];
  const app = caseScreens['happy-life-routine'];
  return (
    <section className="med-section home-strengths" id="hospital-marketing" aria-labelledby="strengths-title">
      <div className="med-wrap">
        <header>
          <Eyebrow>석현이 대표 컨설턴트</Eyebrow>
          <h2 id="strengths-title">광고를 기획하고 병원을 운영했습니다.<br />
            <span>이제 병원의 AI를 직접 개발합니다.</span>
          </h2>
        </header>
        <div className="strength-list">
          <Link to="/about#campaign-career" className="strength">
            <div className="strength-media strength-portrait">
              <img src="/images/optimized-v1/consultant-480.webp" width="480" height="646"
                alt="석현이 대표 컨설턴트" loading="lazy" />
              <span aria-hidden="true">보건복지부<br/>대국민 캠페인<b>손씻기,<br/>30초의 기적</b></span>
            </div>
            <div className="strength-body">
              <h3>광고 기획</h3>
              <p><strong>300건</strong> 기업·기관 홍보컨설팅</p>
              <p className="strength-description">보건복지부 ‘손씻기, 30초의 기적’ 총괄 기획</p>
              <span className="strength-link">캠페인 기획 이력<ArrowUpRight size={17} aria-hidden="true"/></span>
            </div>
          </Link>
          <Link to="/report/cancer-journey-execution-manual" className="strength">
            <div className="strength-media strength-hospital">
              <img {...hospital.image!} sizes="(max-width: 767px) 32vw, 390px"
                width="1280" height="744" loading="lazy" />
              <span>{hospital.name} · 개원 기획 및 경영지원</span>
            </div>
            <div className="strength-body">
              <h3>병원 운영</h3>
              <p><strong>1,000명 이상</strong> 암환자 직접 상담</p>
              <p className="strength-description">암요양·암한방병원 총관리와 기획</p>
              <span className="strength-link">환자 여정 실행 매뉴얼<ArrowUpRight size={17} aria-hidden="true"/></span>
            </div>
          </Link>
          <Link to="/ax/medical#happy-care" className="strength">
            <div className="strength-media strength-software">
              <img src={office.base+'-900.webp'} width={office.width} height={office.height} alt={office.alt} loading="lazy"/>
              <img src={app.base+'-480.webp'} width={app.width} height={app.height} alt={app.alt} loading="lazy"/>
            </div>
            <div className="strength-body">
              <h3>AI 솔루션 개발</h3>
              <p><strong>자체 개발</strong> PVM · 해피라이프케어</p>
              <p className="strength-description">환자 질문 분석 · 환자 앱 · 병원 프로그램</p>
              <span className="strength-link">해피케어 화면 보기<ArrowUpRight size={17} aria-hidden="true"/></span>
            </div>
          </Link>
        </div>
        <nav className="strength-services" aria-label="병의원 홍보와 홈페이지 제작">
          <TextLink to="/marketing">병의원 홍보대행</TextLink>
          <TextLink to="/website">AI 최적화 홈페이지 제작</TextLink>
        </nav>
      </div>
    </section>
  );
}

function ServiceGuide() {
  const [selected, setSelected] = useState(medicalServices[0].id);
  return <section className="med-section consultation-guide">
    <div className="med-wrap">
      <SectionHeading eyebrow="Consulting services" title="병원 과제별 컨설팅">
        <TextLink to="/healthcare">컨설팅 자세히 보기</TextLink>
      </SectionHeading>
      <div className="guide-grid">
        <div className="guide-visual" aria-hidden="true">
          <img key={selected} src={'/images/service-photos-v1/'+selected+'-1200.webp'}
            alt="" loading="lazy" width="1200" height="675"/>
        </div>
        <div>
          {medicalServices.map(service => (
            <details key={service.id} name="ls-consulting-services" open={selected === service.id} onToggle={event => {
              if (event.currentTarget.open) setSelected(service.id);
            }}>
              <summary><span>{service.number}</span>
                {service.id === 'communication' ? '홍보대행·AI 최적화 홈페이지' : service.title}
                <Plus aria-hidden="true" size={20}/>
              </summary>
              <div className="guide-mobile-photo"><ServicePhoto kind={service.id}/></div>
              <p>{service.description}</p>
              <p><b>산출물 예시</b> {service.output}</p>
              <TextLink to={'/healthcare#'+service.id}>{service.title} 자세히 보기</TextLink>
            </details>
          ))}
        </div>
      </div>
    </div>
  </section>;
}

export function Home() {
  return <div className="med-site ls-home">
    <MedicalSEO title="병의원·암병원 컨설팅과 의료 AX" description={brand.description} path="/" />
    <ConsultingCover />
    <section className="med-section med-project-showcase">
      <div className="med-wrap">
        <SectionHeading eyebrow="SELECTED WORK" title="대표 수행 사례">
          <TextLink to="/projects">전체 수행 사례</TextLink>
        </SectionHeading>
        <div className="med-featured-grid">
          {featuredProjects.map((project, i) => (
            <Link className="med-featured-card" to={`/projects#${project.id}`} key={project.id}>
              <div className="med-featured-image">
                <img src={project.image!.src} srcSet={project.image!.srcSet}
                  sizes="(max-width: 767px) calc(100vw - 40px), 380px" alt={project.image!.alt}
                  width="720" height="480" loading="lazy" decoding="async" />
                <span>0{i + 1} / {project.category}</span>
              </div>
              <div className="med-featured-copy">
                <span className="med-caption">{project.records[0].year}</span>
                <h3>{project.name}</h3>
                <p>{project.records.map(record => record.scope).join(' · ')}</p>
                <div className="med-featured-footer"><span>수행 내용 보기</span><ArrowUpRight size={20}/></div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
    <ConsultantStrengths />
    <ServiceGuide />
    <PvmPractice />
    <section className="med-section">
      <div className="med-wrap med-split ax-teaser">
        <div>
          <Eyebrow>의료 AX 시연</Eyebrow>
          <h2>보호자가 보낸 입원 문의에<br/>누가 답할까요?</h2>
          <p className="med-lead">보호자가 해피라이프케어에서 병원 정보를 찾고 해피라이프 앱으로 입원 절차를 묻습니다. 병원 직원이 해피케어에서 문의를 확인하고 답하는 과정을 가상의 사례로 살펴보세요.</p>
          <TextLink to="/ax/medical">의료 AX 시연 보기</TextLink>
        </div>
        <CaseVisual id="happylifecare-platform" name="해피라이프케어 공개 정보 웹"/>
      </div>
    </section>
    <section className="med-section med-paper founder-career" id="founder" aria-labelledby="founder-title">
      <div className="med-wrap">
        <div className="med-founder med-home-founder">
          <figure className="med-portrait">
            <img src="/images/optimized-v1/consultant-960.webp" srcSet="/images/optimized-v1/consultant-480.webp 480w, /images/optimized-v1/consultant-768.webp 768w, /images/optimized-v1/consultant-960.webp 960w, /images/optimized-v1/consultant-1292.webp 1292w" sizes="(max-width: 767px) 128px, 189px" decoding="async" fetchPriority="low" alt="석현이 LS AX 컨설팅 대표 컨설턴트" loading="lazy" width="380" height="437" />
            <figcaption>석현이 · 대표 컨설턴트</figcaption>
          </figure>
          <header>
            <Eyebrow>대표 주요 이력</Eyebrow>
            <h2 id="founder-title">광고 기획부터<br />병원 운영까지</h2>
            <p className="med-lead">삼성·LG 신제품 발표회 자료를 기획하고 보건복지부의 대국민 캠페인 ‘손씻기, 30초의 기적’을 총괄 기획했습니다. 암요양·암한방병원에서는 총관리와 기획을 맡았습니다.</p>
          </header>
        </div>
        <p className="founder-approach">병원 분야에 진출하기 전 <strong>기업·기관 홍보컨설팅 300건</strong>을 맡으며 복잡한 내용을 쉽게 전달하는 법을 익혔습니다. 암환자 1,000명 이상을 직접 상담하며 <strong>환자가 병원을 선택하기 전에 무엇을 묻는지</strong> 배웠습니다. 그래서 병동에 가면 이렇게 묻습니다. “처음 오신 분이 내일 일정을 걱정하실 때는 어떻게 도와드리세요?” 그 답에 담긴 병원만의 이야기를 환자와 보호자가 이해하기 쉬운 글과 영상으로 전합니다.</p>
        <CampaignHighlights />
        <TextLink to="/about">대표 이력과 일하는 방식</TextLink>
      </div>
    </section>
    <Credentials />
    <section className="med-contact-band"><div className="med-wrap">
      <div><Eyebrow>병의원 홍보 상담</Eyebrow><h2>우리 병원은 검색에서 어떻게 보일까요?</h2></div>
      <DiagnosisActions/>
    </div></section>
    <nav className="med-wrap secondary-paths" aria-label="지역 및 산업별 서비스">
      <TextLink to="/jeju">제주 병의원 홍보·오피스</TextLink>
      <TextLink to="/ax/cases">산업별 AX 사례</TextLink>
    </nav>
  </div>;
}
