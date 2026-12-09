const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
const source=id=>html.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)<\\/script>'))[1];
const context=vm.createContext({});
vm.runInContext(source('i18n-core')+source('calendar-core')+source('event-core')+source('profile-core'),context);
const {ordinal,calendarEvent,calendarUrl,renderCalendarIcs,foldIcsLine,escapeIcsText,normalizeCalendarProvider,
  calendarPreferenceKey,readCalendarPreference,writeCalendarPreference,appPreferenceKeys,clearAppPreferences,resolveJump}=context;
const birth=ordinal(2000,2,29),today=ordinal(2026,12,9),end=ordinal(2080,2,29);
const day=resolveJump('number','10000',birth,end).day;
const event=calendarEvent(birth,day,today,end,'en');
const parse=url=>Object.fromEntries(url.split('?')[1].split('&').map(pair=>pair.split('=').map(decodeURIComponent)));
test('explicitly selected days use exact one-based numbering and allow today and past',()=>{
  assert.equal(event.number,10000);
  assert.equal(day,birth+9999);
  assert.equal(event.date,'2027-07-16');
  assert.equal(event.endDate,'2027-07-17');
  assert.equal(calendarEvent(birth,today,today,end,'en').day,today);
  assert.equal(calendarEvent(birth,today-1,today,end,'en').day,today-1);
  assert.equal(calendarEvent(birth,birth,today,end,'en').number,1);
  for(const candidate of [birth-1,end,null,NaN,day+.1])assert.equal(calendarEvent(birth,candidate,today,end,'en'),null);
  assert.equal(calendarEvent(null,day,today,end,'en'),null);
  assert.equal(calendarEvent(birth,day,today,day,'en'),null);
});
test('all-day dates remain calendar dates across month, year and leap-day boundaries',()=>{
  for(const [date,next] of [[ordinal(2028,2,29),'2028-03-01'],[ordinal(2027,12,31),'2028-01-01'],[ordinal(2027,3,14),'2027-03-15'],[ordinal(2027,11,7),'2027-11-08']]){
    const e=calendarEvent(birth,date,today,end,'en');
    assert.equal(e.endDate,next);
    assert.equal(parse(calendarUrl('google',e)).dates,e.date.replace(/-/g,'')+'/'+next.replace(/-/g,''));
    assert.equal(parse(calendarUrl('outlook',e)).enddt,next);
  }
});
test('event title and description are localized in every supported language',()=>{
  const ru=calendarEvent(birth,day,today,end,'ru');
  assert.equal(event.title,'Day 10,000 of my life');
  assert.equal(ru.title,'10\u00a0000-й день моей жизни');
  assert.ok(event.description.includes('Day 10,000 of my life'));
  assert.ok(ru.description.includes('личная памятная дата'));
  assert.equal(ru.date,event.date);
  assert.equal(ru.filename,event.filename);
  assert.ok(!ru.description.includes('2000-02-29'));
});
test('web links target the correct editors with encoded localized title and exclusive all-day end',()=>{
  const ru=calendarEvent(birth,day,today,end,'ru');
  const g=calendarUrl('google',ru),google=parse(g);
  assert.ok(g.startsWith('https://calendar.google.com/calendar/render?'));
  assert.equal(google.action,'TEMPLATE');
  assert.equal(google.dates,'20270716/20270717');
  assert.equal(google.text,ru.title);
  assert.equal(google.details,ru.description);
  for(const [provider,host] of [['outlook','outlook.live.com'],['microsoft','outlook.office.com']]){
    const url=calendarUrl(provider,ru),p=parse(url);
    assert.ok(url.startsWith('https://'+host+'/calendar/0/deeplink/compose?'));
    assert.equal(p.path,'/calendar/action/compose');assert.equal(p.rru,'addevent');
    assert.equal(p.allday,'true');assert.equal(p.startdt,ru.date);assert.equal(p.enddt,ru.endDate);
    assert.equal(p.subject,ru.title);assert.equal(p.body,ru.description);
  }
  for(const provider of ['apple','ics','constructor','invalid'])assert.equal(calendarUrl(provider,ru),null);
});
test('iCalendar uses RFC 5545 all-day dates, UTC timestamp, stable UID and CRLF',()=>{
  const ru=calendarEvent(birth,day,today,end,'ru');
  const now=new Date('2026-12-09T15:00:00.123Z'),ics=renderCalendarIcs(ru,now);
  const unfolded=ics.replace(/\r\n /g,'');
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n'));
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'));
  assert.ok(unfolded.includes('DTSTART;VALUE=DATE:20270716\r\nDTEND;VALUE=DATE:20270717\r\n'));
  assert.ok(unfolded.includes('DTSTAMP:20261209T150000Z\r\n'));
  assert.ok(unfolded.includes('UID:day-10000-20270716@days-of-your-life\r\n'));
  assert.ok(unfolded.includes('SUMMARY:'+ru.title+'\r\n'));
  assert.ok(unfolded.includes('DESCRIPTION:'+escapeIcsText(ru.description)+'\r\n'));
  assert.ok(unfolded.includes('TRANSP:TRANSPARENT\r\n'));
  assert.ok(!ics.includes('RRULE:'));assert.ok(!ics.includes('20000229'));
  for(const line of ics.split('\r\n'))assert.ok(Buffer.byteLength(line)<=75);
  assert.equal(ics.replace(/\r\n/g,'').includes('\n'),false);
  assert.ok(renderCalendarIcs(event,now).includes('UID:day-10000-20270716@days-of-your-life'));
});
test('iCalendar escaping prevents line injection and UTF-8 folding preserves code points',()=>{
  const text='A, B; C\\D\r\nATTENDEE:bad\rE';
  assert.equal(escapeIcsText(text),'A\\, B\\; C\\\\D\\nATTENDEE:bad\\nE');
  const line='DESCRIPTION:'+'Ё😀'.repeat(70);
  const folded=foldIcsLine(line);
  assert.equal(folded.replace(/\r\n /g,''),line);
  for(const part of folded.split('\r\n'))assert.ok(Buffer.byteLength(part)<=75);
  assert.equal(escapeIcsText('a\nb'),'a\\nb');
});
test('preference is validated, optional, isolated from standalone and cleared by reset',()=>{
  const values=new Map(),storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
  const site=calendarPreferenceKey(false),file=calendarPreferenceKey(true);
  assert.equal(readCalendarPreference(storage,site),null);
  for(const provider of ['google','apple','outlook','microsoft','ics']){
    assert.equal(normalizeCalendarProvider(provider),provider);
    assert.equal(writeCalendarPreference(storage,site,provider),true);
    assert.equal(readCalendarPreference(storage,site),provider);
  }
  for(const invalid of ['constructor','__proto__','share',null,{},''])assert.equal(normalizeCalendarProvider(invalid),null);
  assert.equal(writeCalendarPreference(storage,file,'apple'),true);
  assert.equal(readCalendarPreference(storage,site),'ics');
  assert.equal(clearAppPreferences(storage,appPreferenceKeys(true,'file-theme','file-language')),true);
  assert.equal(readCalendarPreference(storage,file),null);
  assert.equal(readCalendarPreference(storage,site),'ics');
  assert.equal(writeCalendarPreference(storage,site,null),true);
  assert.equal(readCalendarPreference(storage,site),null);
  assert.equal(writeCalendarPreference(null,site,'google'),false);
  assert.equal(readCalendarPreference(null,site),null);
});
test('calendar actions use the selected day and are hidden from native print',()=>{
  assert.match(html,/id="calendar-actions" class="calendar-actions">/);
  assert.ok(html.indexOf('id="calendar-actions"')<html.indexOf('id="jump"'));
  assert.match(html,/<p class="detail" id="day-detail" aria-live="polite"><\/p>/);
  assert.match(html,/id="calendar-dialog" class="no-print"/);
  assert.match(html,/function selectDay[\s\S]*?\$\('day-detail'\)\.textContent = describe\(day\);\s*syncCalendarEvent\(\)/);
  assert.match(html,/currentEvent=calendarEvent\(birth,explicitSelection\?selected:null,today,end,lang\)/);
  assert.match(html,/selectDay\(preserve\?previousSelection:today,false,preserve\)/);
  assert.match(html,/notifyText\('calendar-selection','calendarSelectDay'\)/);
  assert.match(html,/\.no-print, header, footer, \.intro, h1, \.detail \{ display: none/);
});

test('notifications are transient, localized and do not leave old inline status nodes',()=>{
  for(const id of ['error','storage-warning','jump-error','calendar-status','export-status'])assert.ok(!html.includes('id="'+id+'"'));
  assert.match(html,/const notifications=new Map\(\)/);
  assert.match(html,/entry\.node\.remove\(\);notifications\.delete\(group\)/);
  assert.match(html,/duration:kind==='error'\?10000:8000/);
  assert.match(html,/if\(!entry\.hovered&&!entry\.focused\)entry\.timer=setTimeout/);
  assert.match(html,/close\.addEventListener\('click',\(\)=>dismissNotification\(group,true\)\)/);
  assert.match(html,/data-i18n="calendarEventHelp"/);
  assert.match(html,/data-i18n="calendarHelp"/);
});

test('notification text does not intercept pointer events and listeners are removed on dismiss',()=>{
  assert.match(html,/\.notification \{[^}]*pointer-events: none/);
  assert.match(html,/\.notification-close \{[^}]*pointer-events: auto/);
  assert.match(html,/document\.removeEventListener\('pointermove',entry\.onPointerMove,true\)/);
});
