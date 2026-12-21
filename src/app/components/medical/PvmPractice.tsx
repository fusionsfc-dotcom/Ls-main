import { useId, useRef, useState } from 'react';
import { ArrowUpRight, ArrowRight, MessageCircleQuestion, ClipboardList, Clock, Phone, Check } from 'lucide-react';
import { Link } from 'react-router';
import evidence from '../../data/pvmEvidence.json';
import { Eyebrow } from './MedicalUI';

const scenarios = [
  {
    label: '입원 전 상담', question: '입원 전에 뭘 챙겨야 하나요?',
    change: '첫 상담 후 준비 목록을 문자로 보냅니다.',
    title: '입원 준비 체크리스트', Icon: ClipboardList,
    rows: [['서류', '병원에서 요청한 서류 확인'], ['준비물', '병원 제공 물품과 개인 물품 구분'], ['도착', '방문 시간과 접수 장소 확인']]
  },
  {
    label: '병원 생활', question: '내일 일정은 어디서 보나요?',
    change: '병동에서 하루 일정을 한 장에 정리해 드립니다.',
    title: '내일의 병동 일정표', Icon: Clock,
    rows: [['08:00', '아침 식사 · 병실'], ['10:30', '생활 안내 · 병동 휴게실'], ['14:00', '보호자 상담 · 상담실']]
  },
  {
    label: '퇴원·이동', question: '퇴원한 뒤에는 어디로 전화하죠?',
    change: '퇴원할 때 부서별 연락처를 드립니다.',
    title: '퇴원 후 연락처', Icon: Phone,
    rows: [['서류 발급', '원무과 · 내선 101'], ['예약 변경', '예약실 · 내선 202'], ['분실물', '병동 안내실 · 내선 303']]
  }
];
export function PvmPractice() {
  const [active, setActive] = useState(0);
  const id = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const selected = scenarios[active];
  return <section id="pvm-practice" className="med-section pvm-practice">
    <div className="med-wrap">
      <div className="med-section-heading pvm-practice-heading">
        <div><Eyebrow>암병원 상담 사례</Eyebrow><h2>환자가 묻기 전에 안내합니다</h2></div>
        <p>환자의 질문과 경험을 분석해 병원 안내에서 빠진 내용을 찾습니다.</p>
      </div>
      <div className="pvm-practice-tabs" role="tablist" aria-label="환자 경험을 반영한 서비스 설계 사례">{scenarios.map((s,i)=><button key={s.label} ref={el=>{tabs.current[i]=el;}} type="button" role="tab" id={`${id}-tab-${i}`} aria-selected={active===i} aria-controls={`${id}-panel`} tabIndex={active===i?0:-1} onClick={()=>setActive(i)} onKeyDown={e=>{
        let next=i;
        if(e.key==='ArrowRight')next=(i+1)%scenarios.length;
        else if(e.key==='ArrowLeft')next=(i+scenarios.length-1)%scenarios.length;
        else if(e.key==='Home')next=0;
        else if(e.key==='End')next=scenarios.length-1;
        else return;
        e.preventDefault();setActive(next);tabs.current[next]?.focus();
      }}>{s.label}</button>)}</div>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} tabIndex={0} className="pvm-practice-panel">
        <div className="pvm-practice-layout">
          <div className="pvm-question">
            <span><MessageCircleQuestion size={21} aria-hidden="true" /><span>환자 질문 예시</span></span>
            <h3>“{selected.question}”</h3>
            <p>{selected.change}</p>
          </div>
          <ArrowRight className="pvm-step" size={30} aria-hidden="true" />
          <article className="pvm-sheet">
            <h3><selected.Icon aria-hidden="true" />{selected.title}<small>예시</small></h3>
            <ul>{selected.rows.map(([key,value]) =>
              <li key={key}>{active === 0 && <Check size={17} aria-hidden="true" />}<strong>{key}</strong>{value}</li>
            )}</ul>
          </article>
        </div>
      </div>
      <div className="pvm-practice-foot">
        <details>
          <summary>분석 자료와 집계 기준</summary>
          <p className="med-note pvm-source">
            {evidence.asOf.replaceAll('-', '.')} 집계 · 축적된 자료 문서 {evidence.documents.toLocaleString('ko-KR')}건 중 환자 목소리 자료 {evidence.patientVoiceDocuments.toLocaleString('ko-KR')}건 · 문서 사이의 연결 {evidence.resolvedConnections.toLocaleString('ko-KR')}개
          </p>
        </details>
        <Link to="/insights#medical-reports">환자 경험 리포트 살펴보기<ArrowUpRight size={17}/></Link></div>
    </div>
  </section>;
}
