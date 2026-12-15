
  # LS AX 컨설팅

  This is a code bundle for LS AX 컨설팅. The original project is available at https://www.figma.com/design/MMOBlIBL3HWF5xusrP4kLX/LS%EC%BB%A8%EC%84%A4%ED%8C%85.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run dev` to start the development server.

## 병원컨설팅 AI 상담

로컬에서는 Node 22.18 이상을 권장합니다. 루트의 `.env.example`을 참고해 `.env.local`에 서버 설정을 넣고 `npm run dev -- --port 5174`로 시작합니다. 로컬에서는 `ALLOWED_ORIGINS`를 비워 두거나 현재 주소를 포함하세요. 개발 서버와 정적 빌드 서버에서 제공하는 API가 다릅니다. 실제 키 테스트는 개발 서버에서 진행하세요.

- AI 상담창을 열 때마다 새 상담을 시작합니다. 질문에 답할 때는 메일을 보내지 않습니다. 답변 생성에는 최근 메시지 최대 10개를 사용하고, 메일용 질문과 답변은 창이 열려 있는 동안 메모리에 따로 보관합니다. 환자 개인정보는 입력하지 마세요.
- 닫기 버튼이나 Esc로 상담을 끝내면 마지막 답변까지 기다린 뒤 `POST /api/ai-consult-close`로 질문과 답변을 한 번에 전달합니다. 빈 상담은 발송하지 않습니다. 페이지를 떠날 때는 그때까지 완료된 대화만 전송을 시도합니다. 별도로 제출하는 상담 신청은 기존처럼 동의 후 즉시 처리합니다.
- 메일 함수 `ls-consult-mail`을 먼저 갱신해야 긴 상담 본문과 중복 방지 키가 적용됩니다. 서버는 서명된 대화만 허용하며, 같은 상담을 재시도할 때는 같은 키를 사용합니다. 신청 정보와 대화 본문은 서버 로그에 남기지 않습니다.
- `LS_CONSULT_MAIL_SECRET`은 Vercel과 LS 컨설팅 Supabase 함수 `ls-consult-mail`에서만 공유합니다. 함수는 서버 인증 후 기존 Resend 설정으로 fusionsfc@gmail.com에만 보냅니다. 문의 및 상담 신청은 별도 Resend 설정이 없을 때 이 경로를 이용합니다.
- 인스턴스별로 IP당 분당 6회, UTC 기준 하루 40회, 전체 하루 300회와 추정 토큰 30만 개를 제한합니다. 신청은 IP당 시간당 3건입니다. 서버 재시작과 병렬 실행 시 한도가 공유되지 않습니다. [OpenAI 프로젝트 예산](https://help.openai.com/en/articles/9186755-managing-projects-in-the-api-platform)에서 월 20달러 등의 예산 알림을 설정하세요. 초과 시 자동 차단되지 않습니다. 강제 상한이 필요하면 공유 저장소에서 누적 비용을 집계해 차단해야 합니다.
- `node scripts/test-ai-consult.mjs`는 외부 발송과 실제 API 과금 없이 검증합니다. `npm run build` 후 정적 미리보기는 `node scripts/preview-built-site.mjs`로 시작합니다.
