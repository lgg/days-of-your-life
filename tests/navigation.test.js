const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
const source=id=>html.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)<\\/script>'))[1];
const context=vm.createContext({});
vm.runInContext(source('calendar-core')+source('profile-core'),context);
const {ordinal,resolveJump,clearAppPreferences,activeJumpField}=context;
const birth=ordinal(1997,2,27),end=ordinal(2077,2,27);
test('day numbers are one-based and use the exact calendar range',()=>{
  for(const n of [1,7777,10000,20000,end-birth])assert.equal(resolveJump('number',String(n),birth,end).day,birth+n-1);
  for(const n of [0,-1,'',1.5,'1e4','abc'])assert.equal(resolveJump('number',n,birth,end).error,'jumpNumberInvalid');
  for(const n of [end-birth+1,'999999999999999999999'])assert.equal(resolveJump('number',n,birth,end).error,'jumpNumberRange');
});
test('date lookup supports future dates, leap years and both boundaries',()=>{
  for(const [date,expected] of [['1997-02-27',birth],['2030-01-10',ordinal(2030,1,10)],['2000-02-29',ordinal(2000,2,29)],['2077-02-26',end-1]])assert.equal(resolveJump('date',date,birth,end).day,expected);
  for(const date of ['1990-01-01','1997-02-26','2077-02-27','2100-01-01'])assert.equal(resolveJump('date',date,birth,end).error,'jumpDateRange');
  for(const date of ['','2025-02-29','2026-04-31','2026-13-01','2026-00-01','2026-1-1','0000-01-01'])assert.equal(resolveJump('date',date,birth,end).error,'jumpDateInvalid');
  assert.equal(resolveJump('date','2030-01-10',null,null).error,'jumpMissing');
});
test('reset removes only application keys and reports storage errors',()=>{
  const keys=['days-of-your-life.calendar','days-of-your-life.theme','days-of-your-life.language'];
  const values=new Map([...keys.map(k=>[k,'saved']),['other-app','keep']]);
  assert.equal(clearAppPreferences({removeItem:k=>values.delete(k)},keys),true);
  assert.equal(values.size,1);assert.equal(values.get('other-app'),'keep');
  assert.equal(clearAppPreferences(null,keys),false);
  assert.equal(clearAppPreferences({removeItem(){throw Error('blocked')}},keys),false);
});
test('dialogs, compact form and reset control are wired in the HTML',()=>{
  assert.match(html,/<dialog id="jump-dialog"/);
  assert.match(html,/<dialog id="help-dialog"/);
  assert.match(html,/id="reset-settings"/);
  const fields=html.slice(html.indexOf('<div class="fields">'),html.indexOf('<p id="error"'));
  for(const id of ['birth-day','birth-month','birth-year','reference-age','benchmark-sex','benchmark-region','show'])assert.ok(fields.includes('id="'+id+'"'));
  assert.ok(html.includes('clearAppPreferences(profileStorage,appPreferenceKeys(standalone,THEME_KEY,LANG_KEY))'));
});

test('last edited populated field wins without a mode selector',()=>{
  assert.equal(activeJumpField(null,'',''),null);
  assert.equal(activeJumpField(null,'7777',''),'number');
  assert.equal(activeJumpField(null,'','2030-01-10'),'date');
  assert.equal(activeJumpField('number','7777','2030-01-10'),'number');
  assert.equal(activeJumpField('date','7777','2030-01-10'),'date');
  assert.equal(activeJumpField('date','7777',''),'number');
  assert.equal(activeJumpField('number','','2030-01-10'),'date');
  assert.equal(activeJumpField('number','',''),null);
});
test('malformed last-edited input never falls back to another valid value',()=>{
  assert.equal(activeJumpField('number','','2030-01-10',true,false),'number');
  assert.equal(activeJumpField('date','7777','',false,true),'date');
  assert.equal(activeJumpField('number','0','2030-01-10'),'number');
  assert.equal(resolveJump('number','0',birth,end).error,'jumpNumberInvalid');
});
test('both inputs are immediately available in number-first order and both dialogs have close icons',()=>{
  const dialog=html.slice(html.indexOf('<dialog id="jump-dialog"'),html.indexOf('</dialog>',html.indexOf('<dialog id="jump-dialog"')));
  assert.ok(dialog.indexOf('id="jump-number"')<dialog.indexOf('id="jump-date"'));
  assert.ok(!dialog.includes('type="radio"'));
  assert.ok(!dialog.includes('class="field" hidden'));
  assert.match(dialog,/id="jump-close"/);
  assert.match(html,/id="help-close"/);
  assert.match(html,/let lastEditedJumpField=null,jumpBirth=null/);
});

test('reset clears live forms before reload and disables browser form restoration',()=>{
  assert.match(html,/<form id="birth-form"[^>]*autocomplete="off"/);
  assert.match(html,/<form id="jump-form"[^>]*autocomplete="off"/);
  assert.match(html,/\$\('birth-form'\)\.reset\(\);\s*\$\('jump-form'\)\.reset\(\);\s*window\.location\.reload\(\)/);
});
