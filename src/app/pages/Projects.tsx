
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { ActionLink, ContactBand, MedicalSEO, PageHero, SectionHeading, TextLink } from '../components/medical/MedicalUI';
import { orderedProjects } from '../data/hospitalProjects';
const tasks: Record<string, string> = {
  'seoul-healing': '암특화 요양병원 개원과 홍보·경영지원',
  'rusk-seoul': '암병동 유치와 의료진·스태프 교육',
  beautiful: 'AI 검색을 고려한 한방병원 홈페이지 구축',
  'gapyeong-sansok': '병원 개원 및 운영 기획',
  mokto: '암특화 한방병원 개원 준비',
  baekse: '암특화 요양병원 홍보 및 경영지원',
  nature: '홈페이지 제작과 온라인 홍보',
  'heungdeok-woori': '홈페이지 제작과 온라인 홍보',
  amina: '암특화 병원 개원 준비',
  webiang: '암특화 병원 개원 준비',
  'onco-plus': '암특화의원 온라인 브랜딩'
};

export function Projects() {
  const [filter, setFilter] = useState('전체');
  const {
    hash
  } = useLocation();
  useEffect(() => {
    if (hash) setFilter('전체');
  }, [hash]);
  const projects = orderedProjects.filter(p => filter === '전체' || p.tags.includes(filter));
  return <div className="med-site"><MedicalSEO title="병원컨설팅 프로젝트" description="암요양병원·한방병원·재활병원의 개원 기획과 홍보·경영지원 등 주요 수행 이력을 소개합니다." path="/projects" />
    <PageHero eyebrow="HOSPITAL PROJECTS" title={<>개원 기획부터 홍보까지<br /><span>병원컨설팅 프로젝트</span></>} text="암요양병원·한방병원·재활병원의 개원을 준비하고 홍보와 경영을 지원한 경험을 소개합니다."><div className="med-actions"><ActionLink to="/contact?topic=diagnosis">병원컨설팅 문의</ActionLink></div></PageHero>
    <section className="med-section med-portfolio-section"><div className="med-wrap"><SectionHeading eyebrow="HOSPITAL PORTFOLIO" title="병원이 맡긴 과제와 수행 이력" text="수행 당시의 과제와 맡은 일을 정리했습니다. 공개할 수 있는 산출물은 해당 사례에 함께 표시했습니다." /><div className="med-filters" aria-label="프로젝트 분야">{['전체', '개원·기획', '홍보·경영지원', '재활 연계'].map(f => <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>)}</div><p className="med-caption" role="status" style={{
          marginBottom: 22
        }}>{projects.length}개의 주요 수행 사례</p><div className="med-project-grid">{projects.map((p, index) => <article id={p.id} className="med-project" key={p.id}>{p.image && <figure className="med-project-image"><img src={p.image.src} srcSet={p.image.srcSet} sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1180px) 46vw, 560px" decoding="async" fetchPriority="low" alt={p.image.alt} loading="lazy" width="720" height="405" /></figure>}<div className="med-project-content"><div className="med-project-kicker"><span className="med-caption">{p.category}</span><span className="med-project-index">{String(index+1).padStart(2, '0')}</span></div><h2>{p.name}</h2>
          <dl className="work-record">
            <dt>병원의 과제</dt><dd>{tasks[p.id]}</dd>
            <dt>LS가 실제 맡은 일</dt>
            <dd>{p.records.map(r => <p key={r.scope}>{r.year && <time>{r.year}년 · </time>}{r.scope}</p>)}</dd>
            {p.id === 'beautiful' && p.website && <>
              <dt>공개 가능한 산출물</dt>
              <dd><a className="med-text-link" href={p.website} target="_blank" rel="noopener noreferrer">뷰티풀한방병원 홈페이지 ↗</a></dd>
            </>}
          </dl><div className="med-mini-tags">{p.tags.map(t => <span key={t}>{t}</span>)}</div>{p.website && p.id !== 'beautiful' && <a className="med-text-link med-project-website" href={p.website} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} 홈페이지 새 창으로 보기`}>병원 홈페이지 ↗</a>}</div></article>)}</div><p className="med-note">공개된 주요 수행 사례입니다. 수행 당시의 기관명·연도·과업 기준이며, 대표의 전체 수행 이력과는 집계 범위가 다릅니다.</p><div className="med-actions"><TextLink to="/about">대표의 전체 경력 보기</TextLink></div></div></section>
    <section className="med-section med-paper"><div className="med-wrap med-inline-banner"><div><h3>앱과 업무 플랫폼의 개발 경험도 살펴보세요.</h3><p>의료 AX와 타 산업의 기술사례는 AX 메뉴에서 소개합니다.</p></div><TextLink to="/ax">AX 개발 사례</TextLink></div></section><ContactBand /></div>;
}
