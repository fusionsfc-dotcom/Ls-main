export const topics = {
  diagnosis: '병원컨설팅', happycare: '해피케어 시연', marketing: '병의원 홍보대행',
  website: 'AI 최적화 홈페이지 제작',
  ...Object.fromEntries(['개원·서비스 기획', '상담·직원교육', '홍보·콘텐츠', '의료 AX', '기업 AX', '기타'].map(t => [t,t])),
  'free-diagnosis': '무료 온라인 진단표 신청'
};
const mobile = /^(?:0|\+82[ -]?)1(?:0[ -]?\d{4}|[16789][ -]?\d{3,4})[ -]?\d{4}$/;
const email = /^[^\s@<>]+@[^\s@<>.]+(?:\.[^\s@<>.]+)+$/;
const phone = /^(?:0\d{1,2}|\+82[ -]?\d{1,2})[ -]?\d{3,4}[ -]?\d{4}$/;
export function validate(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data) || data.websiteUrl ||
      Object.values(data).some(value => typeof value !== 'string')) return '입력 내용을 확인해 주세요.';
  const {topic, organization='', contact='', manager='', task='', email:address=''} = data;
  if (data.consent !== 'yes') return '개인정보 수집·이용에 동의해 주세요.';
  if (!Object.hasOwn(topics,topic)) return '상담 주제를 선택해 주세요.';
  if ([organization,manager].some(s => s.length > 80) || task.length > 500)
    return '입력한 내용이 글자 수 제한을 넘었습니다.';
  if (topic === 'free-diagnosis') {
    if (!organization.trim()) return '병원명을 입력해 주세요.';
    if (contact.length > 20 || !mobile.test(contact.trim())) return '휴대폰 번호를 확인해 주세요.';
    if (address.length > 120 || !email.test(address.trim())) return '이메일 주소를 확인해 주세요.';
  } else if (contact.length > 120 || !(email.test(contact.trim()) || phone.test(contact.trim()))) {
    return '전화번호 또는 이메일 주소를 확인해 주세요.';
  }
  return '';
}
