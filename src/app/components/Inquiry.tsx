import { DraftCache } from './SheetContext';
import { useContext, useState, type FormEvent } from 'react';
import { track } from '../conversions';
import { Link } from 'react-router';
import { concerns, topics, validate } from '../../inquiry';
import { brand } from '../data/medicalPositioning';
import { DirectContact } from './DirectContact';

export function DiagnosisActions({local = false, hidePhone = false} = {}) {
  return <div className="med-actions diagnosis-actions">
    {local ? <a className="med-button" href="#diagnosis">무료 온라인 진단 받기</a>
      : <Link className="med-button" to="/contact?topic=free-diagnosis">무료 온라인 진단 받기</Link>}
    {!hidePhone && <a className="med-button med-button-secondary" href={brand.dial}>전화 문의</a>}
  </div>;
}

export function Inquiry({initial = 'free-diagnosis', fixed = false, preset = ''}) {
  const cache = useContext(DraftCache);
  const [topic,setTopic] = useState(initial);
  const free = topic === 'free-diagnosis';
  const [state,setState] = useState('idle');
  const [error,setError] = useState('');
  function remember(event:FormEvent<HTMLFormElement>) {
    if (!cache || free) return;
    const input = event.target as HTMLInputElement;
    if (input.name === 'task') cache.current.tasks[topic] = input.value;
    if (input.name === 'contact' || input.name === 'organization') cache.current[input.name] = input.value;
  }
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === 'sending') return;
    const body = {...Object.fromEntries(new FormData(event.currentTarget)), topic};
    const problem = validate(body);
    setError(problem);
    if (problem) return;
    setState('sending');
    try {
      const response = await fetch('/api/contact', {
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)
      });
      if (response.ok && (await response.json()).success) {
        track(free ? 'free_diagnosis_submit_success' : 'contact_submit_success');
        if (cache) cache.current = {organization:'', contact:'', tasks:{}};
        setState('done');
        return;
      }
    } catch { /* Retain form data for retry. */ }
    setError('접수하지 못했습니다. 잠시 후 다시 시도하거나 전화나 문자로 문의해 주세요.');
    setState('failed');
  }
  if (state === 'done') return <p role="status">문의가 접수됐습니다. 확인 후 연락드리겠습니다.</p>;
  return <form method="post" className="ls-request" onInput={remember} onSubmit={submit}>
    <fieldset disabled={state === 'sending'}>
      <p>환자명·증상·의무기록은 받지 않습니다.{free && ' 의원 공개 정보만으로 진단합니다.'}</p>
      <input hidden name="websiteUrl" autoComplete="off" tabIndex={-1} />
      {!fixed && <label>상담 주제 (필수)
        <select name="topic" required value={topic} onChange={e=>{setTopic(e.target.value);setError('')}}>
          <option value="">선택해 주세요</option>
          {Object.entries(topics).map(([key,label])=><option key={key} value={key}>{String(label)}</option>)}
        </select>
      </label>}
      <div className="request-pair">
        <label>{free ? '의원·병원명 (필수)' : '기관명'}<input name="organization" defaultValue={free ? "" : cache?.current.organization} autoComplete="organization" required={free} maxLength={80}/></label>
        {free ? <label key="department">진료과 (필수)<input name="department" required maxLength={80}/></label>
          : <label key="manager">담당자 이름<input name="manager" autoComplete="name" maxLength={80}/></label>}
        {free && <label>지역 (필수)<input name="area" required maxLength={80} placeholder="예) 중앙동"/></label>}
        <label>담당자 연락처 (필수)<input name="contact" defaultValue={free ? "" : cache?.current.contact} required maxLength={120} placeholder="전화번호 또는 이메일"/></label>
      </div>
      {free ? <label>가장 고민인 것 (필수)<select name="concern" required defaultValue="">
        <option value="">한 가지를 선택해 주세요</option>
        {concerns.map(c=><option key={c}>{c}</option>)}
      </select></label> : <label>현재 과제 (500자 이내)
        <textarea name="task" rows={4} maxLength={500} key={topic} defaultValue={cache?.current.tasks[topic] ?? (initial === topic ? preset : "")} placeholder="병원컨설팅이 필요한 내용을 적어 주세요."/>
      </label>}
      <label key={topic} className="request-consent"><input type="checkbox" name="consent" value="yes" required/>
        상담과 회신을 위해 입력한 개인정보를 수집·이용하는 데 동의합니다. (필수)</label>
      <button type="submit" className="med-button">{state === 'sending' ? '보내는 중…' : free ? '무료 온라인 진단표 신청' : '문의 보내기'}</button>
    </fieldset>
    {error && <p role="alert">{error}</p>}
    {state === 'failed' && <DirectContact/>}
  </form>;
}
