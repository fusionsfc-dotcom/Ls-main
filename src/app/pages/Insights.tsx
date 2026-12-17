import { Navigate, useSearchParams } from 'react-router';
import { ContactBand, Eyebrow, MedicalSEO } from '../components/medical/MedicalUI';
import { Newsletter } from '../components/medical/Newsletter';
import { ReportArchive } from '../components/medical/ReportArchive';
import { insightsData } from '../data/insightsData';
import { brand } from '../data/medicalPositioning';
const recommended = [
  '/reports/hospital-ax/ls-ax-hospital-2026-12-18.html',
  '/reports/weekly/hospital-strategy-2026-06-w4',
  '/report/cancer-journey-execution-manual'
].map(link => insightsData.find(report=>report.link === link)!);

export function Insights() {
  const [params] = useSearchParams();
  const domain = params.get('domain');
  if (domain === 'business' || domain === 'architecture') return <Navigate replace to={`/ax/cases?domain=${domain}#business-insights`} />;
  const reports = insightsData.filter(r => !r.domain || r.domain === 'healthcare');
  return <div className="med-site"><MedicalSEO title="PVM 환자 인사이트와 의료서비스 연구" description="환자의 질문과 경험을 구조화한 PVM과 의료 보고서로 상담, 직원교육, 콘텐츠와 서비스 개선 과제를 살펴봅니다." path="/insights" jsonLd={{
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'PVM 환자 인사이트',
      url: brand.origin + '/insights',
      blogPost: reports.map(r => ({
        '@type': 'BlogPosting',
        headline: r.title.replace(/\n/g, ' '),
        url: brand.origin + r.link
      }))
    }} />
    <section className="med-section med-paper med-research-section med-insights-direct"><div className="med-wrap"><div className="med-section-heading"><div><Eyebrow>PVM · RESEARCH ARCHIVE</Eyebrow><h1>환자와 병원을 위한 <span>인사이트</span></h1><p className="med-lead">환자의 경험과 의료 현장의 변화를 읽고, 병원컨설팅에 활용할 수 있는 사례를 살펴보세요.</p></div></div><h2>병원장님께 추천하는 리포트</h2>
      <div className="clinic-projects">{recommended.map(report=>
        <a href={report.link} key={report.link}><span className="med-caption">{report.date} ↗</span>
          <h3>{report.title}</h3></a>)}</div>
      <h2>전체 리포트</h2><ReportArchive /></div></section><Newsletter /><ContactBand /></div>;
}
