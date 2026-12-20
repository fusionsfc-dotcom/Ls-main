import { useState, type FormEvent } from 'react';
import { ActionLink, MedicalSEO, PageHero } from '../components/medical/MedicalUI';
import { OfficialPricing } from '../components/medical/OfficialPricing';
import { diagnosisConcerns, diagnosisContactPath, diagnosisRubric } from '../data/freeDiagnosis';
import './free-diagnosis.css';

type FormStatus = 'ready' | 'submitting' | 'accepted' | 'unavailable';
const statusMessages = {
  submitting: '검토 요청을 확인하고 있습니다.',
  accepted: '검토 요청이 모의 접수되었습니다. 실제 회신은 별도 상담에서 안내합니다.',
  unavailable: '지금은 검토 요청을 접수할 수 없습니다. 입력 내용을 확인한 뒤 다시 시도해 주세요.',
};

export function FreeDiagnosis() {
  const [concern, setConcern] = useState('');
  const [status, setStatus] = useState<FormStatus>('ready');

  async function requestReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'submitting') return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    setStatus('submitting');
    try {
      const response = await fetch('/api/local-free-diagnosis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(fields)),
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok || (await response.json()).accepted !== true) {
        setStatus('unavailable');
        return;
      }
      form.reset();
      setStatus('accepted');
    } catch {
      setStatus('unavailable');
    }
  }

  return (
    <div className="med-site free-diagnosis">
      <MedicalSEO title="병의원 무료 온라인 진단" description="병의원 운영자를 위한 무료 진단입니다. 검색, 홈페이지, 상담·예약 등 공개 채널의 점검 기준을 확인하세요." path="/free-diagnosis" />
      <PageHero eyebrow="병의원 운영자용" title="병의원 무료 온라인 진단" text="환자가 병원을 검색하고 진료 정보를 살핀 뒤 문의하기까지, 공개된 온라인 채널을 점검합니다.">
        <div className="med-actions">
          <ActionLink to={diagnosisContactPath(concern)}>우리 병원 무료 진단</ActionLink>
          <a className="med-button med-button-secondary" href="#diagnosis-request">검토 요청서 보기</a>
        </div>
      </PageHero>

      <section className="med-section med-paper" id="diagnosis-request" aria-labelledby="diagnosis-form-title">
        <div className="med-wrap diagnosis-columns">
          <div>
            <h2 id="diagnosis-form-title">무료 진단 검토 요청</h2>
            <p className="med-lead" id="diagnosis-preview-note">병의원 운영자가 쓰는 로컬 시안입니다. 입력 내용은 저장하거나 발송하지 않습니다.</p>
            <p id="diagnosis-privacy-note">기관의 공개 정보만 적어 주세요. 환자명·증상·진료자료·결제정보는 입력하지 마세요.</p>
          </div>
          <form className="diagnosis-form" method="post" action="/api/local-free-diagnosis" onSubmit={requestReview}
            onChange={() => { if (status !== 'submitting') setStatus('ready'); }}
            aria-describedby="diagnosis-preview-note diagnosis-privacy-note">
            <fieldset disabled={status === 'submitting'}>
              <legend className="sr-only">무료 진단에 필요한 기관 정보</legend>
              <label htmlFor="diagnosis-institution">기관명</label>
              <input id="diagnosis-institution" name="institution" required maxLength={100} autoComplete="off" />
              <label htmlFor="diagnosis-url">공개 URL</label>
              <input id="diagnosis-url" name="url" type="url" required maxLength={2048} placeholder="https://example.org" autoComplete="off" />
              <label htmlFor="diagnosis-concern">고민 유형</label>
              <select id="diagnosis-concern" name="concern" required value={concern} onChange={event => setConcern(event.target.value)}>
                <option value="">선택해 주세요</option>
                {diagnosisConcerns.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
              </select>
              <label htmlFor="diagnosis-reply">회신 방법</label>
              <select id="diagnosis-reply" name="replyMethod" required defaultValue="">
                <option value="">선택해 주세요</option>
                <option value="phone">전화</option>
                <option value="email">이메일</option>
              </select>
              <button className="med-button" type="submit">모의 검토 요청</button>
            </fieldset>
            <p role="status" className="diagnosis-status">{status !== 'ready' && statusMessages[status]}</p>
            <ActionLink to={diagnosisContactPath(concern)} secondary>선택한 주제로 상담하기</ActionLink>
          </form>
        </div>
      </section>

      <section className="med-section" aria-labelledby="diagnosis-rubric-title">
        <div className="med-wrap diagnosis-columns">
          <div>
            <h2 id="diagnosis-rubric-title">무료 진단 기준</h2>
            <p className="med-lead">공개 채널을 9개 항목, 100점 기준으로 점검합니다. 미확인 항목은 0점이나 미운영을 뜻하지 않습니다.</p>
            <h3 className="diagnosis-group-title">점수 해석</h3>
            <p>9개 항목을 모두 확인한 경우에만 종합 점수를 해석합니다.</p>
            <ul className="diagnosis-bands">
              <li><strong>80점 이상</strong> 유지·고도화</li>
              <li><strong>60~79점</strong> 빈틈 개선</li>
              <li><strong>59점 이하</strong> 기본 정비</li>
            </ul>
          </div>
          <div>
            <table className="diagnosis-table">
              <caption>9개 항목과 배점</caption>
              <thead><tr><th scope="col">항목</th><th scope="col">배점</th></tr></thead>
              <tbody>{diagnosisRubric.map(([label, score]) => <tr key={label}><th scope="row">{label}</th><td>{score}점</td></tr>)}</tbody>
              <tfoot><tr><th scope="row">합계</th><td>{diagnosisRubric.reduce((sum, [, score]) => sum + score, 0)}점</td></tr></tfoot>
            </table>
          </div>
          <aside className="diagnosis-example">
            <h3>가상 의원 점검표 예시</h3>
            <dl>
              <div><dt>확인일</dt><dd>미확인</dd></div>
              <div><dt>출처</dt><dd>미확인</dd></div>
              <div><dt>미확인 항목</dt><dd>전체 9개</dd></div>
              <div><dt>종합 점수</dt><dd>검토 전</dd></div>
            </dl>
            <p><strong>의료광고 규정 점검 필요</strong> · 광고 문구는 점수와 별도로 확인합니다.</p>
          </aside>
        </div>
      </section>

      <OfficialPricing />
    </div>
  );
}
