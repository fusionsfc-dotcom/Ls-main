export interface HospitalProject {
  id: string;
  name: string;
  category: string;
  tags: string[];
  image?: { src: string; srcSet: string; alt: string };
  website?: string;
  records: {
    year?: number;
    scope: string;
  }[];
}
export const hospitalProjects: HospitalProject[] = [{
  id: 'gapyeong-sansok',
  name: '가평산속요양병원',
  category: '암요양',
  tags: ['개원·기획'],
  records: [{
    year: 2011,
    scope: '개원 및 운영기획팀장'
  }]
}, {
  id: 'mokto',
  name: '목토한방병원',
  category: '암특화 한방',
  tags: ['개원·기획'],
  records: [{
    year: 2017,
    scope: '암특화 한방병원 개원기획'
  }]
}, {
  id: 'baekse',
  name: '감인의료재단 백세요양병원',
  category: '암요양',
  tags: ['홍보·경영지원'],
  records: [{
    year: 2018,
    scope: '암특화 요양병원 홍보대행 및 경영지원'
  }]
}, {
  id: 'seoul-healing',
  image: { src: '/images/optimized-v1/heal-960.webp', srcSet: '/images/optimized-v1/heal-480.webp 480w, /images/optimized-v1/heal-768.webp 768w, /images/optimized-v1/heal-960.webp 960w, /images/optimized-v1/heal-1280.webp 1280w', alt: '서울힐링요양병원 사진' },
  website: 'https://www.seoulhealinghospital.co.kr/',
  name: '서울힐링요양병원',
  category: '암요양',
  tags: ['개원·기획', '홍보·경영지원'],
  records: [{
    year: 2019,
    scope: '암특화 요양병원 개원기획 및 홍보·경영지원'
  }]
}, {
  id: 'rusk-seoul',
  image: { src: '/images/optimized-v1/rh-960.webp', srcSet: '/images/optimized-v1/rh-480.webp 480w, /images/optimized-v1/rh-768.webp 768w, /images/optimized-v1/rh-960.webp 960w, /images/optimized-v1/rh-1280.webp 1280w', alt: '러스크서울병원 사진' },
  website: 'https://ruskseoul.co.kr/',
  name: '러스크서울병원',
  category: '암병동 유치·재활 연계',
  tags: ['암병동 유치', '의료진·스태프 교육', '재활 연계'],
  records: [{
    year: 2020,
    scope: '암병동 유치 컨설팅 및 의료진·스태프 교육'
  }]
}, {
  id: 'amina',
  image: { src: '/images/optimized-v1/amina.webp', srcSet: '/images/optimized-v1/amina.webp 658w', alt: '아미나요양병원 전경' },
  name: '아미나요양병원',
  category: '암특화 병원',
  tags: ['개원·기획'],
  records: [{
    year: 2021,
    scope: '암특화 병원 개원컨설팅'
  }]
}, {
  id: 'webiang',
  name: '위비앙병원',
  category: '암특화 병원',
  tags: ['개원·기획'],
  records: [{
    year: 2021,
    scope: '암특화 병원 개원컨설팅'
  }]
}, {
  id: 'beautiful',
  name: '뷰티풀한방병원',
  category: '컨설팅 · 홈페이지 · 온라인 홍보',
  tags: ['홍보·경영지원'],
  image: { src: '/images/optimized-v1/bt-960.webp', srcSet: '/images/optimized-v1/bt-480.webp 480w, /images/optimized-v1/bt-768.webp 768w, /images/optimized-v1/bt-960.webp 960w, /images/optimized-v1/bt-1280.webp 1280w', alt: '뷰티풀한방병원 사진' },
  website: 'https://www.btful.co.kr/',
  records: [{ year: 2026, scope: 'AI 최적화 홈페이지 구축' }]
}, {
  id: 'onco-plus',
  name: '온코플러스의원',
  category: '암특화의원',
  tags: ['홍보·경영지원'],
  records: [{ year: 2025, scope: '암특화의원 브랜딩 홈페이지 구축' }]
}, {
  id: 'nature',
  name: '네이처요양병원',
  category: '홈페이지 · 온라인 홍보',
  tags: ['홍보·경영지원'],
  image: { src: '/images/optimized-v1/nature.webp', srcSet: '/images/optimized-v1/nature.webp 590w', alt: '네이처요양병원 전경' },
  website: 'https://www.naturehospital.co.kr/',
  records: [{ scope: '홈페이지 제작, 온라인 홍보대행' }]
}, {
  id: 'heungdeok-woori',
  name: '흥덕우리요양병원',
  category: '홈페이지, 온라인 홍보',
  tags: ['홍보·경영지원'],
  image: {
    src: '/images/optimized-v1/heungdeok-woori.webp',
    srcSet: '/images/optimized-v1/heungdeok-woori.webp 474w',
    alt: '흥덕우리요양병원 전경'
  },
  records: [{ scope: '홈페이지 제작과 온라인 홍보' }]
}];

const featuredIds = ['seoul-healing', 'rusk-seoul', 'beautiful'];
export const featuredProjects = featuredIds.map(id => hospitalProjects.find(project => project.id === id)!);
export const orderedProjects = [
  ...featuredProjects,
  ...hospitalProjects.filter(project => !featuredIds.includes(project.id))
];
