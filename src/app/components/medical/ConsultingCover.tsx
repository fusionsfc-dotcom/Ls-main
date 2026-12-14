import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin, Megaphone, PanelsTopLeft, Workflow } from 'lucide-react';
import { ActionLink, TextLink } from './MedicalUI';
import { DiagnosisActions } from '../Inquiry';
import { ConsultantExperience } from './ConsultantExperience';

const chapters = [
  {
    image: 'opening', alt: '병원 개원 계획과 도면을 검토하는 상담 장면 예시',
    label: 'Healthcare Consulting',
    title: ['제주 병의원 홍보부터', '전국 암병원 운영까지'],
    copy: '제주 병의원의 검색 노출부터 전국 암병원의 개원과 운영, 병원 업무 AI 전환까지. 환자의 질문을 바탕으로 병원이 쌓아 온 노력과 성과를 과장 없이 전합니다.',
    action: '병원 운영 진단 문의', to: '/contact?topic=diagnosis',
    more: '수행 사례 보기', detail: '/projects'
  },
  {
    image: 'communication', alt: '병원 사진과 홈페이지 자료를 검토하는 장면 예시',
    label: 'Hospital Communications',
    title: ['환자를 위해 해 온 일,', '병원의 이야기로 전합니다'],
    copy: '의료진과 직원에게 직접 들은 이야기로 블로그와 영상을 만들고, 환자가 찾는 진료 정보를 홈페이지에 담습니다.',
    action: '홍보대행 상담', to: '/contact?topic=marketing',
    more: '홈페이지 제작 보기', detail: '/website'
  },
  {
    image: 'digital', alt: '병원 담당자가 상담 자료를 확인하는 장면 예시',
    label: '암병원 상담 사례 · 의료 AX',
    title: ['보호자의 입원 문의에', '병원은 어떻게 답할까요?'],
    copy: '보호자가 남긴 질문을 병원 직원이 확인하고 답변하는 과정을 환자 앱과 병원 프로그램에서 살펴보세요.',
    action: '의료 AX 시연 보기', to: '/ax/medical#inquiry-demo',
    more: '해피케어 시연 문의', detail: '/contact?topic=happycare'
  }
];

export function ConsultingCover() {
  const [index, setIndex] = useState(0);
  const touch = useRef<{x:number; y:number} | null>(null);
  const chapter = chapters[index];
  const step = (by: number) => setIndex(i => (i + by + chapters.length) % chapters.length);
  const image = '/images/service-photos-v1/' + chapter.image;
  return (
    <section className="ls-cover" aria-label="LS컨설팅 주요 서비스">
      <div className="cover-stage" aria-roledescription="슬라이드 쇼" role="group" aria-label="분야별 소개"
        onTouchStart={event => {
          const first = event.touches[0];
          touch.current = event.touches.length === 1 && !(event.target as Element).closest('button,a')
            ? {x:first.clientX, y:first.clientY} : null;
        }}
        onTouchCancel={() => { touch.current = null; }}
        onTouchEnd={event => {
          const start = touch.current;
          touch.current = null;
          if (!start) return;
          const dx = event.changedTouches[0].clientX - start.x;
          const dy = event.changedTouches[0].clientY - start.y;
          if (Math.abs(dx) > Math.max(52, Math.abs(dy)*2)) step(dx < 0 ? 1 : -1);
        }}>
        <div className="cover-photo">
          <img key={image} className={'cover-' + chapter.image} src={image+'-1200.webp'}
            srcSet={image+'-480.webp 480w, '+image+'-768.webp 768w, '+image+'-1200.webp 1200w'}
            sizes="(max-width: 767px) 100vw, 67vw" width="1200" height="675" fetchPriority="high" alt={chapter.alt} />
        </div>
        <svg className="cover-lines" viewBox="0 0 900 320" fill="none" preserveAspectRatio="none" aria-hidden="true">
          {Array.from({length:16}, (_,i) => <path key={i} stroke="currentColor" strokeWidth=".9"
            d={`M0 ${338+i*5} C305 ${165+i*12} 544 ${445-i*10} 925 ${12+i*7}`} />)}
        </svg>
        <div className="med-wrap cover-layout">
          <div aria-live="polite" aria-atomic="true">
            <div key={chapter.image} className="cover-story">
              <p className="cover-kicker" lang={index===2?'ko':'en'}>{chapter.label}</p>
              <h1>{chapter.title[0]} <br/>{chapter.title[1]}<b aria-hidden="true" /></h1>
              <p className="cover-intro">{chapter.copy}</p>
              {index === 0 ? <DiagnosisActions/> : <div className="med-actions">
                <ActionLink to={chapter.to}>{chapter.action}</ActionLink>
                <ActionLink to={chapter.detail} secondary>{chapter.more}</ActionLink>
              </div>}
            </div>
          </div>
          <Link to="/jeju" className="home-jeju">
            <MapPin size={17} aria-hidden="true" /><span>제주 병의원 홍보대행 · <strong>첫 달 0원</strong> →</span>
          </Link>
          <div className="cover-controls">
            <span aria-hidden="true">0{index+1}</span>
            <span className="cover-progress" aria-hidden="true"><i style={{width: (index+1)*100/chapters.length+'%'}} /></span>
            <span aria-hidden="true">0{chapters.length}</span>
            <button type="button" aria-label="이전 서비스 소개" onClick={()=>step(-1)}><ArrowLeft size={20}/></button>
            <button type="button" aria-label="다음 서비스 소개" onClick={()=>step(1)}><ArrowRight size={20}/></button>
          </div>
        </div>
      </div>
      <div className="med-wrap clinic-audiences">
        <article>
          <h2>제주 병의원 원장님께</h2>
          <p>검색 노출, 플레이스, 블로그, 홈페이지를 무료 진단으로 먼저 확인하세요. 첫 1개월 0원 패키지도 있습니다.</p>
          <TextLink to="/contact?topic=free-diagnosis">무료 온라인 진단 받기</TextLink>
          <TextLink to="/jeju">제주 전용 페이지 보기</TextLink>
        </article>
        <article>
          <h2>암요양·암재활 병원 원장님께</h2>
          <p>개원 기획부터 상담 체계, 직원교육, 홍보와 AX까지 운영 과제를 함께 설계합니다.</p>
          <TextLink to="/contact?topic=diagnosis">병원 운영 진단 문의</TextLink>
        </article>
      </div>
      <nav className="home-offers med-wrap" aria-label="병의원 홍보·홈페이지·업무 AX 바로가기">
        <Link to="/marketing"><Megaphone/><strong>병의원 <br/>홍보대행</strong><span>취재 예시와 견적 기준</span><ArrowUpRight/></Link>
        <Link to="/website"><PanelsTopLeft/><strong>AI 최적화 <br/>홈페이지</strong><span>콘텐츠 기획과 구축 사례</span><ArrowUpRight/></Link>
        <Link to="/ax/medical#inquiry-demo"><Workflow/><strong>병원 업무 <br/>AX 설계</strong><span>암병원 입원 상담 시연</span><ArrowUpRight/></Link>
      </nav>
      <div className="cover-proof"><div className="med-wrap">
        <ConsultantExperience />
        <TextLink to="/#hospital-marketing">광고 기획 · 병원 운영 · AI 개발 이력 보기</TextLink>
      </div></div>
    </section>
  );
}
