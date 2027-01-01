export type InsightDomain = 'healthcare' | 'business' | 'architecture';

export interface InsightItem {
  /** 상위 분류: 건강의료 / 기업. 미지정 시 'healthcare'로 간주 */
  domain?: InsightDomain;
  /** Explicit archive mapping for imported patient reports; older reports retain their existing classification. */
  medicalBoard?: 'patient-research' | 'cancer-report' | 'hospital-ax';
  category: 'Monthly Cancer Voice Report' | 'Weekly LS Cancer Report' | 'Healthcare Strategy Research' | 'Disease Insight Report' | 'Healthcare Strategy Notes' | string;
  title: string;
  date: string;
  /** Exact ISO dates when known; do not invent dates for month-only archives. */
  publishedAt?: string;
  updatedAt?: string;
  excerpt: string;
  readTime: string;
  highlights?: string[];
  isFeatured?: boolean;
  link: string;
}

export const insightsData: InsightItem[] = [
{
  "domain": "healthcare",
  "medicalBoard": "cancer-report",
  "category": "LS AX 리포트",
  "title": "LS AX 리포트 - 갑상선암 수술 후 경부·음성 재활과 호르몬 관리",
  "date": "2027.01.02",
  "publishedAt": "2027-01-02",
  "excerpt": "갑상선암 환자의 경부·음성 재활, 저요오드식과 호르몬제 복용, 저칼슘혈증 대응 및 2차 암병원의 회복 지원 전략을 살펴봅니다.",
  "readTime": "종합 리포트",
  "highlights": [
    "수술 후 경부·음성·연하 재활",
    "갑상선호르몬제·저요오드식 관리",
    "저칼슘혈증 대응과 병원 회복 지원"
  ],
  "isFeatured": true,
  "link": "/reports/daily/ls-ax-2027-01-02.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "hospital-ax",
  "category": "병원·헬스케어 AI·AX",
  "title": "병원 AI 일일 동향 | AI 전화 상담·재활로봇·임상 안전",
  "date": "2027.01.01",
  "publishedAt": "2027-01-01",
  "excerpt": "병원 AI 전화 상담과 재활로봇 도입, 임상영양 검증, 아부다비 응급 이송, 에이전트 보안과 2027년 의료 AI 규제를 살펴봅니다.",
  "readTime": "일일 동향 · 6분",
  "highlights": [
    "병원 전화 상담 AI와 재활로봇 공급",
    "임상영양 검증 및 응급 이송 지표",
    "AI 에이전트 권한 관리·2027년 규제"
  ],
  "isFeatured": true,
  "link": "/reports/hospital-ax/ls-ax-hospital-2027-01-01.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "cancer-report",
  "category": "LS AX 리포트",
  "title": "LS AX 리포트 - 폐암 치료와 회복을 위한 호흡재활·영양·폐렴 조기대응",
  "date": "2027.01.01",
  "publishedAt": "2027-01-01",
  "excerpt": "폐암 환자의 호흡재활과 고단백 영양, 치료별 폐렴 위험 신호 및 2차 암병원의 다학제 회복 지원 전략을 살펴봅니다.",
  "readTime": "종합 리포트",
  "highlights": [
    "폐암 수술 전후 및 비수술 호흡재활",
    "암악액질·고단백 영양 관리",
    "방사선·면역관련폐렴 대응과 병원 회복 지원"
  ],
  "isFeatured": true,
  "link": "/reports/daily/ls-ax-2027-01-01.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "hospital-ax",
  "category": "병원·헬스케어 AI·AX",
  "title": "병원 AI 일일 동향 | 생성형 AI 보안·도입 후 평가·심사 혁신",
  "date": "2026.12.31",
  "publishedAt": "2026-12-31",
  "excerpt": "서울성모병원 데이터 등급별 AI 활용 지침, 서울아산병원 도입 후 평가, 심평원 심사 혁신과 해외 의료데이터 보안 동향을 살펴봅니다.",
  "readTime": "일일 동향 · 6분",
  "highlights": [
    "생성형 AI 데이터 등급·보안",
    "의료 AI 사전·사후 평가와 심사 혁신",
    "해외 보안·선별 연구·EMR 전환"
  ],
  "isFeatured": true,
  "link": "/reports/hospital-ax/ls-ax-hospital-2026-12-31.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "cancer-report",
  "category": "LS AX 리포트",
  "title": "LS AX 리포트 - 간암 치료와 회복을 위한 간 기능·근감소증·영양 관리",
  "date": "2026.12.31",
  "publishedAt": "2026-12-31",
  "excerpt": "2026년 간세포암종 진료지침과 전신항암 심사기준, 근감소증 예방 운동·영양 관리, 부작용 대응 및 2차 암병원의 회복 지원 전략을 살펴봅니다.",
  "readTime": "종합 리포트",
  "highlights": [
    "2026년 간암 진료지침·전신항암 심사기준",
    "근감소증·LES 영양·재활운동",
    "치료별 이상반응과 병원 회복 지원"
  ],
  "isFeatured": true,
  "link": "/reports/daily/ls-ax-2026-12-31.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "hospital-ax",
  "category": "병원·헬스케어 AI·AX",
  "title": "병원 AI 일일 동향 | 병원 협업·의료 AI 급여 논의·전산 복구",
  "date": "2026.12.30",
  "publishedAt": "2026-12-30",
  "excerpt": "인하대병원의 AI 협업 환경, 국내 일반병동 실증과 수가 논의, 해외 EHR 원무 연계 및 전산 장애 복구를 살펴봅니다.",
  "readTime": "일일 동향 · 6분",
  "highlights": [
    "전 직원 AI 협업·일반병동 연구",
    "의료 AI 급여 논의·EHR 원무 연계",
    "AI 광고 규제·전산 복구"
  ],
  "isFeatured": true,
  "link": "/reports/hospital-ax/ls-ax-hospital-2026-12-30.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "cancer-report",
  "category": "LS AX 리포트",
  "title": "LS AX 리포트 - 위암 수술 후 영양·덤핑증후군·근감소증 관리",
  "date": "2026.12.30",
  "publishedAt": "2026-12-30",
  "excerpt": "위절제술 후 식사 적응, 덤핑증후군과 영양 결핍, 근력·골밀도 관리 및 2차 암병원의 부서별 회복 지원 전략을 정리합니다.",
  "readTime": "종합 리포트",
  "highlights": [
    "위절제술 후 영양과 덤핑증후군",
    "근감소증·골밀도와 재활운동",
    "병원 부서별 관리·의료비 안내"
  ],
  "isFeatured": true,
  "link": "/reports/daily/ls-ax-2026-12-30.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "hospital-ax",
  "category": "병원·헬스케어 AI·AX",
  "title": "병원 AI 일일 동향 | 응급 이송·기록 오류·AI 안전성 검증",
  "date": "2026.12.29",
  "publishedAt": "2026-12-29",
  "excerpt": "환자 안전 감지와 군 의료 문진 실증, 경기소방 AI 이송추천, 이집트 유방암 검진, 미국 인증 규칙 변경과 기록 오류 연구를 살펴봅니다.",
  "readTime": "일일 동향 · 6분",
  "highlights": [
    "공간 감지·군 의료 문진·응급 이송 추천",
    "국가 유방암 검진 AI 공급",
    "HTI-5 변경·기록 오류와 안전 검증"
  ],
  "isFeatured": true,
  "link": "/reports/hospital-ax/ls-ax-hospital-2026-12-29.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "cancer-report",
  "category": "LS AX 리포트",
  "title": "LS AX 리포트 - 대장암 회복을 위한 운동 코칭·배변 재활·영양 관리",
  "date": "2026.12.29",
  "publishedAt": "2026-12-29",
  "excerpt": "대장암 치료 후 운동 코칭 연구와 배변·장루·말초신경병증 관리, 단계별 영양 및 2차 암병원의 부서별 실행 전략을 살펴봅니다.",
  "readTime": "종합 리포트",
  "highlights": [
    "대장암 구조화 운동·생존 연구",
    "배변 재활·장루·신경병증 관리",
    "단계별 영양·심리·의료비 안내"
  ],
  "isFeatured": true,
  "link": "/reports/daily/ls-ax-2026-12-29.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "hospital-ax",
  "category": "병원·헬스케어 AI·AX",
  "title": "병원 AI 일일 동향 | 의무기록 자동화의 성과와 청구·추적 관리",
  "date": "2026.12.28",
  "publishedAt": "2026-12-28",
  "excerpt": "진료기록 AI의 시간 절감과 청구 검증, 응급실 혼잡 예측, CT 우연 폐결절 추적, 신약개발 연합학습 및 치과 AI 동향을 점검합니다.",
  "readTime": "일일 동향 · 6분",
  "highlights": [
    "진료기록 작성시간과 문서 길이",
    "청구 정확성 및 환자 비용 안내",
    "응급실·CT 추적·연합학습 사례"
  ],
  "isFeatured": true,
  "link": "/reports/hospital-ax/ls-ax-hospital-2026-12-28.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "cancer-report",
  "category": "LS AX 리포트",
  "title": "LS AX 리포트 - 유방암 회복을 위한 림프부종·관절통 관리와 생활 지원",
  "date": "2026.12.28",
  "publishedAt": "2026-12-28",
  "excerpt": "유방암 환자의 재활·영양·운동·마음건강과 의료비 지원, 2차 암병원의 부서별 실무 대응을 정리했습니다.",
  "readTime": "종합 리포트",
  "highlights": [
    "유방암 림프부종·재활운동",
    "항호르몬제 관절통·골소실 관리",
    "영양·심리·의료비 지원"
  ],
  "isFeatured": true,
  "link": "/reports/daily/ls-ax-2026-12-28.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "hospital-ax",
  "category": "병원·헬스케어 AI·AX",
  "title": "병원 AI 일일 동향 | 대화 안전성·예외 처리·비대면진료",
  "date": "2026.12.25",
  "publishedAt": "2026-12-25",
  "excerpt": "다회차 의료 AI 안전성 연구, 병원 AI 시범사업의 중단과 확대, 비대면진료 제도 시행 및 병원 현장 사례를 검토합니다.",
  "readTime": "일일 동향 · 6분",
  "highlights": [
    "의료 AI 다회차 대화 안전성 연구",
    "병원 AI 시범사업 중단과 예외 처리",
    "비대면진료 시행 및 국내외 도입 사례"
  ],
  "isFeatured": true,
  "link": "/reports/hospital-ax/ls-ax-hospital-2026-12-25.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "hospital-ax",
  "category": "병원·헬스케어 AI·AX",
  "title": "병원 AI 일일 동향 | 현장 중심 AI 개발·검증·연구데이터",
  "date": "2026.12.24",
  "publishedAt": "2026-12-24",
  "excerpt": "병원 직원 주도 AI 개발, 분당차병원 인재 양성, 명지병원 기록 AI 협약, 영상 AI 통합, 연구데이터와 보건의료 R&D를 살펴봅니다.",
  "readTime": "일일 동향 · 5분",
  "highlights": [
    "직원 중심 AI 도구 개발과 검토 절차",
    "진료기록 AI 협약과 영상 통합",
    "보건의료 연구데이터·AI 관리"
  ],
  "isFeatured": true,
  "link": "/reports/hospital-ax/ls-ax-hospital-2026-12-24.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "hospital-ax",
  "category": "병원·헬스케어 AI·AX",
  "title": "병원 AI 일일 동향 | 영상 판독 보조·운영 AI·현장 안전",
  "date": "2026.12.23",
  "publishedAt": "2026-12-23",
  "excerpt": "흉부 X선 AI 클라우드 변경 허가, 응급 뇌 CT 협력 모델, 수술실 운영 AI와 간호 현장의 안전 요구를 살펴봅니다. 계약·연구·설문·수가 제도의 실제 적용 범위를 구분했습니다.",
  "readTime": "일일 동향 · 5분",
  "highlights": [
    "흉부 X선 클라우드 변경 허가와 응급 뇌 CT 연구",
    "수술실 운영 AI와 간호 현장의 안전 요구",
    "미국 외래 수가 구분과 실제 보장 범위"
  ],
  "isFeatured": true,
  "link": "/reports/hospital-ax/ls-ax-hospital-2026-12-23.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "hospital-ax",
  "category": "병원·헬스케어 AI·AX",
  "title": "병원 AI 일일 동향 | 진료기록·영상 협약·현장 안전",
  "date": "2026.12.22",
  "publishedAt": "2026-12-22",
  "excerpt": "전자의무기록에 붙는 AI 도구, 병원의 직원 제안, 영상 도입 협약과 간호 현장의 안전 요구를 살펴봅니다. 가입 수, 연구 지표, 구축 계획을 실제 환자 성과와 구분했습니다.",
  "readTime": "일일 동향 · 5분",
  "highlights": [
    "국내 병원 업무 개선·전자의무기록 연동",
    "영상 협약과 데이터 연계 계획",
    "간호 현장의 AI 안전 요구"
  ],
  "isFeatured": true,
  "link": "/reports/hospital-ax/ls-ax-hospital-2026-12-22.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "hospital-ax",
  "category": "병원·헬스케어 AI·AX",
  "title": "병원 AI 일일 동향 | 진료기록·상담전화·병원 간 협력",
  "date": "2026.12.18",
  "publishedAt": "2026-12-18",
  "excerpt": "국내외 병원이 AI를 의무기록 초안, 상담전화 분류, 병원 간 전원 협력에 활용한 사례를 살펴봅니다. 실제 운영과 시범 결과, 향후 확대 계획을 구분했습니다.",
  "readTime": "일일 동향 · 6분",
  "highlights": [
    "국내 의료기관의 의무기록·예약·전원 사례",
    "Duke 암센터 상담전화 분류 시범",
    "해외 기록 보조 성과와 정책·시장 동향"
  ],
  "isFeatured": true,
  "link": "/reports/hospital-ax/ls-ax-hospital-2026-12-18.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "hospital-ax",
  "category": "병원·헬스케어 AI·AX",
  "title": "AI가 읽는 급여기준, 병원은 적용 날짜부터 확인하세요",
  "date": "2026.12.17",
  "publishedAt": "2026-12-17",
  "excerpt": "심평원이 일부 급여기준을 읽기 쉬운 데이터로 공개했습니다. 원무팀이 출처와 적용 날짜를 확인하고, 확인이 끝나기 전까지 환자에게 확정 답변을 하지 않는 절차를 제안합니다.",
  "readTime": "실무 리포트 · 4분",
  "highlights": [
    "심평원 급여기준 17개 항목 공개",
    "원문과 실제 적용일 확인",
    "원무 담당자의 가상 사례 검증"
  ],
  "isFeatured": true,
  "link": "/reports/hospital-ax/ls-ax-hospital-2026-12-17.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "hospital-ax",
  "category": "병원·헬스케어 AI·AX",
  "title": "병원 AI의 성능표에 ‘답하지 못한 건수’도 넣으세요",
  "date": "2026.12.16",
  "publishedAt": "2026-12-16",
  "excerpt": "다나파버의 백혈병 분류 연구와 국내 원격중환자실 협력 사례를 바탕으로, AI가 답을 내는 범위와 답을 내지 못할 때의 업무 절차를 나눠 점검합니다.",
  "readTime": "실무 리포트 · 4분",
  "highlights": [
    "백혈병 AI의 분석 가능 범위와 판단 보류",
    "원격중환자실의 협력 운영",
    "담당자 확인과 수신 실패를 기록하는 방법"
  ],
  "isFeatured": true,
  "link": "/reports/hospital-ax/ls-ax-hospital-2026-12-16.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "hospital-ax",
  "category": "병원·헬스케어 AI·AX",
  "title": "병원 AI 도입 전, 환자가 도움받는 경로부터 점검하세요",
  "date": "2026.12.15",
  "publishedAt": "2026-12-15",
  "excerpt": "국립암센터의 소아고형암 가족 지원 사이트, 제주 의료질향상학회 사례, 미국 유방암 학회에서 살펴본 환자 안내와 AI 검증 기준입니다.",
  "readTime": "실무 리포트 · 4분",
  "highlights": [
    "국립암센터의 소아고형암 가족 지원",
    "병원 환자경험과 조제·검수 개선",
    "AI 적용 전에 확인할 환자 안내 기준"
  ],
  "isFeatured": true,
  "link": "/reports/hospital-ax/ls-ax-hospital-2026-12-15.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "hospital-ax",
  "category": "병원·헬스케어 AI·AX",
  "title": "병원 AI, 바뀐 규정과 현장 상태를 어떻게 구분할까",
  "date": "2026.12.14",
  "publishedAt": "2026-12-14",
  "excerpt": "의정부성모병원의 AX 착수, 영국 수술실 운영 대시보드, SABCS와 MD 앤더슨의 연구를 바탕으로 병원 AI가 규정·관찰·예측·연구를 구별하는 방법을 정리했습니다.",
  "readTime": "실무 리포트 · 4분",
  "highlights": [
    "병원 규정과 예외 공지 우선순위",
    "수술실 실시간 관찰과 예상 종료 분리",
    "암 연구의 단계와 분석군 표시"
  ],
  "isFeatured": true,
  "link": "/reports/hospital-ax/ls-ax-hospital-2026-12-14.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "cancer-report",
  "category": "LS AX 리포트",
  "title": "LS AX 리포트 - 항암 뒤 딸꾹질과 장루 장애 진단, 검체검사 신고",
  "date": "2026.12.14",
  "publishedAt": "2026-12-14",
  "excerpt": "항암 뒤 딸꾹질을 의료진에게 알릴 때, 장루·요루 장애 진단 시기와 검체검사 계약 신고 조건을 정리했습니다.",
  "readTime": "종합 리포트",
  "highlights": [
    "항암 뒤 딸꾹질",
    "장루·요루 장애 진단",
    "검체검사 계약 신고"
  ],
  "isFeatured": true,
  "link": "/reports/daily/ls-ax-2026-12-14.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "hospital-ax",
  "category": "병원·헬스케어 AI·AX",
  "title": "병원 AI, 어디까지 안내하고 언제 직원에게 넘길까",
  "date": "2026.12.13",
  "publishedAt": "2026-12-13",
  "excerpt": "서울아산병원, Dana-Farber와 SABCS 사례를 바탕으로 병원 AI의 안내 범위와 직원 확인 기준을 정리했습니다.",
  "readTime": "실무 리포트 · 4분",
  "highlights": [
    "서울아산병원 AI Docs와 시제품 구분",
    "Dana-Farber 암 환자 유사군",
    "원무와 진료팀 안내 분리"
  ],
  "isFeatured": true,
  "link": "/reports/hospital-ax/ls-ax-hospital-2026-12-13.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "hospital-ax",
  "category": "병원·헬스케어 AI·AX",
  "title": "환자가 남긴 말, 요약보다 먼저 보존할 것",
  "date": "2026.12.12",
  "publishedAt": "2026-12-13",
  "excerpt": "환자의 말, 미응답 항목, 직원이 확인한 사실을 서로 다른 항목으로 기록하는 방법입니다. 12월 12일자 리포트입니다.",
  "readTime": "실무 리포트 · 4분",
  "highlights": [
    "환자·보호자 구분",
    "원문과 요약 및 직원 확인 분리",
    "미응답과 정정 사례 검증"
  ],
  "isFeatured": true,
  "link": "/reports/hospital-ax/ls-ax-hospital-2026-12-12.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "hospital-ax",
  "category": "병원·헬스케어 AI·AX",
  "title": "병원 AI가 내놓은 답, 근거까지 확인할 수 있나요?",
  "date": "2026.12.11",
  "publishedAt": "2026-12-11",
  "excerpt": "세브란스 암 진료 AI 연구와 미국 외래 기록 개선 사례로 살펴본 환자 안내용 AI 검증 기준입니다.",
  "readTime": "실무 리포트 · 4분",
  "highlights": [
    "세브란스 CoMMa 연구의 비교 기준",
    "ABFM 외래 기록의 실무 사례",
    "환자 안내에 근거와 확인일 표시"
  ],
  "isFeatured": true,
  "link": "/reports/hospital-ax/ls-ax-hospital-2026-12-11.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "hospital-ax",
  "category": "병원·헬스케어 AI·AX",
  "title": "암 치료가 끝난 뒤, 다음 진료가 이어졌는지 확인하는 법",
  "date": "2026.12.09",
  "publishedAt": "2026-12-09",
  "excerpt": "국립암센터의 지역 진료협력과 미국 유방암 심포지엄의 환자 참여 사례를 살펴보고, 병원이 안내에서 실제 연결까지 확인할 기준을 제안합니다.",
  "readTime": "실무 리포트 · 4분",
  "highlights": [
    "국립암센터 진료협력 간담회",
    "SABCS 환자 참여 프로그램",
    "의뢰 접수와 예약 확정을 분리하는 검증"
  ],
  "isFeatured": true,
  "link": "/reports/hospital-ax/ls-ax-hospital-2026-12-09.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "cancer-report",
  "category": "LS AX 리포트",
  "title": "LS AX 리포트 - 항암 중 빈혈과 수혈비, 암 치료 뒤 재활",
  "date": "2026.12.09",
  "publishedAt": "2026-12-09",
  "excerpt": "항암 중 빈혈 연구와 헌혈증서 사용 범위, 암 치료 뒤 회복기 재활 상담에 필요한 질문을 정리했습니다.",
  "readTime": "종합 리포트",
  "highlights": [
    "항암 중 빈혈",
    "헌혈증서 사용 범위",
    "치료 뒤 재활 상담"
  ],
  "isFeatured": true,
  "link": "/reports/daily/ls-ax-2026-12-09.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "hospital-ax",
  "category": "병원·헬스케어 AI·AX",
  "title": "AI 간호기록, 한 번 고친 오류가 다시 나오지 않게 하려면",
  "date": "2026.12.08",
  "publishedAt": "2026-12-08",
  "excerpt": "미국 스크립스의 간호기록 시범사업과 국내 의료데이터 검증 동향을 바탕으로, 직원이 수정한 오류를 다음 버전의 재시험에 쓰는 방법을 제안합니다.",
  "readTime": "실무 리포트 · 4분",
  "highlights": [
    "스크립스 간호기록 시범사업의 범위",
    "국내 의료데이터 검증 지원",
    "가상 사례로 오류 재발을 점검하는 방법"
  ],
  "isFeatured": true,
  "link": "/reports/hospital-ax/ls-ax-hospital-2026-12-08.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "hospital-ax",
  "category": "병원·헬스케어 AI·AX",
  "title": "첫 진료 전, 환자가 다시 설명하지 않게 하려면",
  "date": "2026.12.07",
  "publishedAt": "2026-12-07",
  "excerpt": "메이요클리닉의 진료 전 문진 초기 평가와 국내 의료데이터 지침을 바탕으로, 환자 말을 확인 가능한 메모로 넘기는 병원 업무를 제안합니다.",
  "readTime": "실무 리포트 · 4분",
  "highlights": [
    "메이요클리닉 진료 전 문진 초기 평가",
    "국내 의료데이터 가이드라인 확인",
    "가상 12건으로 검증하는 직원 검토 흐름"
  ],
  "isFeatured": true,
  "link": "/reports/hospital-ax/ls-ax-hospital-2026-12-07.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "cancer-report",
  "category": "LS AX 리포트",
  "title": "LS AX 리포트 - 항암 후 낙상 예방과 의료급여 외래 의뢰, 가임력 보존",
  "date": "2026.12.07",
  "publishedAt": "2026-12-07",
  "excerpt": "항암 뒤 어지러울 때 도움을 받는 방법, 의료급여 수급자의 입원 중 외래 의뢰, 치료 전 가임력 보존과 지원 조건을 정리했습니다.",
  "readTime": "종합 리포트",
  "highlights": [
    "항암 뒤 어지러우면 혼자 걷지 않기",
    "외래 출발 전 의료급여의뢰서 확인",
    "가임력 상담은 암 치료 전에"
  ],
  "isFeatured": true,
  "link": "/reports/daily/ls-ax-2026-12-07.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "hospital-ax",
  "category": "병원·헬스케어 AI·AX",
  "title": "휴진·접수 안내가 서로 다를 때, 병원 AI는 어디까지 답해야 할까",
  "date": "2026.12.06",
  "publishedAt": "2026-12-06",
  "excerpt": "홈페이지와 지도 검색의 진료시간이 다를 때 환자에게 무엇을 답할지, 예약 요청과 예약 확정을 구분하는 방법과 함께 정리했습니다.",
  "readTime": "실무 리포트 · 4분",
  "highlights": [
    "한양대학교병원의 환자 안내 관리 사례",
    "UT MD Anderson의 첫 방문 요청 절차",
    "휴진·접수 오류를 막는 12가지 가상 질문"
  ],
  "isFeatured": true,
  "link": "/reports/hospital-ax/ls-ax-hospital-2026-12-06.html"
},
{
  "domain": "healthcare",
  "medicalBoard": "hospital-ax",
  "category": "병원·헬스케어 AI·AX",
  "title": "병원 AI, 무엇부터 도입할까: 환자 인계와 기록 초안의 2주 검증법",
  "date": "2026.12.04",
  "publishedAt": "2026-12-04",
  "excerpt": "AI가 초안을 빨리 만들었다고 환자 인계까지 빨라진 것은 아닙니다. 공공병원 시연과 해외 연구를 구분해 읽고, 병원과 헬스케어 업체가 도입 전에 무엇을 검증해야 하는지 정리했습니다.",
  "readTime": "실무 리포트 · 6분",
  "highlights": [
    "공공병원 시연과 해외 연구에서 확인한 근거",
    "국내외 암센터의 진료 연계와 환자 지원",
    "병원·헬스케어 업체용 2주 검증 기준"
  ],
  "isFeatured": true,
  "link": "/reports/hospital-ax/ls-ax-hospital-2026-12-04.html"
},
  {
  "domain": "healthcare",
  "medicalBoard": "cancer-report",
  "category": "LS AX 리포트",
  "title": "LS AX 리포트 - 항암 중 예방접종, 위암 2차 항암 급여와 환우 지원",
  "date": "2026.12.04",
  "publishedAt": "2026-12-04",
  "excerpt": "항암 중 예방접종 전 확인할 질문과 발열 대응, 위암 2차 항암 급여 확대 심의 결과, 실손·돌봄치료비와 환우 지원을 정리했습니다.",
  "readTime": "종합 리포트",
  "highlights": [
    "항암 중 예방접종 전 확인할 세 가지",
    "위암 2차 항암 급여 심의 결과",
    "재가암환자 지원과 환우 모임"
  ],
  "isFeatured": true,
  "link": "/reports/daily/ls-ax-2026-12-04.html"
},
  {
  "domain": "healthcare",
  "medicalBoard": "cancer-report",
  "category": "LS AX 리포트",
  "title": "LS AX 리포트 - 위 수술 뒤 식사, 케모포트 관리와 폐암 호흡재활",
  "date": "2026.12.02",
  "publishedAt": "2026-12-02",
  "excerpt": "위 수술 뒤 식후 증상과 식사 관리, 케모포트 이상 증상과 관리 기관, 폐암 수술 뒤 호흡재활을 정리했습니다. 환자와 보호자가 물어볼 일과 병원 부서별 검토 과제를 함께 담았습니다.",
  "readTime": "종합 리포트",
  "highlights": [
    "위 수술 뒤 식사와 증상 기록",
    "케모포트 관리 기관 확인",
    "폐 수술 뒤 호흡재활 상담"
  ],
  "isFeatured": true,
  "link": "/reports/daily/ls-ax-2026-12-02.html"
},
  {
    "domain": "healthcare",
    "medicalBoard": "cancer-report",
    "category": "LS AX 리포트",
    "title": "LS AX 리포트 - 암환자 입원비와 의료비 지원, 복용약 확인",
    "date": "2026.11.30",
    "publishedAt": "2026-11-30",
    "excerpt": "암환자 입원 전 확인할 병실료와 퇴원 전 의료비 지원, 입원 첫날 복용약 확인을 정리합니다. 보험금 지급 지연과 청년 암생존자 연구도 적용 조건과 함께 살펴봅니다.",
    "readTime": "종합 리포트",
    "highlights": [
      "입원 전 병실료 확인",
      "퇴원 전 긴급복지 의료지원 요청",
      "입원 첫날 복용약 확인"
    ],
    "isFeatured": true,
    "link": "/reports/daily/ls-ax-2026-11-30.html"
  },
  {
    "domain": "healthcare",
    "medicalBoard": "cancer-report",
    "category": "LS AX 리포트",
    "title": "LS AX 리포트 - 위암 치료 급여와 위절제 후 추적관리",
    "date": "2026.11.30",
    "publishedAt": "2026-11-30",
    "excerpt": "위암 1차 치료 급여의 적용 조건과 병기별 상대생존율, 위절제 후 합병증과 추적 외래에서 확인할 항목을 정리합니다.",
    "readTime": "위암 특집",
    "highlights": [
      "치료 급여",
      "수술 후 회복",
      "추적 외래"
    ],
    "isFeatured": true,
    "link": "/reports/daily/ls-ax-2026-11-30-gastric.html"
  },
  {
    "domain": "healthcare",
    "medicalBoard": "cancer-report",
    "category": "LS AX 리포트",
    "title": "LS AX 리포트 - 첫 방문 진료기록 준비와 당뇨 동반 항암 환자 식사",
    "date": "2026.11.23",
    "publishedAt": "2026-11-23",
    "excerpt": "첫 방문 진료기록과 영상 준비, 당뇨 동반 항암 환자의 식사 부담을 환자 경험과 근거로 살펴봅니다. 진료정보교류 사례와 원무·상담·영양·간호의 개선 제안, 항암제 공급 불안정 보도를 정리합니다.",
    "readTime": "종합 리포트",
    "highlights": [
      "첫 방문 기록 준비와 전송 요청",
      "당뇨 동반 항암 환자의 식사·체중",
      "항암제 공급 불안정과 일정 확인"
    ],
    "isFeatured": true,
    "link": "/reports/daily/ls-ax-2026-11-23.html"
  },
  {
    "domain": "healthcare",
    "medicalBoard": "cancer-report",
    "category": "LS AX 리포트",
    "title": "LS AX 리포트 - 항암 탈모·림프부종 지원과 실손 청구·입원 상담 개선",
    "date": "2026.11.20",
    "publishedAt": "2026-11-20",
    "excerpt": "항암 탈모와 림프부종을 겪는 환자의 목소리에서 병원 서비스 개선 과제를 살펴봅니다. 실손 청구 서류, 입원 상담, 재활 수가와 정책 보도의 조건·확인 사항을 정리합니다.",
    "readTime": "종합 리포트",
    "highlights": [
      "탈모 상담과 가발 지원 안내",
      "림프부종 착용 점검과 기록",
      "입원 상담의 제도 오해 줄이기"
    ],
    "isFeatured": true,
    "link": "/reports/daily/ls-ax-2026-11-20.html"
  },
  {
  "domain": "healthcare",
  "medicalBoard": "cancer-report",
  "category": "LS AX 리포트",
  "title": "LS AX 리포트 - 병동 이동·재활과 B형간염 재활성화 예방",
  "date": "2026.11.18",
  "publishedAt": "2026-11-18",
  "excerpt": "병동 이동 증진과 혈액암 재활 사례를 살펴봅니다. B형간염 선별검사·예방약 확인, 퇴원 후 운동과 직장 복귀 지원의 적용 조건과 연구 한계를 정리합니다.",
  "readTime": "종합 리포트",
  "highlights": [
    "종양 병동의 이동 보조 프로그램",
    "B형간염 검사와 예방약 확인",
    "이동 기록과 병동 내 재활"
  ],
  "isFeatured": true,
  "link": "/reports/daily/ls-ax-2026-11-18.html"
},
  {
  "domain": "healthcare",
  "medicalBoard": "cancer-report",
  "category": "LS AX 리포트",
  "title": "LS AX 리포트 - 운동·영양 통합 재활과 퇴원 후 자기관리 지원",
  "date": "2026.11.16",
  "publishedAt": "2026-11-18",
  "excerpt": "항암 중 재택 운동과 다학제 재활 연구를 살펴봅니다. GLIM 영양불량 진단, 간호 심리 지원, 운동 유지율과 직장 복귀 지원의 근거·한계를 정리합니다.",
  "readTime": "종합 리포트",
  "highlights": [
    "항암 중 재택 운동의 국내 사례",
    "다학제 재활의 성과와 한계",
    "GLIM 영양불량 진단 절차"
  ],
  "isFeatured": true,
  "link": "/reports/daily/ls-ax-2026-11-16.html"
},
  {
  "domain": "healthcare",
  "medicalBoard": "cancer-report",
  "category": "LS AX 리포트",
  "title": "LS AX 리포트 - 실손 공제·지급보류와 구강점막염 관리",
  "date": "2026.11.13",
  "publishedAt": "2026-11-13",
  "excerpt": "본인부담상한제 환급금의 실손 공제·지급보류와 계류 법안을 살펴봅니다. 구강점막염 관리·영양 지원, 원예 활동과 환자 응대의 적용 범위와 한계를 정리합니다.",
  "readTime": "종합 리포트",
  "highlights": [
    "실손 공제·지급보류",
    "구강점막염 관리",
    "영양 지원",
    "환자 응대"
  ],
  "isFeatured": true,
  "link": "/reports/daily/ls-ax-2026-11-13.html"
},
  {
  "domain": "healthcare",
  "medicalBoard": "cancer-report",
  "category": "LS AX 리포트",
  "title": "LS AX 리포트 - 암환자 회송·환자분류와 특사경 법안 동향",
  "date": "2026.11.11",
  "publishedAt": "2026-11-13",
  "excerpt": "암환자 전문회송 통계와 환자분류 기준, 특사경 법안의 진행 상황을 살펴봅니다. 회송 기록·시설 안전·환자 응대에 필요한 운영 과제를 정리합니다.",
  "readTime": "종합 리포트",
  "highlights": [
    "암환자 회송",
    "환자분류 기준",
    "특사경 법안",
    "시설 안전"
  ],
  "isFeatured": true,
  "link": "/reports/daily/ls-ax-2026-11-11.html"
},
  {
  "domain": "healthcare",
  "medicalBoard": "cancer-report",
  "category": "LS AX 리포트",
  "title": "LS AX 리포트 - 인력 등급·의료광고 관리와 항암 오심·구토 대응",
  "date": "2026.11.09",
  "publishedAt": "2026-11-10",
  "excerpt": "요양병원 인력 등급과 의료광고 관리, 항암 오심·구토 보조요법의 근거와 한계를 살펴봅니다. 부서별 운영 과제와 확인할 일정을 정리합니다.",
  "readTime": "종합 리포트",
  "highlights": [
    "인력 등급",
    "의료광고 관리",
    "오심·구토 보조요법",
    "환자 응대"
  ],
  "isFeatured": true,
  "link": "/reports/daily/ls-ax-2026-11-09.html"
},
  {
  "domain": "healthcare",
  "medicalBoard": "cancer-report",
  "category": "LS AX 리포트",
  "title": "LS AX 리포트 - 간병급여·비급여 법안과 재급식증후군 예방",
  "date": "2026.11.06",
  "publishedAt": "2026-11-05",
  "excerpt": "간병급여 검토안과 비급여 관리 법안, 재급식증후군 예방 지침을 살펴봅니다. 수면·보호자 지원과 부서별 과제를 근거·불확실성·운영 제안으로 구분합니다.",
  "readTime": "종합 리포트",
  "highlights": [
    "간병급여 검토안",
    "비급여 법안",
    "재급식 예방",
    "보호자 지원"
  ],
  "isFeatured": true,
  "link": "/reports/daily/ls-ax-2026-11-06.html"
},
  {
  "domain": "healthcare",
  "medicalBoard": "cancer-report",
  "category": "LS AX 리포트",
  "title": "LS AX 리포트 - 진료의뢰·청구 절차와 항암치료 중 발열 대응",
  "date": "2026.11.04",
  "publishedAt": "2026-11-03",
  "excerpt": "요양병원 진료의뢰·청구 기준과 항암치료 중 발열 대응 시간을 살펴봅니다. 운동·불면 관리, 부서별 과제와 일정을 근거·적용 조건·운영 제안으로 구분합니다.",
  "readTime": "종합 리포트",
  "highlights": [
    "의뢰·청구 적용 범위",
    "발열 대응 시간",
    "부서별 운영 제안",
    "출처·확인 필요"
  ],
  "isFeatured": true,
  "link": "/reports/daily/ls-ax-2026-11-04.html"
},
  {
  "domain": "healthcare",
  "medicalBoard": "cancer-report",
  "category": "LS AX 리포트",
  "title": "LS AX 리포트 - 비급여 설명과 한약 병용 관리, 2027년 예산을 준비하는 병원컨설팅 전략",
  "date": "2026.11.02",
  "publishedAt": "2026-11-01",
  "excerpt": "비급여 진료 전 설명, 한약 병용의 안내 차이와 관찰 기록, 2027년 수가·인건비를 살펴봅니다. 재활·예방접종·환자 응대까지 부서별 준비 과제를 근거와 운영 제안으로 구분합니다.",
  "readTime": "종합 리포트",
  "highlights": [
    "가격공개·수가 비교",
    "전략 선택지 3가지",
    "부서별 실행과제",
    "출처·확인 필요"
  ],
  "isFeatured": true,
  "link": "/reports/daily/ls-ax-2026-11-02.html"
},
  {
  "domain": "healthcare",
  "medicalBoard": "cancer-report",
  "category": "LS AX 리포트",
  "title": "LS AX 리포트 - 수가 개편과 입원 인정·항암 급여 변화에 대비하는 병원컨설팅 전략",
  "date": "2026.10.30",
  "publishedAt": "2026-10-30",
  "excerpt": "수가 개편의 손익 추정, 실손 입원 인정의 기록과 조건, 항암 급여 변경을 살펴봅니다. 재활·퇴원 연계·정서 케어까지 부서별 준비 과제를 보도·권고·운영 제안으로 구분합니다.",
  "readTime": "종합 리포트",
  "highlights": [
    "수가 비교 차트",
    "전략 선택지 3가지",
    "부서별 실행과제",
    "출처·확인 필요"
  ],
  "isFeatured": true,
  "link": "/reports/daily/ls-ax-2026-10-30.html"
},
  {
  "domain": "healthcare",
  "category": "LS PVM 환자 리포트",
  "medicalBoard": "patient-research",
  "title": "LS AX 리포트 - 유방암 환자의 불안과 진료실 밖 질문을 줄이는 병원 대응",
  "date": "2026.10.29",
  "publishedAt": "2026-10-29",
  "excerpt": "유방암 커뮤니티 게시글 89건의 어려움·감정·치료 여정을 살펴보고, 검사 결과 설명과 치료 후 상담, 입원 안내를 부서별 실행 제안으로 연결합니다.",
  "readTime": "12쪽 · 환자 분석",
  "highlights": [
    "89건 환자 목소리",
    "분포 차트",
    "부서별 실행 검토",
    "원본 PDF"
  ],
  "isFeatured": true,
  "link": "/reports/patient/breast-patient-questions-2026-10-29.html"
},
  {
    domain: 'healthcare', category: 'LS AX 리포트',
    title: 'LS AX 리포트 - 간병 급여화·비급여 관리·실손 전환에 대응하는 2차암병원 전략',
    date: '2026.10.28', publishedAt: '2026-10-28',
    excerpt: '간병 급여화·비급여 관리·실손 전환을 세 가지 경영 전략으로 연결합니다. 입원 적정성, 낙상·회복·정서 케어와 부서별 실행과제를 보도·확인 필요·운영 제안으로 구분합니다.',
    readTime: '종합 리포트', highlights: ['경영 전략 3가지', '낙상 비교 차트', '부서별 실행과제', '출처와 확인 상태'], isFeatured: true,
    link: '/reports/daily/ls-ax-2026-10-28.html',
  },
  {
    domain: 'healthcare', category: 'LS AX 병원 브리핑',
    title: 'LS AX 리포트 - 암병원 수가·보험 변화와 부서별 대응 과제', date: '2026.10.26',
    excerpt: '정책·보험·암치료·회복·의료광고 이슈를 병원 유형과 부서별로 살펴봅니다. 자료의 기준일과 확인 범위를 구분한 차트·일정·실행 체크리스트.',
    readTime: '종합 브리핑', highlights: ['부서별 이슈', '기관 수·보장률', '출처와 적용 범위', '실행 체크리스트'], isFeatured: true,
    link: '/reports/daily/ls-ax-2026-10-26.html',
  },
  {
    domain: 'business', category: '기업 AX',
    title: 'AI를 써도 일이 남는 이유\n업무를 끝내는 AX 설계', date: 'October 2026',
    excerpt: '글로벌 AI 조사에서 업무 설계와 실제 개발 근거까지. 데이터·AI·사람·시스템을 연결하는 LS AX의 실행 관점과 업무 시간 시뮬레이터.',
    readTime: '9 min read', highlights: ['공식 AI 조사', 'LS AX 실행 설계', '기술 구현 근거', '시간 시뮬레이터'], isFeatured: true,
    link: '/reports/business/enterprise-ax-state-2026',
  },
  {
    domain: 'architecture', category: '건축 리포트',
    title: '준공 후 미분양,\n고객이 판단하는 구조를 설계하다', date: 'October 2026',
    excerpt: '국토교통부 주택통계와 지역별 재고 분석에서 수요의 질문, 콘텐츠, 상담 전환까지. 준공 자산의 시장·홍보·운영을 연결하는 LS AX의 접근.',
    readTime: '10 min read', highlights: ['공식 주택통계', '지역별 분석', '수요·정보 설계', '상담 전환 모델'], isFeatured: true,
    link: '/reports/business/realty-undersold-turnaround-2026-06',
  },
  {
    category: 'Weekly LS Cancer Report',
    title: '간암 환자 케어 리포트\n수술 후 · 항암 중 · 방사선 · 면역재활',
    date: 'June 2026',
    excerpt:
      '제4호 주간리포트. 간암 PVM 193건 기반 — 수술 후 통합치료·실비, 표적치료 부작용, 이식 후 금주·재발 추적 등 단계별 현장 목소리와 부서별 케어 연결 정보.',
    readTime: '12 min read',
    highlights: ['193건 분석', '4단계 케어', 'PVM 현장 목소리', '부서별 연결'],
    isFeatured: true,
    link: '/reports/weekly/liver-care-2026-06-w4',
  },
  {
    category: 'Weekly LS Cancer Report',
    title: '폐암 환자 케어 리포트\n수술 후 · 항암 중 · 방사선 · 면역재활',
    date: 'June 2026',
    excerpt:
      '제4호 주간리포트. 폐암 PVM 456건 기반 — 수술 후 회복, 표적·면역항암 부작용, 방사선 피부 관리, 재발 추적 등 단계별 현장 정보.',
    readTime: '12 min read',
    highlights: ['456건 분석', '4단계 케어', 'PVM 현장 목소리', '부서별 연결'],
    isFeatured: true,
    link: '/reports/weekly/lung-care-2026-06-w4',
  },
  {
    category: 'Weekly LS Cancer Report',
    title: '유방암 환자 케어 리포트\n수술 후 · 항암 중 · 방사선 · 면역재활',
    date: 'June 2026',
    excerpt:
      '제4호 주간리포트. 유방암 PVM 540건 기반 — 퇴원 직후 통합치료, 항암 부작용, 방사선 피부 관리, 면역재활 추적 등 단계별 현장 정보.',
    readTime: '12 min read',
    highlights: ['540건 분석', '4단계 케어', 'PVM 현장 목소리', '부서별 연결'],
    isFeatured: true,
    link: '/reports/weekly/breast-care-2026-06-w4',
  },
  {
    category: 'Weekly LS Cancer Report',
    title: '대장암 환자 케어 리포트\n수술 후 · 항암 중 · 방사선 · 면역재활',
    date: 'June 2026',
    excerpt:
      '제4호 주간리포트. 대장암·직장암 PVM 79건 기반 — 배변 기능 회복, 장루 관리, 항암 중 직장 병행, CEA 재발 추적 등 단계별 현장 정보.',
    readTime: '12 min read',
    highlights: ['79건 분석', '4단계 케어', 'PVM 현장 목소리', '부서별 연결'],
    isFeatured: false,
    link: '/reports/weekly/colon-care-2026-06-w4',
  },
  {
    category: 'Weekly LS Cancer Report',
    title: '위암 환자 케어 리포트\n수술 후 · 항암 중 · 방사선 · 면역재활',
    date: 'June 2026',
    excerpt:
      '제4호 주간리포트. 위암 PVM 41건 기반 — 위 절제 후 식이 적응, 선항암 치료 순서, 반지세포암 재발 우려 등 단계별 현장 정보.',
    readTime: '10 min read',
    highlights: ['41건 분석', '4단계 케어', 'PVM 현장 목소리', '부서별 연결'],
    isFeatured: false,
    link: '/reports/weekly/stomach-care-2026-06-w4',
  },
  {
    category: 'Weekly LS Cancer Report',
    title: '병원 경영·운영전략 리포트\n환자 니즈에서 출발하는 2차암병원의 준비',
    date: 'June 2026',
    excerpt:
      '제4호 경영편. 5대 암종 PVM 1,300여 건에서 반복 관찰된 니즈 신호 기반 — 입원 결정, 비용·행정, 부작용 응대, 식이, 정서·추적 6대 접점.',
    readTime: '15 min read',
    highlights: ['6대 접점', '1,300+건 신호', '병원 준비 포인트', '경영편'],
    isFeatured: true,
    link: '/reports/weekly/hospital-strategy-2026-06-w4',
  },
  {
    category: 'Monthly Cancer Voice Report',
    title: '간암 환자 온라인 니즈 분석 및\n요양·한방병원 의료서비스 강화 전략',
    date: 'March 2026',
    excerpt:
      '2026년 3월 온라인 커뮤니티 DB 264건 분석. 이식·수술, 통증·영양, 보호자 정서까지 요양·한방병원 실행 우선순위와 블로그 토픽을 제시합니다.',
    readTime: '26 min read',
    highlights: ['264건 분석', '부서별 전략 6파트', '우선순위 매트릭스', '콘텐츠 토픽 6선'],
    isFeatured: true,
    link: '/reports/liver-cancer-2026-03',
  },
  {
    category: 'Monthly Cancer Voice Report',
    title: '폐암 환자 온라인 니즈 분석 및\n2차 요양·재활병원 의료서비스 강화 전략',
    date: 'April 2026',
    excerpt:
      '2026년 3월 폐암 커뮤니티 PVM 160건 분석. 수술·항암 이슈, 보호자 목소리, 부서별 실행 전략과 우선순위 매트릭스·블로그 토픽을 정리합니다.',
    readTime: '24 min read',
    highlights: ['160건 분석', '파트별 전략 7부', '우선순위 매트릭스', '콘텐츠 토픽 8선'],
    isFeatured: true,
    link: '/reports/lung-cancer-2026-03',
  },
  {
    category: 'Monthly Cancer Voice Report',
    title: "유방암 환자의 88%는 '불안'하지만\n경험공유로 서로를 치료한다",
    date: 'April 2026',
    excerpt:
      '2026년 4월 1주 유방암 커뮤니티 200건 심층분석. 경험공유·불안·부서별 실행 초점, 니즈 TOP5·핵심 인사이트를 PVM 인사이트 리포트 형식으로 정리합니다.',
    readTime: '18 min read',
    highlights: ['200건 분석', '경험공유 27%', '불안 88%', 'Executive Summary'],
    isFeatured: true,
    link: '/reports/breast-cancer-community-2026-04-w1',
  },
  {
    category: 'Healthcare Strategy Research',
    title: '유방암 환자 니즈 기반\n치료 단계별 케어 전략 리포트\n– PVM 데이터 기반 병원컨설팅 가이드 –',
    date: 'April 2026',
    excerpt: '2026년 3월 620건의 데이터 분석 결과. 환자는 치료보다 “치료를 버티는 방법”을 더 많이 묻고 있습니다. 이 리포트는 환자 질문 데이터를 기반으로 병원의 실제 운영 전략을 재정의합니다.',
    readTime: '24 min read',
    highlights: ['Executive Summary', '데이터 시각화', '부서별 실행 초점', '병원 실행 가이드'],
    isFeatured: true,
    link: '/report/breast-cancer-stage-care-strategy'
  },
  {
    category: 'Healthcare Strategy Research',
    title: '암종별 방사선치료 환자 질문 분석 리포트',
    date: 'March 2026',
    excerpt: 'PVM 기반 2차 암요양·재활병원 부서별 대응 체크리스트 & KPI 가이드. 방사선치료 중 환자와 보호자가 실제로 반복하는 질문을 분석하여 부서별 실행 체크리스트와 KPI를 제시합니다.',
    readTime: '22 min read',
    highlights: ['부서별 체크리스트', 'KPI 가이드', '암종별 환자 보이스', '운영 시스템 설계'],
    isFeatured: true,
    link: '/report/radiotherapy-patient-analysis'
  },
  {
    category: 'Healthcare Strategy Research',
    title: '암치료 형태별 암요양·재활 맞춤 케어 전략',
    date: 'February 2026',
    excerpt: 'PVM DB 기반 2차 암병원 실행 가이드. 수술·항암·방사선 치료 단계별 환자의 실제 질문 데이터(총 125개)를 5개 암종별로 분석하여 2차 암병원의 역할과 KPI 실행 전략을 제시합니다.',
    readTime: '25 min read',
    highlights: ['치료 단계별 전략', '125개 환자 보이스', '5개 암종별 분석', '실행 가이드'],
    isFeatured: true,
    link: '/report/cancer-treatment-type-care-strategy'
  },
  {
    category: 'Healthcare Strategy Notes',
    title: '환자 퇴원·전원 결정 구조 분석 리포트',
    date: 'March 2026',
    excerpt: '환자는 치료가 아니라 관리 공백 때문에 떠납니다. 퇴원과 전원은 치료 실패가 아니라 관리의 불확실성에서 시작됩니다.',
    readTime: '20 min read',
    highlights: ['퇴원 결정 흐름', '4가지 스트레스 축', '5가지 전략', '부서별 매뉴얼'],
    isFeatured: false,
    link: '/report/patient-discharge-transfer-structure'
  },
  {
    category: 'Monthly Cancer Voice Report',
    title: '2026년 2월간 위암 환자 질문 유형 분석 보고서',
    date: 'February 2026',
    excerpt: '위암 환자는 치료보다 "관리의 확실성"을 원합니다. PVM 분석으로 검증된 회복 과정의 불확실성과 실행 가능한 케어 시스템.',
    readTime: '18 min read',
    highlights: ['신체 변화 구조', '케어 프로토콜', '영양·체중 추적', '생활 문제 해결'],
    isFeatured: false,
    link: '/report/stomach-cancer-pvm-analysis'
  },
  {
    category: 'Monthly Cancer Voice Report',
    title: '2026년 2월 폐암 환자 니즈 분석 보고서',
    date: 'February 2026',
    excerpt: '검사 결과 해석, 표적·면역 치료 선택, 재발 공포까지 폐암 환자의 질문 구조와 병원의 실행 전략을 분석합니다.',
    readTime: '15 min read',
    highlights: ['Lung Cancer Insight', 'Patient Voice Analysis', '불안 관리 전략', '2차병원 실행 매뉴얼'],
    isFeatured: false,
    link: '/report/lung-cancer-insight-202602'
  },
  {
    category: 'Healthcare Strategy Research',
    title: '암환자 요양·재활 2차병원을 위한\n환자여정 기반 이상적 의료서비스 실행 매뉴얼',
    date: 'March 2026',
    excerpt: 'PVM 데이터 기반으로 암환자의 검색, 상담, 입원, 회복, 퇴원 이후까지 실제 병원이 적용할 수 있는 실행 전략을 제시합니다.',
    readTime: '20 min read',
    highlights: ['Patient Journey Model', '실행 체크리스트 포함', '부서별 운영 가이드', '복 설계 전략'],
    isFeatured: true,
    link: '/report/cancer-journey-execution-manual'
  },
  {
    category: 'Healthcare Strategy Research',
    title: '암환자 불안 점수 변화 추적 분석 보고서\n— 환자보이스 기반 실행 전략',
    date: 'March 2026',
    excerpt: '진단부터 추적 검사 전까지 환자의 불안 구조를 분석하고 상담, 간호, 재활, 사후관리 부서의 실행 매뉴얼을 제시합니다.',
    readTime: '20 min read',
    highlights: ['Patient Voice Insight', 'Anxiety Curve Model', 'Department Action Plan', '이탈 방지 전략'],
    isFeatured: false,
    link: '/report/cancer-anxiety-voice-execution'
  },
  {
    category: 'Monthly Cancer Voice Report',
    title: '2026년 2월 폐암 환자\n온라인 니즈 분석 보고서',
    date: 'February 20, 2026',
    excerpt: '2026년 2월, 312건의 폐암 환자 온라인 보이스를 분석하여 표적치료, 면역항암, 부작용 관리 등 치료 단계별 고민과 정보 탐색 패턴을 정리했습니다. 데이터 기반으로 폐암 환자 맞춤 의료서비스의 전략 방향을 제시합니다.',
    readTime: '15 min read',
    isFeatured: false,
    link: '/insights/report/202602'
  },
  {
    category: 'Healthcare Strategy Research',
    title: '암요양 및 재활 병원을 위한\nPVM 기반 KPI 실행 설계 보고서',
    date: 'February 22, 2026',
    excerpt: '환자·보호자 질문 1,190건 분석을 기반으로 병원 전체 및 부서별 KPI와 실행 체크리스트를 제시합니다.',
    readTime: '20 min read',
    highlights: ['확신 설계 KPI', '부작용 관리 지표', '회복 프로그램 성과 관리', '부서별 실행 매뉴얼 포함'],
    isFeatured: false,
    link: '/research/pvm-kpi-execution-report'
  },
  {
    category: 'Healthcare Strategy Research',
    title: '암환자 및 보호자 질문 유형 기반\n병원컨설팅 실행 보고서',
    date: 'February 22, 2026',
    excerpt: 'PVM 1,190건 데이터 분석. 6대 페르소나 구조를 기반으로 병원 부서별 실행 매뉴얼을 제시합니다.',
    readTime: '18 min read',
    highlights: ['6대 환자 페르소나', '상담·간호·행정·마케팅 실행 매뉴얼', '확신 구조 설계 전략'],
    isFeatured: false,
    link: '/research/patient-persona-execution'
  },
  {
    category: 'Healthcare Strategy Research',
    title: '암 환자는 언제 병원을 바꾸는가\n— 치료가 아니라 "관리 경험"에서 결정이 갈린다',
    date: 'February 20, 2026',
    excerpt: '2026년 2월 PVM 데이터 531건 분석. 부작용, 관리 불안, 상담 로드맵 부재가 병원 이탈의 핵심 요인임을 확인했습니다.',
    readTime: '12 min read',
    highlights: ['부작용 언급 16.6%', '폐암 비중 59.9%', '"확인 행동" 반복 패턴 발견'],
    isFeatured: false,
    link: '/research/pvm-hospital-switch'
  },
  {
    category: 'Disease Insight Report',
    title: '유방암 환자 장기 치료 단계의\n니즈 구조 분석 보고서',
    date: 'February 2026',
    excerpt: '2026년 2월 PVM 데이터 140건 분석. 호르몬 치료, 수술 후 관리, 장기 복용 불안이 유방암 환자의 핵심 고민임을 확인했습니다.',
    readTime: '12 min read',
    highlights: ['유방암 140건 (26.9%)', '타목시펜 복용 다수 언급', '감정 1위: 궁금'],
    isFeatured: false,
    link: '/disease/breast-cancer-report'
  },
  {
    category: 'Disease Insight Report',
    title: '위암 수술 이후\n환자 생활 적응 니즈 분석 보고서',
    date: 'February 2026',
    excerpt: '2026년 2월 PVM 데이터 분석. 위암 환자의 핵심 고민은 치료가 아니라 식이 관리와 체력 회복 문제에 집중되어 있습니다.',
    readTime: '10 min read',
    highlights: ['수술 후 관리 질문 다수', '식이·영양 관련 니즈 집중', '감정: 걱정/불안 중심'],
    isFeatured: false,
    link: '/disease/stomach-cancer-report'
  },
  {
    category: 'Disease Insight Report',
    title: '대장암 수술 이후\n장 기능 회복 니즈 분석 보고서',
    date: 'February 2026',
    excerpt: '2026년 2월 PVM 데이터 분석. 대장암 환자의 핵심 고민은 배변 변화, 장루 관리, 재발 불안에 집중되어 있습니다.',
    readTime: '10 min read',
    highlights: ['수술 후 배변 문제 다수', '재발 검사 관련 질문 증가', '감정: 걱정/불안 중심'],
    isFeatured: false,
    link: '/disease/colon-cancer-report'
  }
];
