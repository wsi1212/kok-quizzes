/* 올리기 전에 node check.js 로 확인합니다. 틀린 곳이 있으면 이유를 적고 1로 끝납니다. */
'use strict';
const d = JSON.parse(require('fs').readFileSync(__dirname + '/quizzes.json', 'utf8')), bad = [], warn = [];
const MAX = { org: 40, name: 60, q: 240, a: 80, key: 120, why: 200, memoQ: 60, todo: 40, prize: 40, ann: 40, annHow: 10, pick: 30, self: 80, warn: 120, keep: 60, diff: 120, note: 120 };
const KNOWN = ['id', 'c', 'art', 'kind', 'page', 'form', 'qpage', 'annPage', 'hosts', 'end', 'annDate', 'about', 'win', 'alias', 'pairs', 'need', 'submit', 'flat', 'more', 'human', 'memos', 'res', ...Object.keys(MAX)];
const ART = ['latte', 'cake', 'gift', 'card2', 'mug', 'ice', 'pizza', 'chicken', 'book', 'rice', 'umb', 'lamp', 'sea', 'art'], DAY = /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, HOST = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/;
const https = v => { try { const u = new URL(v); return u.protocol === 'https:' && !u.username && !u.port; } catch (_) { return false; } };
if (d.v !== 1) bad.push('v는 1이어야 해요');
if (!/^20\d\d-\d\d-\d\dT\d\d:\d\d:\d\d\+09:00$/.test(d.at)) bad.push('at은 2027-01-01T20:30:00+09:00 모양이어야 해요');
if (!Array.isArray(d.quizzes) || !d.quizzes.length) bad.push('quizzes가 비었어요');
const ids = new Set();
for (const q of d.quizzes || []) {
  const no = t => bad.push(`${q.id}: ${t}`);
  if (!/^[a-z0-9_-]{2,30}$/.test(q.id)) no('id는 영어 소문자와 숫자로'); if (ids.has(q.id)) no('id가 겹쳐요'); ids.add(q.id);
  for (const k in q) if (!KNOWN.includes(k)) no(`모르는 항목 ${k}`);
  for (const k of ['org', 'name', 'page', 'form', 'end', 'prize', 'q', 'why']) if (!q[k]) no(`${k}가 없어요`);
  for (const k in MAX) if (q[k] !== undefined && (typeof q[k] !== 'string' || q[k].length > MAX[k])) no(`${k}는 ${MAX[k]}자까지예요`);
  for (const k of ['page', 'form', 'qpage', 'annPage']) if (q[k] && !https(q[k])) no(`${k}는 https 주소여야 해요`);
  if (q.res && (!https(q.res.url) || (q.res.by && !DAY.test(q.res.by)) || String(q.res.how || '').length > 120)) no('res를 확인해주세요');
  for (const k of ['end', 'annDate']) if (q[k] && !DAY.test(q[k])) no(`${k}는 2027-01-09 모양이어야 해요`);
  if (q.kind !== 'sns' && !(Array.isArray(q.hosts) && q.hosts.length && q.hosts.every(h => HOST.test(h)))) no('hosts에 칸을 채울 주소를 적어주세요');
  if (q.kind && !['memo', 'ask', 'login', 'game', 'sns'].includes(q.kind)) no('모르는 kind');
  if (!q.a && !q.pairs && !['ask', 'game'].includes(q.kind)) no('정답이 없으면 kind를 ask로 해주세요');
  if (q.kind === 'ask' && q.a) no('ask에는 정답을 적지 않아요'); if (q.kind === 'memo' && !(q.memos || []).length) no('memos가 없어요');
  for (const m of q.memos || []) if (m.length > 20) no(`한 줄은 20자까지예요: ${m}`);
  for (const p of q.pairs || []) if (!Array.isArray(p) || p.length !== 2 || !p[0] || !p[1]) no('pairs는 [문제에 있는 말, 정답]');
  if (!Number.isInteger(q.win) || q.win < 0) no('win은 숫자로, 모르면 0'); if (!/^[yspom]$/.test(q.c)) no('c는 y s p o m 가운데 하나'); if (!ART.includes(q.art)) no(`art는 ${ART.join(', ')} 가운데 하나`);
  const t = JSON.stringify(q); if (/01[016789][-. ]?\d{3,4}[-. ]?\d{4}/.test(t)) no('전화번호가 들어 있어요'); if (/[\w.]+@[\w-]+\.\w+/.test(t)) no('이메일이 들어 있어요'); if (/확실하지|모음 글에 적힌 답/.test(q.why + q.a)) no('확인 안 된 정답은 올리지 않아요');
  if (q.end < new Date(Date.now() + 324e5).toISOString().slice(0, 10) && !q.res) warn.push(`${q.id}: 마감됐어요. 당첨 확인까지 남겨 두려면 그대로 두세요`);
}
warn.forEach(x => console.log('참고', x)); bad.forEach(x => console.log('틀림', x));
console.log(bad.length ? `고칠 곳 ${bad.length}개` : `이상 없음, 퀴즈 ${d.quizzes.length}곳`); process.exit(bad.length ? 1 : 0);
