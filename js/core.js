// Pure logic. No DOM, no storage, no network: everything here is checked by tests/core.test.mjs.

/* ---------- dates: 'YYYY-MM-DD' strings in local time ---------- */
export const WD = '일월화수목금토';
export const pad = n => String(n).padStart(2, '0');
export const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const today = () => ymd(new Date());
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
export const weekStart = s => { const d = parse(s); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return ymd(d); }; // Monday
export const monthDay = s => { const d = parse(s); return `${d.getMonth() + 1}월 ${d.getDate()}일`; };
export const dateLabel = s => `${monthDay(s)} ${WD[parse(s).getDay()]}요일`;
export const shortDate = s => `${monthDay(s)} (${WD[parse(s).getDay()]})`;
export const longDate = s => { const d = parse(s); return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`; };

// consecutive days where has(day) is true, ending today (or yesterday if today is not done yet)
export function streak(has, t) {
  const doneToday = has(t);
  let d = doneToday ? t : addDays(t, -1), n = 0;
  while (has(d)) { n++; d = addDays(d, -1); }
  return { n, doneToday };
}
export const weekDates = t => { const s = weekStart(t); return [0, 1, 2, 3, 4, 5, 6].map(i => addDays(s, i)); };

/* ---------- walk ---------- */
export const checkKey = (date, habitId) => `${date}|${habitId}`;
export const byOrder = (a, b) => (a.order - b.order) || a.key.localeCompare(b.key);
// how far Korong got today: done of total habits, ratio 0..1
export function progress(habits, isDone) {
  const done = habits.filter(isDone).length, total = habits.length;
  return { done, total, ratio: total ? done / total : 0 };
}
// what Korong says on the trail
export function walkSay({ done, total }, isToday) {
  if (!total) return '같이 할 습관을 정해 줘. 하나 할 때마다 한 걸음씩 걸을게';
  if (done === total) return isToday ? '오늘 산책 완주! 최고야' : '이날은 끝까지 걸었어';
  if (!done) return isToday ? '산책 가자! 하나만 해도 한 걸음이야' : '이날은 쉬었네';
  return `${done}/${total} 왔어. ${total - done === 1 ? '하나만 더!' : '천천히 가자'}`;
}
/* ---------- sync: a collection is split into Drive files by fileOf(key, value) ---------- */
export function itemsOfFile(map, f, fileOf) { const o = {}; for (const k in map) if (fileOf(k, map[k]) === f) o[k] = map[k]; return o; }
// Last writer wins per item (a deletion is an item too: {deleted, updated}).
// Mutates map. changed: local data took something from remote. push: remote lacks something newer we have.
export function mergeFile(map, f, remote, fileOf) {
  let changed = false, push = false;
  for (const k in remote) {
    const r = remote[k], l = map[k];
    if (!r || typeof r.updated !== 'number') continue;
    if (!l || r.updated > l.updated) { map[k] = r; changed = true; }
    else if (l.updated > r.updated) push = true;
  }
  for (const k in map) if (fileOf(k, map[k]) === f && !(k in remote)) push = true;
  return { changed, push };
}

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
