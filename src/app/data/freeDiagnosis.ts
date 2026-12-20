export const diagnosisConcerns = [
  { value: 'search', label: '검색', topic: '홍보·콘텐츠' },
  { value: 'website', label: '홈페이지', topic: '홍보·콘텐츠' },
  { value: 'booking', label: '상담·예약', topic: '상담·직원교육' },
  { value: 'opening', label: '개원', topic: '개원·서비스 기획' },
] as const;

export function getDiagnosisConcern(value: string | null) {
  return diagnosisConcerns.find(concern => concern.value === value);
}

export function diagnosisContactPath(value: string) {
  const params = new URLSearchParams({ type: 'hospital', from: 'free-diagnosis' });
  const concern = getDiagnosisConcern(value);
  if (concern) {
    params.set('concern', concern.value);
    params.set('topic', concern.topic);
  }
  return '/contact?' + params.toString();
}

export const diagnosisRubric = [
  ['홈페이지', 15], ['블로그', 15], ['카카오', 10], ['인스타', 8], ['영상', 7],
  ['검색 관찰', 15], ['문의 동선', 12], ['최신성', 8], ['신뢰', 10],
] as const;
