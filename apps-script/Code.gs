/**
 * 특강 RSVP 백엔드 (Google Apps Script 웹 앱)
 * - 명단 시트: 특강 RSVP 명단 (신청시각, 이름, 소속)
 * - GET ?action=list            → 신청자 목록
 * - GET ?action=add&name=&org=  → 신청 추가 후 목록 반환
 * 배포: 배포 → 새 배포 → 웹 앱 / 실행: 나 / 액세스 권한: 모든 사용자
 */
const SHEET_ID = '1YbDwY0zsnh4K2HEi38B4NqnRP1RGGFrSfS6cnHHCvcM';
const MAX_ROWS = 500;

function doGet(e) {
  const p = (e && e.parameter) || {};
  try {
    if (p.action === 'add') return json(add_(p.name, p.org));
    return json({ ok: true, list: list_() });
  } catch (err) {
    return json({ ok: false, error: String(err && err.message || err) });
  }
}

function sheet_() {
  return SpreadsheetApp.openById(SHEET_ID).getSheets()[0];
}

function clean_(v, max) {
  let s = String(v || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s; // 수식 주입 방지
  return s;
}

function list_() {
  const sh = sheet_();
  const n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, 3).getDisplayValues()
    .filter(r => r[1])
    .map(r => ({ name: r[1].replace(/^'/, ''), org: r[2].replace(/^'/, '') }));
}

function add_(name, org) {
  name = clean_(name, 30);
  org = clean_(org, 60);
  if (!name) return { ok: false, error: 'name_required', list: list_() };

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const cur = list_();
    const dup = cur.some(r => r.name === name.replace(/^'/, '') && r.org === org.replace(/^'/, ''));
    if (dup) return { ok: true, duplicate: true, list: cur };
    if (cur.length >= MAX_ROWS) return { ok: false, error: 'full', list: cur };
    const ts = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss');
    sheet_().appendRow([ts, name, org]);
    SpreadsheetApp.flush();
    return { ok: true, list: list_() };
  } finally {
    lock.releaseLock();
  }
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
