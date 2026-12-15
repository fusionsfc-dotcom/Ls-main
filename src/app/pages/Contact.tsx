import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { Inquiry } from '../components/Inquiry';
import { DirectContact } from '../components/DirectContact';
import { Eyebrow, MedicalSEO } from '../components/medical/MedicalUI';
import { topics } from '../../inquiry';
import { brand } from '../data/medicalPositioning';

function DiagnosisDraft() {
  const [hospital,setHospital]=useState('');
  const [notice,setNotice]=useState('');
  const name=hospital.trim();
  const text=name+' 무료 온라인 진단을 요청합니다. 검색 결과와 홈페이지에서 문의나 예약이 어려운 부분을 알려주세요.';
  async function copy(){
    try {
      await navigator.clipboard.writeText(text);
      setNotice('문의 내용을 복사했습니다. 문자나 메일에 붙여 넣어 보내세요.');
    } catch {
      setNotice('아래 문구를 선택해 복사해 주세요.');
    }
  }
  return <div className="ax-draft">
    <h2>병원명으로 간편 문의</h2>
    <p>문자나 메일 앱에서 내용을 확인하고 직접 보내 주세요. 환자명·증상·의무기록은 입력하지 마세요.</p>
    <label>병원명<input maxLength={80} autoComplete="organization" value={hospital}
      onChange={e=>{setHospital(e.target.value);setNotice('')}} placeholder="예) 우리의원"/></label>
    {name && <>
      <p className="ax-draft-preview">{text}</p>
      <div>
        <a href={brand.dial.replace('tel:','sms:')+'?body='+encodeURIComponent(text)}>문자 앱 열기</a>
        <a href={'mailto:'+brand.email+'?subject='+encodeURIComponent('무료 온라인 진단 문의')+'&body='+encodeURIComponent(text)}>메일 앱 열기</a>
        <button type="button" onClick={copy}>내용 복사</button>
      </div>
      <p role="status">{notice}</p>
    </>}
  </div>;
}

export function Contact() {
  const [params] = useSearchParams();
  const requested = params.get('topic') || (params.get('type') === 'ax' ? '기업 AX' : '');
  const topic = Object.hasOwn(topics,requested) ? requested : '';
  const intent = params.get('intent');
  const preset = topic === 'website' && intent === 'renewal' ? '홈페이지 개편 견적과 유지관리비가 궁금합니다.'
    : topic === 'marketing' && intent === 'estimate' ? '취재·촬영 범위별 대행 견적을 받고 싶습니다.'
    : intent === 'story' ? '우리 병원 이야기를 콘텐츠로 소개하고 싶습니다.' : '';
  return <div className="med-site">
    <MedicalSEO title="병원 컨설팅·홍보대행·홈페이지 제작 문의" description="병원컨설팅, 홍보대행, AI 최적화 홈페이지 제작, 해피케어 시연과 무료 온라인 진단을 신청하세요." path="/contact" />
    <section className="med-section med-wrap med-split contact-form-layout">
      <div>
        <Eyebrow>LS AX 컨설팅</Eyebrow>
        <h1>{topic === 'free-diagnosis' ? '무료 온라인 진단표 신청' : '병의원 컨설팅 문의'}</h1>
        <p className="med-lead">{topic==='free-diagnosis'?'공개된 검색 결과와 홈페이지를 살펴보고 먼저 고칠 한 가지를 알려드립니다.':'확인 후 연락드리겠습니다.'}</p>
        <DirectContact/>
        <a className="med-text-link" href={'mailto:'+brand.email}>{brand.email}</a>
      </div>
      {topic==='free-diagnosis' ? <div>
        <DiagnosisDraft/>
        <details className="ax-detailed"><summary>온라인 신청서로 회신 요청하기</summary>
          <Inquiry initial={topic} fixed/>
        </details>
      </div> : <Inquiry key={topic+preset} preset={preset} initial={topic}/>}
    </section>
    <section className="med-section med-paper">
      <div className="med-wrap med-inline-banner">
        <h2>환자·보호자를 위한 정보를 찾으시나요?</h2>
        <a className="med-text-link" href="https://happylifecare.kr/">해피라이프케어에서 건강정보와 병원 안내 보기 ↗</a>
      </div>
    </section>
  </div>;
}
