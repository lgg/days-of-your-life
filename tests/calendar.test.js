const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');
const source = html.match(/<script id="calendar-core">([\s\S]*?)<\/script>/)[1];
const context = vm.createContext({});
vm.runInContext(source, context);
const { ordinal, iso, parseBirth, referenceEnd, calendarStats, localToday, parseReferenceAge } = context;
const today = ordinal(2026, 12, 1);

test('valid dates and leap days', () => {
  assert.equal(parseBirth('29', '2', '2000', today), ordinal(2000, 2, 29));
  assert.equal(parseBirth(1, 12, 2026, today), today);
  assert.equal(parseBirth(1, 1, 1900, today), ordinal(1900, 1, 1));
});
test('reject invalid, future, fractional and missing dates', () => {
  for (const [d,m,y] of [[29,2,1900],[29,2,2025],[31,4,2020],[0,1,2020],[1,13,2020],[1,1,1899],[2,12,2026],[1.5,1,2020],['1e0',1,2020],['',1,2020],[1,1,10000]]) {
    assert.equal(parseBirth(d,m,y,today), null);
  }
});
test('calendar-day differences do not depend on DST', () => {
  assert.equal(ordinal(2024, 3, 11) - ordinal(2024, 3, 9), 2);
  assert.equal(ordinal(2024, 11, 4) - ordinal(2024, 11, 2), 2);
  assert.equal(iso(ordinal(2024, 2, 29)), '2024-02-29');
  const date = new Date(2026, 11, 1, 23, 45);
  assert.equal(localToday(date), today);
});
test('80-year reference handles century leap-year exceptions', () => {
  assert.equal(referenceEnd(ordinal(2020,2,29)), ordinal(2100,2,28));
  assert.equal(referenceEnd(ordinal(2000,2,29)), ordinal(2080,2,29));
});
test('today is excluded from lived and ahead, and reference is exclusive', () => {
  const birth = ordinal(2000, 1, 1);
  const end = referenceEnd(birth);
  const first = calendarStats(birth,birth);
  assert.equal(first.lived, 0);
  assert.equal(first.ahead, end - birth - 1);
  assert.equal(first.progress, 0);
  const middle = calendarStats(birth,today);
  assert.equal(middle.lived + 1 + middle.ahead, end - birth);
  assert.equal(middle.end, end);
  const older = calendarStats(birth,end+100);
  assert.equal(older.ahead, 0);
  assert.equal(older.end, end+101);
  assert.ok(older.progress > 100);
});
test('all inline scripts parse', () => {
  for (const match of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    assert.doesNotThrow(() => new vm.Script(match[1]));
  }
});

test('target age accepts whole years from 1 to 150 only', () => {
  for (const value of [1,80,100,150,'90','080']) assert.equal(parseReferenceAge(value),Number(value));
  for (const value of [0,151,-1,1.5,'1e2','','abc',null,undefined,Infinity]) assert.equal(parseReferenceAge(value),null);
});
test('custom reference honors leap days and exact birthday boundary', () => {
  const birth=ordinal(2000,2,29);
  assert.equal(referenceEnd(birth,1),ordinal(2001,2,28));
  assert.equal(referenceEnd(birth,4),ordinal(2004,2,29));
  assert.equal(referenceEnd(birth,100),ordinal(2100,2,28));
  assert.equal(referenceEnd(birth,150),ordinal(2150,2,28));
  for(const age of [1,30,80,100,150]) {
    const end=referenceEnd(birth,age);
    const stats=calendarStats(birth,end-1,age);
    assert.equal(stats.end,end);
    assert.equal(stats.ahead,0);
    const passed=calendarStats(birth,end,age);
    assert.equal(passed.progress,100);
    assert.equal(passed.end,end+1);
    assert.equal(passed.ahead,0);
  }
  assert.throws(()=>referenceEnd(birth,0),/Target age/);
  assert.throws(()=>referenceEnd(birth,151),/Target age/);
});
