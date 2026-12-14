
  # LS AX 컨설팅

  This is a code bundle for LS AX 컨설팅. The original project is available at https://www.figma.com/design/MMOBlIBL3HWF5xusrP4kLX/LS%EC%BB%A8%EC%84%A4%ED%8C%85.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run dev` to start the development server.

## 병원 운영자용 AI 상담

로컬에서는 Node 22.18 이상을 권장합니다. 루트의 `.env.example`을 참고해 `.env.local`에 서버 설정을 넣고 `npm run dev -- --port 5174`로 시작합니다. 로컬에서는 `ALLOWED_ORIGINS`를 비워 두거나 현재 주소를 포함하세요. 개발 서버와 정적 빌드 서버에서 제공하는 API가 다릅니다. 실제 키 테스트는 개발 서버에서 진행하세요.

- `POST /api/ai-consult`는 최근 대화 최대 10개와 현재 페이지 종류를 OpenAI로 보냅니다. 환자 개인정보는 입력하지 마세요. 이 탭의 대화 최대 20개가 세션 저장소에 남습니다.
- `POST /api/lead`는 신청 동의 후 담당자 정보와 대화 발췌를 Resend로 전달합니다. 발송 여부와 관계없이 서버 로그에도 신청자 이름, 전화번호, 기관명, 주제, 문의, 대화 발췌가 남습니다. 운영 전에 로그 접근자와 보존·삭제 정책을 정하세요. 미발송 시 로그만 남으므로 접수 완료로 표시하지 않습니다. [Resend 테스트 주소의 제약](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain)에 따라 기본 발신 주소로는 계정 소유자에게만 보낼 수 있습니다.
- 인스턴스별로 IP당 분당 6회, UTC 기준 하루 40회, 전체 하루 300회와 추정 토큰 30만 개를 제한합니다. 신청은 IP당 시간당 3건입니다. 서버 재시작과 병렬 실행 시 한도가 공유되지 않습니다. [OpenAI 프로젝트 예산](https://help.openai.com/en/articles/9186755-managing-projects-in-the-api-platform)에서 월 20달러 등의 예산 알림을 설정하세요. 초과 시 자동 차단되지 않습니다. 강제 상한이 필요하면 공유 저장소에서 누적 비용을 집계해 차단해야 합니다.
- `node scripts/test-ai-consult.mjs`는 외부 발송과 실제 API 과금 없이 검증합니다. `npm run build` 후 정적 미리보기는 `node scripts/preview-built-site.mjs`로 시작합니다.
