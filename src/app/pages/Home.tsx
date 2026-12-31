import { observeReveals } from '../components/experience/scrollReveal';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Phone, Plus } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { MedicalSEO } from '../components/medical/MedicalUI';
import { brand } from '../data/medicalPositioning';
import { hospitalProjects } from '../data/hospitalProjects';
import { useConsult } from '../components/ConsultContext';

const banners = [
  [
    'opening',
    '대형병원 컨설팅부터',
    '로컬의원 홍보대행까지',
    '대형병원과 로컬의원은 어떤 컨설팅을 받을 수 있나요?',
  ],
  [
    'communication',
    '커뮤니티 기반 홈페이지와',
    'SNS 브랜드 마케팅',
    '커뮤니티 홈페이지와 SNS를 함께 운영할 수 있나요?',
  ],
  ['digital', '병원 업무의 AI 전환', 'AI 상담과 AI 오피스', 'AI 상담과 AI 오피스는 어떻게 쓰나요?'],
];
const projects: [id: string, detail?: string][] = [
  ['seoul-healing', '개원 기획 · 홍보 · 경영지원'],
  ['happy', '의료 AX · 환자용 웹과 앱'],
  ['beautiful'],
  ['nature', '홈페이지 제작 · 온라인 홍보대행'],
  ['rusk-seoul', '암병동 유치 · 직원 교육'],
  ['heungdeok-woori'],
];
const services = [
  [
    '병의원 홍보대행',
    '직원이 매일 하는 일 중 환자가 궁금해하는 이야기를 찾아 블로그와 짧은 영상으로 전합니다.',
    'communication',
    '/marketing',
  ],
  [
    'AI 최적화 홈페이지',
    '보호자가 자주 찾는 준비물과 입원 절차를 질문별로 정리합니다. 답을 읽은 자리에서 바로 문의할 수 있도록 설계합니다.',
    'digital',
    '/website',
  ],
  [
    '암특화병원 개원·운영',
    '첫 전화에서 자주 받는 질문을 모아 누가 답할지 정합니다. 상담 담당자와 병동이 함께 쓸 안내 기준을 만듭니다.',
    'consultation',
    '/healthcare',
  ],
  [
    '병원 업무 AX',
    '입원 문의 예시를 바탕으로 AI가 정리할 내용과 직원이 직접 확인할 항목을 나눕니다.',
    'training',
    '/ax/medical',
  ],
];
const diagnosis = '/contact?topic=free-diagnosis';

function Photo({
  name,
  active,
  hero = false,
  first = false,
}: {
  name: string;
  active: boolean;
  hero?: boolean;
  first?: boolean;
}) {
  const path = '/images/service-photos-v1/' + name;
  return (
    <img
      alt=""
      className={active ? 'show' : ''}
      src={path + '-1200.webp'}
      srcSet={[480, 768, 1200].map((w) => path + '-' + w + '.webp ' + w + 'w').join(', ')}
      sizes={'(max-width:850px) 92vw, ' + (hero ? '56vw' : '47vw')}
      {...{ fetchpriority: first ? 'high' : 'low' }}
      loading={hero ? 'eager' : 'lazy'}
    />
  );
}

function HeroFilm({ ready }: { ready: boolean }) {
  const { ask, open } = useConsult();
  const location = useLocation();
  const film = useRef<HTMLElement>(null);
  const start = useRef<number[] | null>(null);
  const [index, setIndex] = useState(0);
  const [manual, setManual] = useState(false);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const auto = ready && visible && !manual && !paused && !open && !location.state?.lsDetail;
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let inView = true;
    const sync = () => setVisible(inView && !document.hidden && !reduced.matches);
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(film.current!);
    reduced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => {
      observer.disconnect();
      reduced.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);
  useEffect(() => {
    if (!auto) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % banners.length), 3000);
    return () => window.clearInterval(timer);
  }, [auto]);
  function select(i: number) {
    setManual(true);
    setIndex((i + banners.length) % banners.length);
  }
  const [, title, subtitle, question] = banners[index];
  return (
    <figure
      className={'film' + (auto ? '' : ' paused')}
      ref={film}
      aria-label="LS AX의 세 가지 서비스"
      aria-roledescription="롤링 배너"
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false);
      }}
      onKeyDown={(e) => {
        if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
        e.preventDefault();
        const next = (index + (e.key === 'ArrowLeft' ? -1 : 1) + banners.length) % banners.length;
        select(next);
        film.current?.querySelectorAll('figcaption button')[next].focus({ preventScroll: true });
      }}
      onTouchStart={(e) => {
        start.current = [e.touches[0].clientX, e.touches[0].clientY];
      }}
      onTouchEnd={(e) => {
        if (!start.current) return;
        const [x, y] = start.current;
        start.current = null;
        const dx = e.changedTouches[0].clientX - x;
        if (Math.abs(dx) > 45 && Math.abs(e.changedTouches[0].clientY - y) < 45)
          select(index + (dx < 0 ? 1 : -1));
      }}
    >
      {banners.map(([name], i) => (
        <Photo name={name} key={name} active={index === i} hero first={i === 0} />
      ))}
      <button id="heroTalk" onClick={() => ask(question)}>
        <span id="caption" key={index}>
          {title}
          <br />
          {subtitle}
        </span>
        <span className="talklink">
          AI 상담하기 <ArrowUpRight />
        </span>
      </button>
      <figcaption className="dots" role="group" aria-label="배너 선택">
        {banners.map(([name, a, b], i) => (
          <button key={name} aria-current={i === index} aria-label={a + ' ' + b} onClick={() => select(i)} />
        ))}
      </figcaption>
    </figure>
  );
}

function Work() {
  const rail = useRef<HTMLDivElement>(null);
  function slide(direction: number) {
    const el = rail.current!;
    const max = el.scrollWidth - el.clientWidth,
      x = el.scrollLeft;
    const step = el.children[1].getBoundingClientRect().left - el.children[0].getBoundingClientRect().left;
    el.scrollTo({
      left: direction > 0 && x >= max - 2 ? 0 : direction < 0 && x < 2 ? max : x + direction * step,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }
  return (
    <section className="wrap work" id="work">
      <div className="row sectionhead">
        <h2>함께한 프로젝트</h2>
        <div className="actions">
          <button className="round" aria-label="이전 프로젝트" onClick={() => slide(-1)}>
            <ChevronLeft />
          </button>
          <button className="round" aria-label="다음 프로젝트" onClick={() => slide(1)}>
            <ChevronRight />
          </button>
        </div>
      </div>
      <div className="rail" ref={rail}>
        {projects.map(([id, detail]) => {
          const product = id === 'happy';
          const project = hospitalProjects.find((p) => p.id === id);
          const img = project?.image;
          return (
            <Link className="project" to={product ? '/ax/medical' : '/projects#' + id} key={id}>
              <span className={'art' + (product ? ' app' : '')}>
                {product ? (
                  <>
                    <img src="/images/editorial-v1/happylife-960.webp" alt="병원 정보 웹" loading="lazy" />
                    <img
                      src="/images/happylife-app-v1/home-480.webp"
                      alt="해피라이프 앱 예시"
                      loading="lazy"
                    />
                  </>
                ) : (
                  img && (
                    <img
                      {...img}
                      sizes="(max-width:570px) 80vw,(max-width:1100px) 52vw, 30vw"
                      loading="lazy"
                    />
                  )
                )}
                <span className="round">
                  <ArrowUpRight />
                </span>
              </span>
              <b>{product ? '해피라이프케어' : project?.name}</b>
              <small>{detail ?? project?.category}</small>
            </Link>
          );
        })}
      </div>
      <Link className="link all-work" to="/projects">
        전체 수행 사례 보기 <ArrowRight />
      </Link>
    </section>
  );
}

function Services() {
  const [selected, setSelected] = useState(0);
  const [expanded, setExpanded] = useState(true);
  const stage = useRef<HTMLElement>(null);
  const previousPhoto = useRef(selected);
  useEffect(() => {
    if (!stage.current || selected === previousPhoto.current) return;
    previousPhoto.current = selected;
    const rect = stage.current.getBoundingClientRect();
    if (rect.bottom > 75 && rect.top < innerHeight - 96)
      stage.current.dispatchEvent(new Event('ax:photo', { bubbles: true }));
  }, [selected]);
  return (
    <section className="panel" id="services">
      <div className="wrap duo" id="hospital-marketing">
        <figure ref={stage}>
          <div className="ax-photo-stage">
            {services.map(([, , name], i) => (
              <Photo key={name} name={name} active={selected === i} />
            ))}
            <small>작업 과정 예시</small>
          </div>
        </figure>
        <div>
          <div className="over">LS의 일하는 방식</div>
          <h2>
            병원에서는 매일 하는 일,
            <br />
            환자에게는 첫 경험입니다.
          </h2>
          {services.map(([title, body, , path], i) => (
            <div key={path} className="choice">
              <button
                aria-expanded={expanded && selected === i}
                aria-controls={'service-' + i}
                onClick={() => {
                  setExpanded(i !== selected || !expanded);
                  setSelected(i);
                }}
              >
                {title}
                <Plus />
              </button>
              <div id={'service-' + i} aria-hidden={!expanded || selected !== i}>
                <div>
                  <p>{body}</p>
                  <Link
                    to={path}
                    tabIndex={expanded && selected === i ? 0 : -1}
                    className="link"
                    aria-label={title + ' 자세히 보기'}
                  >
                    자세히 보기 <ArrowRight />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Founder() {
  return (
    <section className="wrap person" id="about">
      <div id="founder">
        <div className="over">석현이 · 대표 컨설턴트</div>
        <h2>
          <span>병원 컨설팅과 대기업 홍보기획 경험에</span>
          <span>에이전트 AI의 실행력을 더했습니다.</span>
        </h2>
        <p>
          <strong>1,000명이 넘는 환자</strong>를 직접 상담하며 병원이 선택되는 이유를 현장에서 배웠습니다.
          100병상급 병원 개원 컨설팅 <strong>5건</strong>과 병의원 브랜드 마케팅(홍보 등){' '}
          <strong>20여 건</strong>을 수행했습니다.
        </p>
        <p>
          국내외 대기업과 정부기관의 홍보 프로젝트를 <strong>300건 이상</strong> 기획했습니다. 이 경험과 자체{' '}
          <span>웹·AI</span> 개발 역량을 바탕으로 로컬의원부터 대형 암병원까지 <span>AI 에이전트</span>{' '}
          홈페이지와 <span>운영 시스템</span>, 환자가 먼저 찾는 마케팅 구조를 만듭니다.
        </p>
        <div className="nums">
          <div>
            <b>1,000명+</b>
            <small>환자 직접 상담</small>
          </div>
          <div>
            <b>5건</b>
            <small>100병상급 병원 개원 컨설팅</small>
          </div>
          <div>
            <b>20여 건</b>
            <small>병의원 브랜드 마케팅</small>
          </div>
          <div>
            <b>300건 이상</b>
            <small>대기업·정부기관 홍보 기획</small>
          </div>
        </div>
        <Link className="link" to="/about#campaign-career">
          대표 이력 보기 <ArrowRight />
        </Link>
      </div>
      <div className="founder-photo">
        <img src="/images/optimized-v1/consultant-768.webp" loading="lazy" alt="석현이 대표" />
      </div>
    </section>
  );
}

const useBeforePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function Home() {
  const root = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useBeforePaint(() => observeReveals(root.current!, () => setReady(true)), []);
  return (
    <div ref={root} className="ax-home">
      <MedicalSEO title="병의원·암병원 컨설팅과 의료 AX" description={brand.description} path="/" />
      <section className="hero wrap">
        <div className="intro">
          <h1>
            검색되는 병원에서
            <br />
            <span>선택되는 병원으로</span>
          </h1>
          <p>
            개원·운영 경험에 AI 전환(AX)을 더해, <span>병/의원의</span> 홍보와 상담·예약까지 직접 만듭니다.
          </p>
          <div className="actions">
            <Link className="pill blue" to={diagnosis}>
              무료 온라인 진단 <ArrowRight />
            </Link>
            <Link className="pill" to="/contact?topic=diagnosis">
              개원·운영 상담
            </Link>
          </div>
        </div>
        <div className="film-frame">
          <HeroFilm ready={ready} />
        </div>
      </section>
      <Work />
      <Services />
      <Founder />
      <section id="diagnosis">
        <div className="wrap">
          <h2>
            환자가 우리 병원을 찾은 뒤,
            <br />
            문의까지 쉽게 할 수 있을까요?
          </h2>
          <p>
            환자와 보호자가 보는 검색 결과와 홈페이지를 살펴보고, 문의나 예약이
            어려워지는 지점과 먼저 고칠 한 가지를 알려드립니다.
          </p>
          <div className="actions">
            <Link className="pill blue" to={diagnosis}>
              무료 온라인 진단
            </Link>
            <a className="pill" href={brand.dial}>
              <Phone />
              전화 문의
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
