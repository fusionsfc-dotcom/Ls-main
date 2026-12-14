import { TODO_CONFIRM } from './confirmation';
export const brand = {
  name: 'LS AX 컨설팅',
  specialty: '병의원·암병원 컨설팅과 의료 AX',
  description: '제주 병의원 홍보대행과 무료 온라인 진단, 전국 암요양·암재활 병원 개원·운영 컨설팅, 병원 업무 AI 전환을 소개합니다.',
  origin: 'https://www.lsconsulting.co.kr',
  phone: '010-9297-0940',
  dial: 'tel:+821092970940',
  email: TODO_CONFIRM.business.email || 'fusionsfc@gmail.com'
};
export const credentials = [{
  number: '2010',
  unit: '년부터',
  title: '병원 안에서 시작한 경험',
  detail: '암요양·암한방병원 총관리와 기획'
}, {
  number: '1,000',
  unit: '명 이상',
  title: '직접 마주한 환자의 이야기',
  detail: '암환자 직접 상담 누적 이력'
}, {
  number: '10',
  unit: '개 이상',
  title: '병원마다 다른 과제와 실행',
  detail: '2017년부터 개원·교육·홍보·컨설팅'
}];
export const medicalServices = [{
  id: 'opening',
  number: '01',
  title: '개원 기획',
  description: '어떤 환자를 맞이할지, 어떤 병원으로 시작할지. 병원의 역할과 개원 준비의 우선순위를 정리합니다.',
  output: '개원 기획안 · 준비 과제표 · 단계별 실행안',
  question: '개원을 준비하고 있습니다'
}, {
  id: 'service-design',
  number: '02',
  title: '의료서비스 설계',
  description: '입원 전 안내부터 입원 생활, 퇴원 후 접점까지. 환자의 경험과 병원의 운영을 함께 살펴봅니다.',
  output: '환자 여정 지도 · 서비스 구성안 · 개선 우선순위',
  question: '서비스의 방향을 다시 잡고 싶습니다'
}, {
  id: 'consultation',
  number: '03',
  title: '상담 체계 정비',
  description: '반복되는 질문을 이해하고, 설명과 안내가 담당자와 부서 사이에서 일관되게 이어지도록 돕습니다.',
  output: '상담 체크리스트 · FAQ · 안내와 인계 기준',
  question: '상담의 기준을 만들고 싶습니다'
}, {
  id: 'training',
  number: '04',
  title: '직원교육과 운영 기준',
  description: '환자와 보호자를 이해하는 관점부터 상황별 응대와 협업까지, 현장에서 사용할 기준을 함께 만듭니다.',
  output: '교육안 · 상황별 응대 자료 · 운영 체크리스트',
  question: '상담과 직원교육을 개선하고 싶습니다'
}, {
  id: 'communication',
  number: '05',
  title: '병원 홍보와 콘텐츠',
  description: '의료진과 직원의 이야기에서 환자에게 도움이 될 장면을 찾습니다. 병원과 함께 확인한 내용을 블로그와 홈페이지에 담고 진료 안내와 상담으로 연결합니다.',
  output: '취재 질문지 · 블로그 원고 · 홈페이지 구성안',
  question: '병원의 강점을 제대로 알리고 싶습니다'
}, {
  id: 'digital',
  number: '06',
  title: '병원 업무 AI 전환(AX)',
  description: '상담·행정·운영의 반복 업무를 분석해 AI 전환 과제를 정하고, 병원 현장에 맞는 서비스와 업무 플랫폼을 기획·개발합니다. 도입 후 운영과 유지보수까지 이어갑니다.',
  output: 'AX 서비스 기획 · 웹·앱·업무 플랫폼 개발 · 운영·유지보수',
  question: '병원 업무를 AI로 전환하고 싶습니다'
}];
export const medicalFaqs = [{
  question: '어떤 병원이 상담할 수 있나요?',
  answer: '암요양병원, 암특화 한방병원, 재활병원 등에서 개원과 서비스 운영, 상담·직원교육·홍보를 준비하거나 개선하려는 경영진과 실무자가 상담할 수 있습니다.'
}, {
  question: '개원 이후에도 컨설팅이 가능한가요?',
  answer: '가능합니다. 현재 서비스와 운영을 살펴 상담, 교육, 홍보, 디지털 업무 가운데 먼저 개선할 과제를 함께 정합니다.'
}, {
  question: '직원교육만 의뢰할 수 있나요?',
  answer: '교육 목적과 대상, 현장 상황을 먼저 확인하고 필요한 교육 범위를 협의합니다.'
}, {
  question: 'PVM은 어떻게 활용하나요?',
  answer: '환자의 질문과 경험에서 반복되는 주제를 살펴 상담 안내, 교육, 콘텐츠와 서비스 개선 과제를 검토하는 데 활용합니다.'
}, {
  question: '프로그램 도입이 필수인가요?',
  answer: '병원의 과제와 업무 흐름을 먼저 살펴봅니다. 시스템이 필요한 경우 도입 또는 개발 범위를 별도로 제안합니다.'
}, {
  question: '비용과 기간은 어떻게 정하나요?',
  answer: '병원의 단계, 검토 범위, 현장 참여와 제작·개발 범위를 정한 뒤 협의합니다.'
}];
export const processSteps = [['현황 파악', '담당자 인터뷰와 자료 검토로 현재의 과제를 듣습니다.'], ['우선순위 합의', '병원의 단계와 실행 여건에 맞춰 먼저 할 일을 정합니다.'], ['실행안 설계', '서비스·교육·콘텐츠·시스템의 구체적인 실행안을 만듭니다.'], ['현장 적용', '담당자 교육과 실제 업무 적용을 연결합니다.'], ['운영 점검', '함께 정한 기준으로 적용 결과와 다음 과제를 살펴봅니다.']];
