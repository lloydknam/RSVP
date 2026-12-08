# 맛있는 보고서를 만드는 여섯 가지 마법소스 — 특강 참석 신청

- 일시: 2026년 12월 10일(목) 14:00
- 장소: 5동 5층 대회의실 (기획예산처 예산실)

신청 페이지: https://lloydknam.github.io/RSVP/

로그인 없이 이름·소속을 적고 참석 신청을 누르면 아래 신청자 목록에 바로 표시됩니다.

## 구조

- `index.html` — 신청 페이지 (GitHub Pages)
- `data/rsvp.json` — 신청 명단 (신청 1건 = 커밋 1개)
- `apps-script/Code.gs` — 중계 서버. GitHub 토큰을 숨겨 두고 명단을 읽고 쓴다 (토큰은 Apps Script 스크립트 속성 `GITHUB_TOKEN`에만 보관)
