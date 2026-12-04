// The walk screen: Korong walks one step along the trail for every habit checked that day.
// Below: the day's habits (tap to check), this week's dots, and editing the habit list.
import { SP, MAX_HABITS, SUGGEST } from './config.js';
import { get, live, put, remove } from './store.js';
import { today, addDays, dateLabel, weekDates, WD, parse, streak, checkKey, byOrder, progress, walkSay, newId } from './core.js';
import { $, el, toast, twoTap } from './ui.js';
import { reward } from './bones.js';

export const walk = { date: today(), editing: false };
const habits = () => live('habits').sort(byOrder);
const isDone = (d, id) => !!get('checks', checkKey(d, id));
const dayProgress = d => progress(habits(), h => isDone(d, h.key));

/* ---------- checking ---------- */
function toggle(h) {
  const d = walk.date, k = checkKey(d, h.key);
  if (isDone(d, h.key)) remove('checks', k, { date: d });
  else {
    put('checks', k, { date: d, h: h.key });
    if (d === today()) payBones(h);
  }
  render(true);
}
// bones for the meadow: 10 a habit, 30 more when the whole walk is done (today only, once each)
function payBones(h) {
  const t = today(), p = dayProgress(t);
  let n = reward(`walk:${t}:${h.key}`, 10, '산책 습관') ? 10 : 0;
  if (p.total && p.done === p.total && reward(`walk-all:${t}`, 30, '오늘 산책 완주')) n += 30;
  if (n) toast(`평원에 뼈다귀 ${n}개를 보냈어요`, 2);
}

/* ---------- drawing ---------- */
let lastRatio = -1;
export function render(moved) {
  const d = walk.date, t = today(), p = dayProgress(d), hs = habits();
  // trail
  const img = $('walker');
  img.src = p.total && p.done === p.total ? SP['main-hearts'] : p.done ? SP.main : SP.lying;
  img.style.left = `calc(${(p.ratio * 100).toFixed(1)}% * .7 + 2%)`;
  if (moved && lastRatio >= 0 && p.ratio !== lastRatio) {
    img.classList.toggle('back', p.ratio < lastRatio);
    img.classList.remove('step'); void img.offsetWidth; img.classList.add('step');
  }
  lastRatio = p.ratio;
  $('trail').classList.toggle('done', !!p.total && p.done === p.total);
  $('walkSay').textContent = walkSay(p, d === t);
  // day bar
  $('dayTitle').replaceChildren(dateLabel(d), el('small', {}, d === t ? '오늘' : d === addDays(t, -1) ? '어제' : `${p.done}/${p.total}`));
  $('nextDay').disabled = d >= t;
  $('prevDay').disabled = d <= addDays(t, -6); // a week back is enough to catch up
  // habits
  if (walk.editing) renderEditor(hs);
  else if (!hs.length) $('habitList').replaceChildren(el('p', { className: 'empty' }, '아직 습관이 없어요. 아래 ‘습관 고르기’를 눌러 주세요.'));
  else $('habitList').replaceChildren(...hs.map(h => {
    const done = isDone(d, h.key), s = streak(x => isDone(x, h.key), t);
    return el('button', { type: 'button', className: 'habit', 'aria-pressed': String(done), onclick: () => toggle(h) },
      el('span', { className: 'tick', 'aria-hidden': 'true' }, done ? '✓' : ''),
      el('span', { className: 'hname' }, h.name),
      s.n ? el('small', {}, `${s.n}일째`) : null);
  }));
  $('editBtn').textContent = walk.editing ? '다 했어요' : hs.length ? '습관 편집' : '습관 고르기';
  renderWeek();
}

function renderWeek() {
  const t = today();
  $('week').replaceChildren(...weekDates(t).map(d => {
    const p = dayProgress(d), pct = Math.round(p.ratio * 100);
    return el('button', {
      type: 'button', className: 'wday' + (d === walk.date ? ' sel' : '') + (d === t ? ' today' : ''), disabled: d > t || d < addDays(t, -6),
      'aria-label': `${dateLabel(d)} ${p.done}/${p.total}`, onclick: () => { walk.date = d; walk.editing = false; render(); },
    }, el('span', {}, WD[parse(d).getDay()]),
      el('i', { style: { background: `conic-gradient(var(--grass) ${pct}%, var(--line) 0)` } }, p.total && p.done === p.total ? '♥' : ''));
  }));
  const { n, doneToday } = streak(d => dayProgress(d).done > 0, t);
  $('weekNote').textContent = doneToday ? `${n}일 연속 산책 중` : n ? `어제까지 ${n}일 연속 · 오늘 하나만 하면 이어져요` : '하나라도 하면 그날은 산책한 날이에요';
}
export const chipText = () => {
  const { n, doneToday } = streak(d => dayProgress(d).done > 0, today());
  return doneToday ? `${n}일째 산책` : n ? `오늘 하면 ${n + 1}일째` : '오늘부터 산책';
};

/* ---------- editing the habit list ---------- */
function renderEditor(hs) {
  const rows = hs.map((h, i) => {
    const inp = el('input', { value: h.name, maxLength: 24, 'aria-label': '습관 이름' });
    inp.addEventListener('change', () => { const v = inp.value.trim(); if (v && v !== h.name) put('habits', h.key, { name: v, order: h.order }); else inp.value = h.name; });
    return el('div', { className: 'erow' }, inp,
      el('button', { type: 'button', className: 'linkbtn', disabled: i === 0, 'aria-label': '위로', onclick: () => swap(hs, i, i - 1) }, '↑'),
      twoTap(el('button', { type: 'button', className: 'linkbtn danger' }), '빼기', '한 번 더', () => { remove('habits', h.key); render(); toast('뺐어요. 지난 기록은 남아 있어요'); }));
  });
  const name = el('input', { placeholder: '새 습관 (예: 물 여섯 잔)', maxLength: 24, 'aria-label': '새 습관' });
  const add = v => {
    v = (v || '').trim();
    if (!v) return;
    if (hs.length >= MAX_HABITS) return toast(`습관은 ${MAX_HABITS}개까지예요`);
    if (hs.some(h => h.name === v)) return toast('이미 있어요');
    put('habits', newId(), { name: v, order: hs.length ? hs[hs.length - 1].order + 1 : 0 });
    render();
    $('habitList').querySelector('.addrow input').focus();
  };
  name.addEventListener('keydown', e => { if (e.key === 'Enter') add(name.value); });
  const unused = SUGGEST.filter(s => !hs.some(h => h.name === s));
  $('habitList').replaceChildren(...rows,
    el('div', { className: 'erow addrow' }, name, el('button', { type: 'button', className: 'btn small', onclick: () => add(name.value) }, '추가')),
    unused.length ? el('div', { className: 'suggest' }, ...unused.map(s => el('button', { type: 'button', className: 'chip2', onclick: () => add(s) }, '+ ' + s))) : null);
}
function swap(hs, i, j) {
  const a = hs[i], b = hs[j];
  put('habits', a.key, { name: a.name, order: b.order });
  put('habits', b.key, { name: b.name, order: a.order === b.order ? b.order + 1 : a.order });
  render();
}

$('editBtn').addEventListener('click', () => { walk.editing = !walk.editing; render(); });
$('prevDay').addEventListener('click', () => { walk.date = addDays(walk.date, -1); render(); });
$('nextDay').addEventListener('click', () => { if (walk.date < today()) { walk.date = addDays(walk.date, 1); render(); } });
