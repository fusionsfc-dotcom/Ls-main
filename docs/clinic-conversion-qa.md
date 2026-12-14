# LS AX 컨설팅 사이트 개선 및 검증 기록

2026년 12월 15일 기준으로 로컬에 있는 `origin/main`의 `8f5662a`에서 작업했다. 원래 작업 폴더의 변경 사항은 건드리지 않았다. 외부 전송과 배포는 하지 않았다.

## 운영 전 설정

|위치|설정|용도|
|---|---|---|
|Vercel 서버|CONTACT_RECEIVER_EMAIL|일반 문의와 무료 진단을 받을 주소|
|Vercel 서버|CONTACT_FROM_EMAIL, RESEND_API_KEY|Resend 발신 주소와 API 키|
|Supabase 함수|NEWSLETTER_RECEIVER_EMAIL, RESEND_API_KEY|구독 알림을 받을 주소와 발송 키|
|Vite 빌드|VITE_PLAUSIBLE_DOMAIN|선택 사항. Plausible 사이트 도메인이 비어 있으면 전환 이벤트를 보내지 않는다.|

문의는 `/api/contact`에서 검증한 뒤 메일로 전달한다. 일반 문의와 무료 진단은 메일 본문의 topic으로 구분한다. 별도 문의 DB를 두지 않았다. 발송 서비스가 요청을 수락하고 ID를 돌려줘야 접수 완료로 표시한다. 수신 환경변수가 비어 있으면 전화와 문자로 안내한다. 발송 수락과 받은편지함 도착은 별도로 확인해야 한다. 요청 제한은 서버 인스턴스별로 IP당 1분에 8회다. 여러 인스턴스가 공유하는 제한은 아니다.

구독은 기존 Supabase 함수에서 이메일, 동의 여부, 신청 시각을 저장한다. 관리자 알림의 성공 여부와 구독 저장 결과는 구분한다. Vercel 빌드에는 Supabase 함수가 포함되지 않는다. 실제 구독 처리에 변경 사항을 반영하려면 별도 함수 반영이 필요하다. 수신 주소와 키는 클라이언트에 넣지 않는다.

## 로컬 검증

`npm run build` 후 `node scripts/preview-built-site.mjs`로 5187 포트에서 정적 페이지, 리다이렉트, API를 확인할 수 있다. Vite 개발 서버만으로는 Vercel 함수와 301 규칙을 검증할 수 없다.

- `node scripts/verify-marketing-build.mjs`, `node scripts/verify-publication-build.mjs`, `node scripts/verify-related-reports.mjs`가 통과했다. 주요 페이지 13개, 리포트 56개, 사이트맵, RSS와 구조화 데이터를 검사했다. 정적 HTML의 내부 링크와 앵커 611건도 대조했다.
- `node scripts/test-contact.mjs`와 `node scripts/test-conversions.mjs`가 통과했다. 외부 발송과 분석 요청은 모의 처리했다.
- Playwright 경로를 `PLAYWRIGHT_MODULE_PATH`로 지정하고 `PREVIEW_URL=http://127.0.0.1:5187`에서 `node scripts/verify-consulting-flows.mjs`와 `node scripts/verify-clinic.mjs`를 실행했다. 320·390·600·768·1024·1440px에서 메뉴, 버튼 크기, 가로 넘침, 주제 선택과 이동을 확인했다. 390×844와 1440×950에서 주요 페이지의 탭 제목, OG, canonical, 무료 진단과 문의의 필수값·연락처·동의·실패·재시도·완료, 뉴스레터 동의를 확인했다.
- 기존 제주 경로는 쿼리를 유지하며 301로 이동했다. 홈과 제주 첫 화면에서 제주 대상과 무료 진단이 보였다. 고정 바는 홈의 제주 안내와 제주 페이지의 분석 제목을 가려 제외했다. 모바일 전화·문자는 헤더에 배치했다. 실제 원장 대상의 시간 측정이나 사용성 조사는 하지 않았다.
- 신청 양식에는 환자 건강정보를 묻는 항목이 없다. 자유 입력에는 민감정보를 적지 않도록 안내한다. 새 문구에서 순위·치료 효과 보장 표현을 검색했다. 실제 카카오톡 캐시, 검색 색인, 메일 수신, 운영 DB 저장, 분석 도구 수집은 확인하지 않았다.
- AX의 질문 네 개에는 확정된 답변이 없어 문의 링크만 제공한다. FAQPage는 답변을 공개한 페이지에만 넣었다. 문의 페이지는 별도 지정 제목이 없어 기존 제목을 유지했다.

### Lighthouse 모바일

로컬 Vite 미리보기에서 동일한 헤드리스 Chromium과 Lighthouse를 사용했다. 외부 Google Fonts 요청은 전후 모두 차단했다. 성능은 실행마다 달라질 수 있다.

|페이지|변경 전 성능|변경 후 1차|최종 검증|접근성 전후|SEO 전후|
|---|---:|---:|---:|---|---|
|홈|91|95|95|100 → 100|100 → 100|
|제주|88|91|89|100 → 100|100 → 100|

## 대표 확인 사항

1. 제주 1,049곳 DB의 기준일과 출처, 지역·진료과 분포 공개 범위
2. 무료 진단표 결과물의 범위, 회신 방식과 소요 시간
3. 첫 달 이후 콘텐츠 소유권과 삭제 기준, 자료 준비 주체, 부가세·약정·별도 비용
4. 상호, 대표자, 사업자등록번호, 주소와 도메인 이메일
5. 문의·진단 및 뉴스레터 수신 주소, 발신 계정, 알림 방식과 개인정보 보유 기간
6. AX 제품별 도입 상태, 병원명 공개 범위, 저장 위치·EMR 연동·비용·교육에 관한 답변
7. 병원 프로젝트 성과 수치의 공개 가능 여부

미확정 공개 정보는 `src/app/data/confirmation.ts`의 `TODO_CONFIRM`에 분리했다. 서버 수신 주소는 환경변수로만 관리한다.

## 변경 파일
- `api/contact.js`
- `docs/clinic-conversion-qa.md`
- `index.html`
- `public/llms.txt`
- `scripts/preview-built-site.mjs`
- `scripts/test-contact.mjs`
- `scripts/test-conversions.mjs`
- `scripts/verify-clinic.mjs`
- `scripts/verify-consulting-flows.mjs`
- `scripts/verify-editorial-design.mjs`
- `scripts/verify-full-network.mjs`
- `scripts/verify-marketing-build.mjs`
- `scripts/verify-medical-preview.mjs`
- `scripts/verify-mobile-usability.mjs`
- `src/app/App.tsx`
- `src/app/components/DetailSheet.tsx`
- `src/app/components/DirectContact.tsx`
- `src/app/components/Footer.tsx`
- `src/app/components/Header.tsx`
- `src/app/components/Inquiry.tsx`
- `src/app/components/SEO.tsx`
- `src/app/components/medical/ConsultingCover.tsx`
- `src/app/components/medical/MedicalUI.tsx`
- `src/app/components/medical/Newsletter.tsx`
- `src/app/components/medical/PvmNetwork.tsx`
- `src/app/components/medical/PvmPractice.tsx`
- `src/app/components/reports/RelatedReports.tsx`
- `src/app/conversions.ts`
- `src/app/data/confirmation.ts`
- `src/app/data/medicalPositioning.ts`
- `src/app/data/siteNavigation.ts`
- `src/app/pages/About.tsx`
- `src/app/pages/AxMedical.tsx`
- `src/app/pages/Contact.tsx`
- `src/app/pages/Healthcare.tsx`
- `src/app/pages/Home.tsx`
- `src/app/pages/HospitalServices.tsx`
- `src/app/pages/Insights.tsx`
- `src/app/pages/JejuHealthcare.tsx`
- `src/inquiry.js`
- `src/main.tsx`
- `src/prerender.tsx`
- `src/styles/clinic.css`
- `src/styles/consulting-cover.css`
- `src/styles/direct-contact.css`
- `src/styles/index.css`
- `supabase/functions/server/index.tsx`
- `vercel.json`
