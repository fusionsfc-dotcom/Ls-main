import { useState } from 'react';
import { ArrowDown, ArrowUpRight, FileText, Film, Link2, Search, Smartphone } from 'lucide-react';
import { Link } from 'react-router';
import { ActionLink, Eyebrow, FaqList, faqSchema, MedicalSEO, TextLink } from '../components/medical/MedicalUI';
import { ConsultantExperience } from '../components/medical/ConsultantExperience';
import { hospitalProjects } from '../data/hospitalProjects';

const services = {
  marketing: {
    name: '병의원 홍보대행',
    title: <>늘 해 오신 일에<br /><span>병원만의 이야기가 있습니다</span></>,
    description: '“입원 첫날 저녁엔 환자분과 어떤 얘기를 나누세요?” 편안한 대화 속에서 환자에게 도움이 되는 이야기를 찾아 블로그 글과 영상에 담습니다.',
    estimate: '월 발행 편수와 취재·촬영 횟수로 대행료를 산정합니다. 유료 광고비는 따로 안내합니다.',
    intent: 'estimate',
    intentLabel: '대행 견적 문의',
    cta: '홍보대행 문의',
    example: '취재 대화 예시',
    proof: '보건복지부 ‘손씻기, 30초의 기적’ 캠페인 기획을 총괄한 석현이 대표는 암요양·암한방병원에서 총관리와 기획을 맡았습니다. 병원에서 당연하게 여겨 온 일도 환자의 눈으로 다시 봅니다. 실제로 하는 일인지, 어떤 점이 환자에게 도움이 되는지 병원과 함께 확인한 뒤 공개합니다.',
    scope: '취재부터 발행 후 점검까지',
    steps: [
      ['취재 주제 선정', '병원이 공들여 온 일과 환자가 자주 묻는 질문을 함께 살펴봅니다. 그중 공개할 수 있는 사례와 자료를 골라 취재 주제를 정합니다.', '채널별 콘텐츠 목록 · 월간 주제표'],
      ['현장 취재', '직원이 실제로 안내하는 순서와 공간을 확인합니다. 촬영할 장소와 공개 범위는 병원과 미리 정합니다.', '인터뷰 질문지 · 촬영 목록'],
      ['제작과 발행', 'AI로 취재 내용을 정리하고 편집자가 원고를 다듬습니다. 병원 검토 후 홈페이지 원문을 네이버 블로그, 유튜브 쇼츠, 인스타그램 릴스 등으로 나눠 발행합니다.', '원고 · 영상 대본 · 채널별 게시물'],
      ['반응 분석', '어떤 글에서 진료 안내를 읽고 상담 버튼을 눌렀는지 확인합니다. 상담실에서 다시 나온 질문은 다음 취재에 반영합니다.', '월간 분석 보고서 · 다음 달 개선안']
    ],
    projects: ['seoul-healing','baekse'],
    faq: [
      {question:'기존 블로그를 유지해도 되나요?', answer:'네. 기존 글에서 계속 활용할 정보와 수정할 내용을 구분합니다. 병원 계정의 운영 권한과 발행 절차를 확인한 뒤 필요한 채널부터 맡습니다.'},
      {question:'원장과 직원은 어디까지 참여하나요?', answer:'병원은 자주 받는 질문과 실제 업무 절차를 알려주고 공개 전 사실관계를 확인합니다. LS는 취재 질문과 초안, 촬영 계획을 준비해 한 번에 검토할 수 있게 정리합니다.'},
      {question:'환자 사진이나 치료 후기가 꼭 필요한가요?', answer:'필요하지 않습니다. 직원의 설명과 병원 공간만으로도 안내 과정을 보여줄 수 있습니다. 환자 정보가 담긴 상담 원문이나 의무기록은 홍보 소재로 받지 않습니다.'},
      {question:'홍보대행 비용은 어떻게 정하나요?', answer:'운영 채널, 월간 발행 편수, 현장 취재와 촬영 횟수에 따라 견적을 냅니다. 유료 광고 집행이나 별도 영상 제작이 필요하면 해당 비용을 구분해 안내합니다.'}
    ],
    start: '환자에게 꼭 들려주고 싶은 이야기가 있나요?',
    prompt: '병원에서 꾸준히 해 온 일이나 새로 시작한 프로그램을 알려주세요. 어떤 장면을 글과 영상으로 담을지 함께 정합니다.',
  },
  website: {
    name: 'AI 최적화 홈페이지 제작',
    title: <>환자가 궁금해하는 일을<br /><span>사진과 문답으로 보여줍니다</span></>,
    description: '의료진과 직원이 들려준 이야기를 바탕으로 진료와 돌봄 과정을 소개합니다. 검색엔진과 AI도 읽을 수 있게 구성하고 진료 안내에서 바로 상담으로 연결합니다.',
    estimate: '페이지 수와 촬영·예약 연동 범위에 따라 제작비가 달라집니다. 유지관리비는 별도로 안내합니다.',
    intent: 'renewal',
    intentLabel: '개편 견적 문의',
    cta: '홈페이지 제작 문의',
    example: '콘텐츠 예시',
    proof: '삼성·LG 신제품 발표회 자료를 기획한 석현이 대표는 암요양·암한방병원에서 기획 업무를 맡고 암환자 1,000명 이상을 직접 상담했습니다. 환자가 어떤 순서로 질문하는지 알기에, 각 진료 페이지에서 먼저 보여줄 정보와 직원에게 직접 문의할 내용을 구분합니다.',
    scope: '환자의 검색부터 병원 예약까지',
    steps: [
      ['메뉴 설계', '직원이 쓰는 부서명과 환자가 검색하는 말을 비교합니다. 첫 화면에서 진료 분야, 의료진, 시간, 위치와 문의 방법을 찾을 수 있게 배치합니다.', '메뉴 구조도 · 모바일 화면 설계안'],
      ['콘텐츠 제작', '의료진과 확인한 진료 절차를 사진, 영상, 문답으로 구성합니다. 병원이 직접 새 소식과 자주 묻는 질문을 갱신할 수 있게 합니다.', '진료 상세 페이지 · 병원 소식 · 문답 게시판'],
      ['검색과 AI 최적화', '주제마다 고유 주소와 제목을 부여하고, 공개 답변을 검색 로봇이 읽을 수 있는 HTML로 제공합니다. 사이트맵과 구조화 데이터를 점검하고 비공개 상담은 분리합니다.', '페이지별 검색 설정 · 색인 점검표'],
      ['상담 연결과 운영', '스마트폰과 PC에서 전화, 카카오톡, 기존 예약 서비스 연결을 확인합니다. 공개 후에는 검색 유입과 문의 버튼 클릭을 따로 살펴봅니다.', '연결 테스트 결과 · 운영 매뉴얼']
    ],
    projects: ['beautiful','onco-plus'],
    faq: [
      {question:'AI 최적화는 챗봇을 설치한다는 뜻인가요?', answer:'우선 병원이 확인한 정보를 검색엔진과 AI가 읽기 쉽게 정리합니다. 24시간 대화형 AI 안내를 원하면 공개 자료로 답변할 범위와 직원이 이어받을 질문을 따로 정합니다.'},
      {question:'검색 상위 노출이나 AI 답변 인용을 보장하나요?', answer:'검색 순위와 답변 인용은 각 플랫폼이 결정합니다. LS는 공개 페이지를 수집할 수 있는지, 정보가 최신인지, 검색 후 필요한 안내와 상담에 도달하는지 점검합니다.'},
      {question:'기존 홈페이지와 예약 시스템은 어떻게 되나요?', answer:'유지할 주소와 이전할 글을 먼저 정리하고 주소가 바뀌면 이동 경로를 설정합니다. 기존 예약 링크를 우선 활용하고 실시간 예약이나 EMR 연동은 제공사의 지원 범위를 확인한 뒤 제안합니다.'},
      {question:'제작비와 유지관리비는 어떻게 정하나요?', answer:'제작할 페이지 수, 촬영과 원고 작업, 예약 연동 범위로 초기 비용을 산정합니다. 서버 운영, 콘텐츠 갱신, 검색 점검 등 오픈 이후 맡길 업무는 별도로 정합니다.'}
    ],
    start: '어떤 진료 과정을 가장 먼저 보여주고 싶으세요?',
    prompt: '병원이 공들여 온 진료 분야와 환자가 자주 묻는 질문을 알려주세요. 개원을 준비 중이라면 새로 시작할 진료 프로그램도 좋습니다.',
  }
};

type Service = keyof typeof services;
const examples = [
  {
    label:'입원 상담', question:'입원 첫날 저녁엔 환자분과 어떤 얘기를 나누세요?',
    staff:'병동 간호사', answer:'내일 몇 시에 어디로 가야 하는지 많이 물어보세요. 그래서 저녁에 일정표를 같이 보면서 첫 일정에 동그라미를 쳐 드려요.',
    marketing:['입원 첫날 저녁, 간호사가 일정표에 동그라미를 그리는 이유', '빈 일정표를 놓고 간호사가 첫 일정의 시간과 장소를 짚어 주는 모습을 촬영합니다.', '보호자도 다음 날 일정을 어떻게 확인할 수 있는지 안내합니다.'],
    website:['입원 첫날, 내일 일정은 어떻게 확인하나요?', '예시 일정표에 첫 일정과 장소를 표시하고, 간호사와 함께 확인하는 과정을 소개합니다.', '입원 첫날 안내 보기 → 입원 상담 문의']
  },
  {
    label:'외래 재활', question:'재활의학과에 처음 오신 분이 제일 먼저 물어보시는 게 뭔가요?',
    staff:'접수 직원', answer:'치료실이 어디냐고 많이 물으세요. 엘리베이터가 두 대라서, 접수할 때 어느 쪽을 타실지 사진으로 보여드려요.',
    marketing:['재활의학과 접수대에 엘리베이터 사진이 있는 이유', '접수 직원이 사진을 보여 주고 치료실까지 가는 길을 따라 걷습니다.', '초진 안내에 같은 사진과 층별 약도를 실어 미리 길을 확인할 수 있게 합니다.'],
    website:['재활의학과 접수 후 치료실 가는 길', '접수대에서 보이는 두 엘리베이터 사진에 방향을 표시하고, 내릴 층과 치료실 입구를 보여줍니다.', '치료실 위치 확인 → 외래 예약 문의']
  },
  {
    label:'보호자 방문', question:'보호자분께 주차 안내를 하실 때 꼭 덧붙이는 말이 있나요?',
    staff:'안내 직원', answer:'주말엔 주차장에서 병동으로 가는 출입구가 달라요. 길을 또 찾지 않으시게 주말에 열리는 문 사진을 보내드려요.',
    marketing:['주말 면회, 주차장에서 이 문을 찾으세요', '안내 직원과 주차장에서 주말 출입구까지 걸으며 눈에 띄는 표지판을 촬영합니다.', '홈페이지에서 최신 면회 시간과 출입구를 확인할 수 있게 합니다.'],
    website:['주말 면회와 주차 안내', '주말에 여는 출입구 사진과 주차장부터 병동까지 가는 길, 면회 시간을 함께 보여줍니다.', '주차장 지도 열기 → 필요할 때 안내 데스크에 전화']
  }
];

function WorkExample({kind}: {kind:Service}) {
  const [index, setIndex] = useState(0);
  const sample = examples[index];
  const labels = kind === 'marketing' ? ['블로그 제목','숏폼 촬영안','홈페이지 연결'] : ['검색용 제목','모바일 첫 화면','다음 행동'];
  const icons = kind === 'marketing' ? [FileText,Film,Link2] : [Search,Smartphone,ArrowUpRight];
  return <section id="example" className="med-section offer-example">
    <div className="med-wrap offer-columns">
      <div>
        <Eyebrow>{services[kind].example}</Eyebrow>
        <h2>{kind === 'marketing' ? '대화에서 글과 영상의 소재를 찾습니다' : '직원의 설명을 환자가 찾는 정보로 만듭니다'}</h2>
        <p>아래 대화는 취재 방식을 보여주는 가상 예시입니다. 실제 콘텐츠는 병원이 확인한 내용만 사용합니다.</p>
        <div className="offer-choices" role="group" aria-label="예시 선택">
          {examples.map((item,i) => <button key={item.label} type="button" aria-pressed={index === i}
            onClick={() => setIndex(i)}>{item.label}</button>)}
        </div>
      </div>
      <div className="offer-sample" aria-live="polite" aria-atomic="true">
        <h3><span>LS컨설팅의 질문</span>“{sample.question}”</h3>
        <blockquote><strong>{sample.staff}</strong>“{sample.answer}”</blockquote>
        <dl>{sample[kind].map((text,i) => {
          const Icon = icons[i];
          return <div key={labels[i]}><dt><Icon size={19} aria-hidden="true"/>{labels[i]}</dt><dd>{text}</dd></div>;
        })}</dl>
        <Link className="story-inquiry" to={'/contact?topic='+kind+'&intent=story'}>우리 병원 이야기 상담하기<ArrowUpRight size={18} aria-hidden="true"/></Link>
      </div>
    </div>
  </section>;
}

function ServicePage({kind}: {kind:Service}) {
  const data = services[kind];
  const featured = hospitalProjects.find(item => item.id === data.projects[0])!;
  const related = kind === 'marketing' ? 'website' : 'marketing';
  const path = '/' + kind;
  const contact = '/contact?topic=' + kind;
  return <div className={'med-site offer offer-' + kind}>
    <MedicalSEO jsonLd={faqSchema(data.faq)} title={data.name} description={data.description} path={path}/>
    <section className="offer-hero">
      <div className="med-wrap">
        <div className="offer-intro">
          <Eyebrow>{data.name}</Eyebrow>
          <h1>{data.title}</h1>
          <p>{data.description}</p>
          <div className="offer-cost">
            <h2>{kind === 'marketing' ? '홍보대행 비용' : '제작비와 유지관리비'}</h2>
            <p>{data.estimate}</p>
          </div>
          <div className="med-actions">
            <ActionLink to={contact}>{data.cta}</ActionLink>
            <Link className="offer-jump" to={path+'#example'}>{data.example}<ArrowDown size={17} aria-hidden="true"/></Link>
            <Link className="offer-estimate" to={contact+'&intent='+data.intent}>{data.intentLabel}<ArrowUpRight size={17} aria-hidden="true"/></Link>
          </div>
        </div>
        <Link className="offer-case" to={'/projects#'+featured.id}>
          <div className="offer-photo"><img {...featured.image!} sizes="(max-width: 850px) 100vw, 48vw" width="720" height="480" fetchPriority="high"/></div>
          <div>
            <span>수행 사례 · {featured.records[0].year}</span>
            <strong>{featured.name}<ArrowUpRight size={21} aria-hidden="true"/></strong>
            <p>{featured.records[0].scope}</p>
          </div>
        </Link>
      </div>
    </section>
    <WorkExample kind={kind}/>
    <section className="med-wrap offer-proof">
      <div>
        <Eyebrow>석현이 대표 컨설턴트</Eyebrow>
        <ConsultantExperience />
      </div>
      <div>
        <h2>{kind === 'marketing' ? '병원컨설팅을 해 온 광고기획자' : '환자를 직접 상담한 홈페이지 기획자'}</h2>
        <p>{data.proof}</p>
        <TextLink to="/#founder">대표 경력과 캠페인 보기</TextLink>
      </div>
    </section>
    <section className="med-section med-paper">
      <div className="med-wrap offer-columns">
        <div>
          <Eyebrow>진행 과정과 결과물</Eyebrow>
          <h2>{data.scope}</h2>
          <p>필요한 업무만 골라 상담할 수 있습니다. 제작 수량과 운영 범위는 견적서에 구분해 드립니다.</p>
        </div>
        <ol className="offer-steps">{data.steps.map(([title,detail,output],i) =>
          <li key={title}><span aria-hidden="true">0{i+1}</span><div><h3>{title}</h3><p>{detail}</p><strong>{output}</strong></div></li>)}</ol>
      </div>
    </section>
    <section className="med-section offer-work">
      <div className="med-wrap offer-columns">
        <div><Eyebrow>실제 수행 이력</Eyebrow><h2>{kind === 'marketing' ? '병원 홍보와 경영지원' : '병의원 홈페이지 구축'}</h2>
          <TextLink to="/projects">전체 프로젝트 보기</TextLink>
        </div>
        <div>{data.projects.map(id => {
          const project = hospitalProjects.find(item => item.id === id)!;
          return <Link key={id} to={'/projects#'+id}>
            {project.image && <img {...project.image} loading="lazy" width="720" height="480" sizes="(max-width:850px) 100vw, 55vw"/>}
            <div><div><h3>{project.name}</h3>
              {project.records.map(record => <p key={record.scope}>{record.year} · {record.scope}</p>)}
            </div><ArrowUpRight aria-hidden="true"/></div>
          </Link>;
        })}</div>
      </div>
    </section>
    <section className="med-section"><div className="med-wrap offer-columns">
      <h2>맡기기 전에 궁금한 점</h2><FaqList items={data.faq}/>
    </div></section>
    <section className="offer-close"><div className="med-wrap">
      <div><h2>{data.start}</h2><p>{data.prompt}</p></div>
      <div><ActionLink to={contact}>{data.cta}</ActionLink><TextLink to={'/'+related}>{services[related].name} 살펴보기</TextLink></div>
    </div></section>
  </div>;
}

export function Marketing() { return <ServicePage kind="marketing" />; }
export function Website() { return <ServicePage kind="website" />; }
