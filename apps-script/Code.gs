/**
 * 행사 RSVP 중계 서버 (Google Apps Script 웹 앱)
 * 명단은 GitHub 저장소 lloydknam/RSVP 의 data/rsvp.json 에 저장된다.
 * GitHub 토큰은 스크립트 속성 GITHUB_TOKEN 에만 보관 (페이지에는 노출되지 않음).
 *
 * - GET ?action=list            → 신청자 목록
 * - GET ?action=add&name=&org=  → 신청 추가 후 목록 반환
 */
const REPO = 'lloydknam/RSVP';
const FILE = 'data/rsvp.json';
const BRANCH = 'main';
const MAX_ROWS = 20; // 선착순 20명

function doGet(e) {
  const p = (e && e.parameter) || {};
  try {
    if (p.action === 'add') return json(add_(p.name, p.org));
    return json({ ok: true, list: cachedList_() });
  } catch (err) {
    return json({ ok: false, error: String((err && err.message) || err) });
  }
}

function gh_(method, payload) {
  const token = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN');
  if (!token) throw new Error('token_missing');
  const url = 'https://api.github.com/repos/' + REPO + '/contents/' + FILE +
    (method === 'get' ? '?ref=' + BRANCH : '');
  const opt = {
    method: method,
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28'
    },
    muteHttpExceptions: true
  };
  if (payload) { opt.contentType = 'application/json'; opt.payload = JSON.stringify(payload); }
  return UrlFetchApp.fetch(url, opt);
}

function read_() {
  const r = gh_('get');
  if (r.getResponseCode() === 404) return { list: [], sha: null };
  if (r.getResponseCode() !== 200) throw new Error('github_read_' + r.getResponseCode());
  const j = JSON.parse(r.getContentText());
  const text = Utilities.newBlob(Utilities.base64Decode(j.content.replace(/\s/g, ''))).getDataAsString('UTF-8');
  const list = JSON.parse(text || '[]');
  return { list: Array.isArray(list) ? list : [], sha: j.sha };
}

function write_(list, sha, message) {
  const body = {
    message: message,
    branch: BRANCH,
    content: Utilities.base64Encode(JSON.stringify(list, null, 2) + '\n', Utilities.Charset.UTF_8)
  };
  if (sha) body.sha = sha;
  const r = gh_('put', body);
  if (r.getResponseCode() >= 300) throw new Error('github_write_' + r.getResponseCode());
}

function publicList_(list) {
  return list.map(r => ({ name: r.name, org: r.org || '' }));
}

function cachedList_() {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('list');
  if (hit) return JSON.parse(hit);
  const list = publicList_(read_().list);
  cache.put('list', JSON.stringify(list), 20);
  return list;
}

function clean_(v, max) {
  return String(v || '').replace(/[\u0000-\u001f\u007f<>]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

function add_(name, org) {
  name = clean_(name, 30);
  org = clean_(org, 60);
  if (!name) return { ok: false, error: 'name_required' };

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const cur = read_();
    if (cur.list.some(r => r.name === name && (r.org || '') === org)) {
      return { ok: true, duplicate: true, list: publicList_(cur.list) };
    }
    if (cur.list.length >= MAX_ROWS) return { ok: false, error: 'full', list: publicList_(cur.list) };
    const at = Utilities.formatDate(new Date(), 'Asia/Seoul', "yyyy-MM-dd'T'HH:mm:ssXXX");
    cur.list.push({ name: name, org: org, at: at });
    write_(cur.list, cur.sha, 'RSVP: ' + name + (org ? ' (' + org + ')' : ''));
    const out = publicList_(cur.list);
    CacheService.getScriptCache().put('list', JSON.stringify(out), 20);
    return { ok: true, list: out };
  } finally {
    lock.releaseLock();
  }
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
