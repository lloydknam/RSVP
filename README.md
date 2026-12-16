# AI 워크샵 — 참석 신청

- 일시: 2026년 12월 23일(수) 14:00
- 장소: 기획예산처 대회의실(443호)
- 정원: 선착순 20명
- 준비물: (1) Claude Pro(연 220달러) 이상 구독, (2) 개인 노트북 (온북 불가)
- 주최: 기획예산처 AI TF · 문의: 인적자원예산과 이한결 사무관

신청 페이지: https://lloydknam.github.io/RSVP/

로그인 없이 이름·소속을 적고 참석 신청을 누르면 아래 신청자 목록에 바로 표시됩니다.

## 구조

- `index.html` — 신청 페이지 (GitHub Pages)
- `data/rsvp.json` — 신청 명단 (신청 1건 = 커밋 1개)
- `apps-script/Code.gs` — 중계 서버. GitHub 토큰을 숨겨 두고 명단을 읽고 쓴다 (토큰은 Apps Script 스크립트 속성 `GITHUB_TOKEN`에만 보관)
