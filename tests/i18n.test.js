const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');
const source = id => html.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)<\\/script>'))[1];
const context = vm.createContext({});
vm.runInContext(source('i18n-core') + source('calendar-core') + source('export-core'), context);
const { ordinal,calendarStats,ageInYears,countWinters,initialLanguage,languageCode,alternateLanguage,fmt,tr,pageCount,exportScene,renderSvg,renderPdf } = context;
test('browser language, saved preference, offline fallback and regional locale normalization',()=>{
  assert.equal(languageCode('ru-RU'),'ru');
  assert.equal(languageCode('EN-us'),'en');
  assert.equal(languageCode('constructor'),null);
  assert.equal(initialLanguage(null,['ru-RU']),'ru');
  assert.equal(initialLanguage('en',['ru']),'en');
  assert.equal(initialLanguage(null,['fr','ru']),'ru');
  assert.equal(initialLanguage('invalid',['fr']),'en');
  assert.equal(initialLanguage(null,['en'],'ru'),'ru');
});
test('all static translation keys exist in each registered language',()=>{
  const keys=[...html.matchAll(/data-i18n(?:-aria|-title|-placeholder)?="([^"]+)"/g)].map(m=>m[1]);
  for(const key of keys)for(const lang of ['en','ru'])assert.ok(tr(lang,key)!==key);
  assert.equal(fmt('ru',29.9,1),'29,9');
  assert.equal(fmt('en',29.9,1),'29.9');
  assert.equal(pageCount('ru',1),'1 страница');
  assert.equal(pageCount('ru',2),'2 страницы');
  assert.equal(pageCount('ru',5),'5 страниц');
  assert.equal(tr('ru','reference',{age:100}),'Ориентир: 100 лет');
  assert.equal(tr('ru','reference',{age:1}),'Ориентир: 1 год');
  assert.equal(tr('ru','reference',{age:32}),'Ориентир: 32 года');
});
test('decimal age uses actual birthday intervals, including leap-day birthdays',()=>{
  const birth=ordinal(2000,2,29);
  assert.equal(ageInYears(birth,ordinal(2001,2,28)),1);
  assert.equal(ageInYears(birth,ordinal(2004,2,29)),4);
  assert.equal(ageInYears(birth,birth),0);
  const stats=calendarStats(birth,ordinal(2026,12,1),80);
  assert.ok(Math.abs(stats.yearsLived+stats.yearsAhead-80)<1e-8);
  assert.equal(calendarStats(birth,ordinal(2026,12,1),1).yearsAhead,0);
});
test('winter count is the number of December 1 dates in [today,target)',()=>{
  assert.equal(countWinters(ordinal(2026,12,1),ordinal(2036,12,1)),10);
  assert.equal(countWinters(ordinal(2026,12,2),ordinal(2036,12,1)),9);
  assert.equal(countWinters(ordinal(2026,11,30),ordinal(2026,12,1)),0);
  assert.equal(countWinters(ordinal(2026,11,30),ordinal(2026,12,2)),1);
  assert.equal(countWinters(ordinal(2026,12,1),ordinal(2026,12,1)),0);
  assert.equal(countWinters(ordinal(2026,12,1),ordinal(2025,12,1)),0);
});
test('localized export scenes show years in both languages and winters only in Russian',()=>{
  for(const lang of ['en','ru'])for(const kind of ['pdf','image']){
    const birth=ordinal(1997,2,27),today=ordinal(2026,12,1);
    const {pages}=exportScene(birth,today,{lang,kind,age:100,layout:'multi'});
    for(const page of pages){
      assert.ok(page.texts.some(t=>t.value.includes(tr(lang,'yearsLived'))));
      assert.ok(page.texts.some(t=>t.value.includes(tr(lang,'yearsAhead'))));
      assert.equal(page.texts.some(t=>t.value.includes(tr(lang,'winters'))),lang==='ru');
      assert.ok(page.texts.some(t=>t.value.includes(tr(lang,'reference',{age:100}))));
      assert.ok(renderSvg(page).includes(tr(lang,'brand')));
    }
    const without=exportScene(birth,today,{lang,kind,summary:false}).pages[0];
    assert.ok(!without.texts.some(t=>t.value.includes(tr(lang,'yearsLived'))));
  }
});
test('Russian PDF embeds Unicode font and selectable text while retaining vector day squares',()=>{
  const birth=ordinal(2000,2,29),today=ordinal(2026,12,1);
  const pages=exportScene(birth,today,{lang:'ru',kind:'pdf'}).pages;
  const pdf=renderPdf(pages);
  assert.match(pdf,/\/FontFile2 \d+ 0 R/);
  assert.match(pdf,/\/ToUnicode \d+ 0 R/);
  assert.match(pdf,/\/CIDToGIDMap \d+ 0 R/);
  assert.match(pdf,/<[0-9a-f]{4}> <0414>/);
  assert.match(pdf,/BT \/F2 /);
  assert.ok(!pdf.includes('/IM true'));
  assert.ok(!pdf.includes('(????'));
  const offset=Number(/startxref\n(\d+)/.exec(pdf)[1]);
  assert.equal(pdf.slice(offset,offset+4),'xref');
  const rows=pdf.slice(offset).split('\n'),count=Number(rows[1].split(' ')[1]);
  for(let i=1;i<count;i++)assert.ok(pdf.slice(Number(rows[i+2].slice(0,10))).startsWith(i+' 0 obj\n'));
  for(const match of pdf.matchAll(/\/Length (\d+)[^\n]*>>\nstream\n([\s\S]*?)endstream/g))assert.equal(match[2].length,Number(match[1]));
});

test('two-language toggle targets the other language; three languages use a menu',()=>{
  assert.equal(alternateLanguage('en'),'ru');
  assert.equal(alternateLanguage('ru'),'en');
  assert.equal(alternateLanguage('en',['en','ru','de']),null);
  assert.equal(alternateLanguage('en',['en']),null);
  assert.match(html,/button.id='language-toggle'/);
  assert.match(html,/else if\(codes.length>2\)/);
  assert.equal(tr('ru','switchLanguage',{language:'English'}),'Переключить язык на English');
});
