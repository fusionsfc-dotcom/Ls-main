const packages = [
  { name: 'Start', amount: '50만 원/월' },
  { name: 'Growth', amount: '100만 원/월' },
  { name: 'Pro AX', amount: '150만 원/월' },
  { name: 'Partner', amount: '100~300만 원/월', range: true },
];

const workAreas = [
  ['통합 홍보', '블로그와 검색 채널에서 환자가 필요한 진료 안내를 찾을 수 있는지 살핍니다.'],
  ['웹·상담 동선', '홈페이지에서 진료 정보를 확인하고 문의와 예약으로 넘어가는 과정을 점검합니다.'],
  ['병원 오피스', '직원이 반복해서 처리하는 안내와 사무 업무를 살피고 디지털 도구를 적용할 범위를 검토합니다.'],
  ['운영·브랜딩', '병원이 제공하는 서비스와 강점을 정리하고 환자에게 어떻게 안내할지 함께 검토합니다.'],
];

export function OfficialPricing() {
  return (
    <section className="med-section diagnosis-pricing" id="official-pricing" aria-labelledby="pricing-title">
      <div className="med-wrap">
        <h2 id="pricing-title">LS AX 상품·가격 안내</h2>
        <p className="med-lead">병의원 월 패키지와 업무 도구 구독이 있습니다. 실제 제공 범위는 상담에서 확정합니다.</p>
        <h3 className="diagnosis-group-title">월 패키지 <span>컨설팅·운영 지원</span></h3>
        <ul className="diagnosis-package-grid" aria-label="월 패키지 가격">
          {packages.map(plan => (
            <li key={plan.name}>
              <h4>{plan.name}</h4>
              <p className="diagnosis-price">{plan.amount}</p>
              <p className="diagnosis-vat">부가세 별도{plan.range && ' · 금액은 상담 시 확정'}</p>
            </li>
          ))}
        </ul>
        <div className="diagnosis-subscription">
          <div>
            <h3>도구 구독 <span>SaaS</span></h3>
            <p>병원 업무에 쓰는 소프트웨어를 구독하는 상품입니다.</p>
          </div>
          <div>
            <p className="diagnosis-price">19~49만 원/월</p>
            <p className="diagnosis-vat">부가세 별도 · 금액은 상담 시 확정</p>
          </div>
        </div>
        <dl className="diagnosis-work-areas">
          {workAreas.map(([title, text]) => (
            <div key={title}><dt>{title}</dt><dd>{text}</dd></div>
          ))}
        </dl>
        <a className="med-button" href="#diagnosis-request">무료 진단 신청</a>
      </div>
    </section>
  );
}
