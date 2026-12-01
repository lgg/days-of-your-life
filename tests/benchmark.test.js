const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
const source=id=>html.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)<\\/script>'))[1];
const context=vm.createContext({});
vm.runInContext(source('i18n-core')+source('calendar-core')+source('export-core'),context);
const {lifeBenchmark,normalizeSex,normalizeRegion,benchmarkLabel,ordinal,exportScene,renderSvg,calendarStats}=context;
test('language defaults and optional sex use the published total figures',()=>{
  assert.equal(lifeBenchmark('ru').key,'cis');
  assert.equal(lifeBenchmark('en').key,'western');
  assert.equal(lifeBenchmark('en').value,80.3);
  assert.equal(lifeBenchmark('en','male').value,77.7);
  assert.equal(lifeBenchmark('en','female').value,82.8);
  assert.equal(lifeBenchmark('ru','both','russia').value,73.4);
  assert.equal(lifeBenchmark('ru','male','russia').value,68);
  assert.equal(lifeBenchmark('ru','female','russia').value,78.7);
});
test('explicit region and sex are validated, independent of language',()=>{
  assert.equal(lifeBenchmark('ru','male','us').value,76.5);
  assert.equal(lifeBenchmark('en','female','eu').value,84.1);
  assert.equal(lifeBenchmark('en','both','eu').value,81.5);
  assert.equal(normalizeRegion('constructor'),'auto');
  assert.equal(normalizeSex('invalid'),'both');
  assert.equal(lifeBenchmark('en','invalid','invalid').key,'western');
  assert.equal(lifeBenchmark('en','male','us').target,77);
  assert.equal(lifeBenchmark('en','female','eu').target,84);
});
test('CIS mean uses the 8 complete rows, including national both-sex statistics',()=>{
  const rows=[[73.4,68,78.7],[76,73.5,78.4],[77.7,74.1,81],[75.1,71,79.1],[72,68.2,76.5],[71.9,67.5,76.4],[76.5,75.2,78.2],[74.7,72.5,76.9]];
  ['both','male','female'].forEach((sex,i)=>{
    const expected=Math.round(rows.reduce((sum,r)=>sum+r[i],0)/rows.length*10)/10;
    assert.equal(lifeBenchmark('ru',sex).value,expected);
    assert.equal(lifeBenchmark('ru',sex).year,2023);
  });
});
test('benchmark does not change calendar or reference target; appears in localized exports only with statistics',()=>{
  const birth=ordinal(1997,2,27),today=ordinal(2026,12,1),age=80;
  for(const lang of ['ru','en'])for(const kind of ['image','pdf']){
    const b=lifeBenchmark(lang,'male','auto'),label=benchmarkLabel(lang,b);
    const scene=exportScene(birth,today,{kind,age,lang,sex:'male'});
    assert.equal(scene.pages.reduce((sum,p)=>sum+p.rects.length-3,0),calendarStats(birth,today,age).end-birth);
    assert.ok(scene.pages.every(p=>p.texts.some(t=>t.value===label)));
    if(kind==='image')assert.ok(renderSvg(scene.pages[0]).includes(label.replace(/&/g,'&amp;')));
    const without=exportScene(birth,today,{kind,age,lang,summary:false}).pages[0];
    assert.ok(!without.texts.some(t=>t.value===label));
  }
});
