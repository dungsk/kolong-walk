// npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../js/core.js';

test('dates and week', () => {
  assert.equal(C.addDays('2026-12-31', 1), '2027-01-01');
  assert.deepEqual(C.weekDates('2026-12-04'), ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']);
});

test('streak counts back from today, or from yesterday if today is not done', () => {
  const days = new Set(['2026-12-02', '2026-12-03']);
  assert.deepEqual(C.streak(d => days.has(d), '2026-12-04'), { n: 2, doneToday: false });
  days.add('2026-12-04');
  assert.deepEqual(C.streak(d => days.has(d), '2026-12-04'), { n: 3, doneToday: true });
  assert.deepEqual(C.streak(() => false, '2026-12-04'), { n: 0, doneToday: false });
});

test('progress and what Korong says', () => {
  const hs = [{ key: 'a' }, { key: 'b' }, { key: 'c' }];
  const p = C.progress(hs, h => h.key !== 'c');
  assert.deepEqual(p, { done: 2, total: 3, ratio: 2 / 3 });
  assert.match(C.walkSay(p, true), /하나만 더/);
  assert.match(C.walkSay({ done: 3, total: 3 }, true), /완주/);
  assert.match(C.walkSay({ done: 0, total: 0 }, true), /습관/);
  assert.deepEqual(C.progress([], () => true), { done: 0, total: 0, ratio: 0 });
});

test('habits sort by order, then by id', () => {
  const l = [{ key: 'b', order: 1 }, { key: 'a', order: 1 }, { key: 'c', order: 0 }];
  assert.deepEqual(l.sort(C.byOrder).map(h => h.key), ['c', 'a', 'b']);
});

test('checks file by month: an uncheck travels to the same file', () => {
  const fileOf = (k, v) => 'checks-' + (v.date || k).slice(0, 7);
  const map = { [C.checkKey('2026-12-01', 'h1')]: { date: '2026-12-01', h: 'h1', updated: 2 } };
  const remote = { [C.checkKey('2026-12-01', 'h1')]: { date: '2026-12-01', deleted: true, updated: 5 } };
  assert.deepEqual(C.mergeFile(map, 'checks-2026-12', remote, fileOf), { changed: true, push: false });
  assert.equal(map['2026-12-01|h1'].deleted, true);
});
