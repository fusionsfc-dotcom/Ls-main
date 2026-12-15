import { DraftCache } from './SheetContext';
import { useContext, useState, type FormEvent } from 'react';
import { track } from '../conversions';
import { Link } from 'react-router';
import { topics, validate } from '../../inquiry';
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
    if (!cache) return;
    // Leave the DOM in charge during IME composition. Only seed a field again
    // when it is mounted, never write back to the active input or its caret.
    const { name, value } = event.target as HTMLInputElement | HTMLTextAreaElement;
    const draft = cache.current;
    if (name === 'task') cache.current = {...draft, tasks:{...draft.tasks, [topic]:value}};
    if (name === 'contact') cache.current = {...draft, [free ? 'mobile' : 'contact']:value};
    if (name === 'organization' || name === 'manager' || name === 'email') cache.current = {...draft, [name]:value};
  }
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === 'sending') return;
    const body = {...Object.fromEntries(new FormData(event.currentTarget)), topic};
    const problem = validate(body);
    setError(problem);
    if (problem) return;
    const submitted = cache?.current;
    setState('sending');
    try {
      const response = await fetch('/api/contact', {
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)
      });
      if (response.ok && (await response.json()).success) {
        track(free ? 'free_diagnosis_submit_success' : 'contact_submit_success');
        // A reopened sheet may already contain a newer draft.
        if (cache && cache.current === submitted) cache.current = {tasks:{}};
        setState('done');
        return;
      }
    } catch { /* Retain form data for retry. */ }
    setError('접수하지 못했습니다. 잠시 후 다시 시도하거나 전화나 문자로 문의해 주세요.');
    setState('failed');
  }
  if (state === 'done') return <p role="status">문의가 접수됐습니다. 확인 후 연락드리겠습니다.</p>;
  return <form method="post" className={free ? 'ls-request diagnosis-request' : 'ls-request'} onInput={remember} onSubmit={submit}>
    <fieldset disabled={state === 'sending'}>
      {!free && <p>환자명·증상·의무기록은 받지 않습니다.</p>}
      <input hidden name="websiteUrl" autoComplete="off" tabIndex={-1} />
      {!fixed && <label>상담 주제 (필수)
        <select name="topic" required value={topic} onChange={e=>{
          const next = e.target.value;
          if (cache && !topic && next && next !== 'free-diagnosis' && cache.current.tasks[''] !== undefined) {
            cache.current.tasks[next] ??= cache.current.tasks[''];
          }
          setTopic(next);
          setError('');
        }}>
          <option value="">선택해 주세요</option>
          {Object.entries(topics).map(([key,label])=><option key={key} value={key}>{String(label)}</option>)}
        </select>
      </label>}
      {free ? <>
        <label>병원명
          <input name="organization" defaultValue={cache?.current.organization} autoComplete="organization" required maxLength={80} placeholder="예) 우리의원"/>
        </label>
        <label>휴대폰 번호
          <input name="contact" defaultValue={cache?.current.mobile} type="tel" autoComplete="tel" required maxLength={20} placeholder="010-1234-5678"/>
        </label>
        <label>이메일 주소
          <input name="email" defaultValue={cache?.current.email} type="email" autoComplete="email" required maxLength={120} placeholder="name@example.com"/>
        </label>
      </> : <>
        <div className="request-pair">
          <label>기관명<input name="organization" defaultValue={cache?.current.organization} autoComplete="organization" maxLength={80}/></label>
          <label>담당자 이름<input name="manager" defaultValue={cache?.current.manager} autoComplete="name" maxLength={80}/></label>
          <label>담당자 연락처 (필수)<input name="contact" defaultValue={cache?.current.contact} required maxLength={120} placeholder="전화번호 또는 이메일"/></label>
        </div>
        <label>현재 과제 (500자 이내)
          <textarea name="task" rows={4} maxLength={500} key={topic} defaultValue={cache?.current.tasks[topic] ?? (initial === topic ? preset : "")} placeholder="병원컨설팅이 필요한 내용을 적어 주세요."/>
        </label>
      </>}
      <label key={topic} className="request-consent"><input type="checkbox" name="consent" value="yes" required/>
        {free ? '진단 결과 안내를 위한 개인정보 수집·이용에 동의합니다. (필수)' : '상담과 회신을 위해 입력한 개인정보를 수집·이용하는 데 동의합니다. (필수)'}</label>
      <button type="submit" className="med-button">{state === 'sending' ? '보내는 중…' : free ? '무료 온라인 진단표 신청' : '문의 보내기'}</button>
      {free && <p className="diagnosis-note">환자명·증상·의무기록은 입력하지 마세요.</p>}
    </fieldset>
    {error && <p role="alert">{error}</p>}
    {state === 'failed' && <DirectContact/>}
  </form>;
}
