import { Inquiry } from '../components/Inquiry';
export function Contact() {
  const [params] = useSearchParams();
  if (params.get('topic') !== 'free-diagnosis') return <GeneralContact/>;
  return <div className="med-site"><MedicalSEO title="무료 온라인 진단표 신청" description="의원 공개 정보만으로 진단합니다." path="/contact" />
    <section className="med-wrap med-section"><h1>무료 온라인 진단표 신청</h1><Inquiry fixed/></section>
  </div>;
}

import { DraftCache, InDetailSheet } from '../components/SheetContext';
import { useContext, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { DirectContact } from '../components/DirectContact';
import { ArrowUpRight, Copy, Mail } from 'lucide-react';
import { brand } from '../data/medicalPositioning';
import { Eyebrow, MedicalSEO } from '../components/medical/MedicalUI';

const topics = [
  { key: 'diagnosis', label: '병원 운영 진단', example: '예) 입원 문의에 부서마다 다르게 답합니다. 전화 안내와 인계 과정을 점검하고 싶습니다.' },
  { key: 'happycare', label: '해피케어 시연', example: '예) 입원 문의가 담당자에게 배정되고 답변이 전달되는 과정을 보고 싶습니다.' },
  { key: 'marketing', label: '병의원 홍보대행', example: '예) 간호사들이 입원 첫날 꼭 챙기는 일이 있어요. 이 이야기를 글이나 영상으로 전할 수 있을까요?' },
  { key: 'website', label: 'AI 최적화 홈페이지 제작', example: '예) 의료진이 함께 준비한 재활 프로그램을 사진으로 소개하고 예약까지 연결하고 싶습니다.' },
  { key: 'jeju', label: '제주 의원 문의', example: '예) 플레이스에서 진료 안내를 읽은 환자가 예약까지 쉽게 갈 수 있는지 점검하고 싶습니다.' }
];
const requests:Record<string,[string,string][]> = {
  diagnosis:[['입원 상담 점검','홈페이지와 전화 상담에서 서로 다르게 안내하는 부분을 점검하고 싶습니다.'],['개원 준비','개원 일정에 맞춰 진료 서비스와 직원 교육 계획을 세우고 싶습니다.']],
  happycare:[['입원 문의 시연','보호자의 문의를 직원이 확인하고 답변하는 과정을 보고 싶습니다.'],['환자 앱 시연','환자 앱과 병원 프로그램에서 각각 어떤 일을 할 수 있는지 보고 싶습니다.']],
  marketing:[['취재 상담','우리 병원에서 늘 하는 일 중 환자에게 도움이 될 이야기를 함께 찾고 싶습니다. 취재는 어떻게 진행하시나요?'],['대행 견적','블로그와 영상의 월 발행 편수, 취재·촬영 범위별 대행 견적을 받고 싶습니다.'],['통합 상담','홍보대행과 홈페이지 제작을 함께 맡길 때 업무 범위와 비용이 궁금합니다.']],
  website:[['콘텐츠 상담','직원들이 환자를 위해 하는 일을 홈페이지에 담고 싶습니다. 어떤 이야기부터 소개하면 좋을까요?'],['신규 제작','새 홈페이지의 제작비와 소요 기간, 유지관리비를 알고 싶습니다.'],['홈페이지 개편','우리 병원의 진료 과정과 성과를 홈페이지에 담고 예약까지 연결하고 싶습니다. 개편 견적과 유지관리비를 알려주세요.'],['통합 상담','홈페이지 제작과 홍보대행을 함께 맡길 때 업무 범위와 비용이 궁금합니다.']],
};
const jejuInquiry = `[제주 병의원 1개월 무료 테스트 · 방문 진단 문의]
- 병원명:
- 지역(제주시/서귀포시):
- 희망 사항(블로그 1페이지 노출 / 홈페이지 제작·리뉴얼 / 10분 방문 진단):`;

const otherTopics = ['개원·서비스 기획', '상담·직원교육', '홍보·콘텐츠', '의료 AX', '기업 AX', '기타'];

function GeneralContact() {
  const embedded = useContext(InDetailSheet);
  const [params, setParams] = useSearchParams();
  const requested = params.get('topic') || '';
  const legacy = otherTopics.includes(requested) ? requested : '';
  const topic = topics.find(item => item.key === requested);
  const selected = topic?.label || legacy || (params.get('type') === 'ax' ? '기업 AX' : topics[0].label);
  const cache = useContext(DraftCache);
  const [organization, setOrganization] = useState(cache?.current.organization || '');
  const [contact, setContact] = useState(cache?.current.contact || '');
  const key = topic?.key || selected;
  const storytelling = key === 'marketing' || key === 'website';
  const jeju = key === 'jeju';
  const taskLabel = storytelling || jeju ? '문의 내용' : '현재 과제';
  const [tasks, setTasks] = useState<Record<string,string>>(() => {
    const saved = cache?.current.tasks || {};
    const intent = params.get('intent');
    if (!storytelling || saved[key]?.trim()) return saved;
    const preset = intent === 'story' ? 0
      : key === 'marketing' && intent === 'estimate' ? 1
      : key === 'website' && intent === 'renewal' ? 2 : null;
    return preset === null ? saved : {...saved,[key]:requests[key][preset][1]};
  });
  const task = tasks[key] ?? (jeju
    ? jejuInquiry.replace('- 병원명:', () => organization.trim() ? '- 병원명: ' + organization.trim() : '- 병원명:')
    : '');
  useEffect(() => {
    if (cache) cache.current = {organization,contact,tasks};
  }, [cache,organization,contact,tasks]);
  function setTask(text:string) {
    setTasks({...tasks,[key]:text});
  }
  const [copied, setCopied] = useState('');
  const chosenTopic = topics.find(item => item.label === selected);
  const suggestions = requests[chosenTopic?.key || ''] || [];
  const presetOnly = suggestions.some(([,text]) => task === text);
  function toggleRequest(text:string) {
    if (task.includes(text)) setTask(task.replace(text,'').trim());
    else setTask(!task.trim() || presetOnly ? text : task.trim() + '\n' + text);
  }
  function clearDraft() {
    setOrganization(''); setContact(''); setTasks(jeju ? {jeju:''} : {}); setCopied('');
  }

  const subject = `[LS AX 컨설팅] ${selected}`;
  const body = jeju ? [
    task.trim() || '제주 병의원 1개월 무료 테스트와 방문 진단을 신청합니다.',
    contact.trim() && `담당자/연락처: ${contact.trim()}`
  ].filter(Boolean).join('\r\n') : [
    organization.trim() && `기관명: ${organization.trim()}`,
    contact.trim() && `담당자/연락처: ${contact.trim()}`,
    task.trim() ? `${taskLabel}: ${task.trim()}` : `${selected}에 관해 상담하고 싶습니다.`
  ].filter(Boolean).join('\r\n');
  const draft = jeju ? body : subject + '\n\n' + body;
  const mailto = `mailto:${brand.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  function choose(key: string) {
    setParams({topic: key}, {replace: true});
    setCopied('');
  }

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(draft);
    } catch {
      setCopied('manual');
    }
  }

  return <div className="med-site">
    <MedicalSEO title="병원 컨설팅·홍보대행·홈페이지 제작 문의" description="병원 운영 진단, 홍보대행, AI 최적화 홈페이지 제작, 해피케어 시연과 제주 의원 상담을 전화, 문자 또는 메일로 문의하세요." path="/contact" />
    {embedded ? <section className="sheet-contact-intro med-wrap">
      <h1>{jeju ? '제주 병의원 무료 테스트 신청' : key === 'marketing' ? '홍보대행 상담' : key === 'website' ? '홈페이지 제작·개편 상담' : '어떤 도움이 필요하신가요?'}</h1>
      <label>상담 주제
        <select value={chosenTopic?.key || selected} onChange={event => choose(event.target.value)}>
          {topics.map(item => <option key={item.key} value={item.key}>{item.label}</option>)}
          {otherTopics.map(label => <option key={label}>{label}</option>)}
        </select>
      </label>
    </section> : <section className="contact-intro med-wrap">
      <Eyebrow>LS AX 컨설팅</Eyebrow>
      <h1>{jeju ? '제주 병의원 무료 테스트 신청' : '어떤 상담이 필요하신가요?'}</h1>
      <DirectContact />
      <div className="topic-picker" role="group" aria-label="상담 주제">
        {topics.map(item => <button type="button" key={item.key} aria-pressed={selected === item.label}
          onClick={() => choose(item.key)}>{item.label}</button>)}
      </div>
      <div className="topic-extra">
        <label htmlFor="other-topic">그 밖의 상담</label>
        <select id="other-topic" value={otherTopics.includes(selected) ? selected : ''}
          onChange={event => choose(event.target.value)}>
          <option value="" disabled>주제 선택</option>
          {otherTopics.map(label => <option key={label}>{label}</option>)}
        </select>
      </div>
    </section>}
    <section className="med-wrap med-contact-grid inquiry-draft">
      <fieldset aria-describedby="draft-privacy">
        <legend className={embedded ? "sr-only" : undefined} aria-live="polite">{selected}</legend>
        <p id="draft-privacy">환자명·증상·의무기록은 받지 않습니다.</p>
        {jeju && <p className="jeju-draft-hint">병원명과 지역, 희망 사항을 적어 주세요. 문자로 보내실 때는 내용을 복사해 붙여 넣으세요.</p>}
        {!jeju && suggestions.length > 0 && <div className="sheet-suggestions" role="group" aria-label="문의 문장 예시">
          <p>{storytelling ? '원고를 준비하지 않으셔도 됩니다. 아래에서 궁금한 항목을 고르거나 편하게 적어 주세요.' : '항목을 선택하면 아래에 문의 문장이 채워집니다.'}</p>
          {suggestions.map(([label,text]) => <button key={label} type="button" aria-pressed={task.includes(text)}
            onClick={() => toggleRequest(text)}
            disabled={!presetOnly && !task.includes(text) && task.length+text.length+1>600}>{label}</button>)}
        </div>}
        <label>{taskLabel}<textarea aria-label={taskLabel} value={task} rows={jeju ? 7 : embedded ? 3 : 4} maxLength={600}
          placeholder={chosenTopic?.example || '함께 검토할 과제를 알려주세요.'}
          onChange={event => setTask(event.target.value)} /></label>
        <div className="draft-person">
          {!jeju && <label>기관명<input autoComplete="organization" maxLength={80} value={organization}
            placeholder="병원 또는 의원 이름" onChange={event => setOrganization(event.target.value)} /></label>}
          <label>담당자/연락처<input maxLength={120} value={contact} placeholder="성함과 전화번호 또는 이메일"
            onChange={event => setContact(event.target.value)} /></label>
        </div>
        <div className="draft-tools">
          <button type="button" onClick={copyDraft}><Copy size={16} aria-hidden="true"/>내용 복사하기</button>
          <button type="button" onClick={clearDraft}>전체 초안 지우기</button>
        </div>
        <p role="status">{copied === draft ? '복사했습니다. 웹메일에 붙여 넣고 '+brand.email+'로 보내 주세요.' : copied === 'manual' && '아래 내용을 선택해 직접 복사해 주세요.'}</p>
        {copied === 'manual' && <textarea aria-label="직접 복사할 문의 내용" readOnly value={draft} onFocus={event => event.target.select()} />}
      </fieldset>
      <div className="med-contact-card">
        <div className="ed-contact-person">
          <img src="/images/optimized-v1/consultant-480.webp" width="480" height="646" alt="석현이 대표 컨설턴트" />
          <div><strong>석현이</strong><span>대표 컨설턴트</span></div>
        </div>
        <h2>석현이 대표에게 직접 문의하세요</h2>
        <p>전화와 문자는 양식을 작성하지 않아도 됩니다. 작성한 내용을 문자로 보내려면 복사해서 메시지 앱에 붙여 넣어 주세요.</p>
        <address>{brand.email}</address>
        <div className="inquiry-actions">
          {embedded && <p className="draft-reminder">전화·문자는 양식 없이 바로 문의하실 수 있습니다.</p>}
          {embedded && <DirectContact />}
          <a className="med-button" href={mailto}><Mail size={18} aria-hidden="true"/>메일 앱으로 보내기</a>
        </div>
        <p className="mail-instructions">메일은 앱에서 직접 전송해야 전달됩니다.</p>
      </div>
    </section>
    <section className="med-section med-paper">
      <div className="med-wrap med-inline-banner">
        <div><h3>환자·보호자를 위한 정보를 찾으시나요?</h3><p>해피라이프케어에서 건강정보와 병원 안내를 살펴보세요.</p></div>
        <a className="med-text-link" href="https://happylifecare.kr/">해피라이프케어<ArrowUpRight size={18} aria-hidden="true" /></a>
      </div>
    </section>
  </div>;
}
