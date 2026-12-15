const career = [
  ['2005~2012년', '광고 기획 담당', '삼성·LG·KT·사우디아람코의 프레젠테이션과 홍보 영상을 기획했습니다. 청와대와 행정안전부의 홍보 프로젝트를 맡았고, 보건복지부의 ‘손씻기, 30초의 기적’ 캠페인 기획을 총괄했습니다.'],
  ['2012년부터', '병원 근무', '암요양·암한방병원에서 총관리와 의료서비스 기획을 맡았습니다.'],
  ['2017년부터', '병원컨설팅 및 홍보대행', '병원 개원과 직원 교육을 지원하고 병원별 홍보대행을 맡았습니다.'],
  ['2024년부터', '병원 AI 전환 및 의료 플랫폼 개발·운영', '병원 업무에 AI를 적용합니다. 환자와 보호자, 병원 직원을 위한 의료 플랫폼도 개발해 운영합니다.']
];

export function CampaignHighlights() {
  return <div className="campaign-periods">
    {career.map(([period, role, summary]) => <article key={period}>
      <p className="campaign-role">{period}</p>
      <h3>{role}</h3>
      <p className="campaign-client">{summary}</p>
    </article>)}
  </div>;
}
