const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const readme=fs.readFileSync(path.join(__dirname,'..','README.md'),'utf8');
const pkg=JSON.parse(fs.readFileSync(path.join(__dirname,'..','package.json'),'utf8'));
const source=id=>html.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)<\\/script>'))[1];
const context=vm.createContext({});
vm.runInContext(source('i18n-core')+source('calendar-core')+source('export-core'),context);
const {ordinal,localizedDate,lifeBenchmark,renderPng}=context;
test('README version and icon match the app',()=>{
  assert.ok(readme.includes('version-v'+pkg.version+'-'));
  assert.ok(readme.includes('alt="Version '+pkg.version+'"'));
  const icon=fs.readFileSync(path.join(__dirname,'..','assets','icon.svg'),'utf8').trim();
  assert.equal(icon,decodeURIComponent(html.match(/href="data:image\/svg\+xml,([^"]+)"/)[1]));
});
test('README navigation anchors and demographics match actual implementation',()=>{
  const anchors=[...readme.matchAll(/^## (.+)$/gm)].map(m=>m[1].toLowerCase().replaceAll(' ','-'));
  for(const m of readme.matchAll(/href="#([^"]+)"/g))assert.ok(anchors.includes(m[1]));
  for(const [key,name] of [['cis','Russia & CIS (8 countries)'],['russia','Russia'],['western','US & EU'],['us','United States'],['eu','European Union']]){
    const b=lifeBenchmark('en','both',key);
    const values=['both','male','female'].map(s=>lifeBenchmark('en',s,key).value.toFixed(1));
    assert.ok(readme.includes('| '+name+' | '+b.year+' | '+values.join(' | ')+' |'));
  }
});
test('date formatting is locale-aware and cached without mixing locales',()=>{
  const day=ordinal(2000,2,29);
  assert.equal(localizedDate('en',day),'02/29/2000');
  assert.equal(localizedDate('ru',day),'29.02.2000');
  assert.equal(localizedDate('en',day),'02/29/2000');
});
test('PNG releases canvas if setup or drawing fails',()=>{
  for(const getContext of [()=>null,()=>({scale(){throw Error('draw failed')}})]){
    const c={width:0,height:0,getContext};
    assert.throws(()=>renderPng({width:100,height:100,rects:[],texts:[]},c),/Canvas is unavailable|draw failed/);
    assert.equal(c.width,0);assert.equal(c.height,0);
  }
});
test('export options, effective theme and calendar refresh invalidate stale downloads',()=>{
  assert.match(html,/input\.addEventListener\('change',\(\)=>\{invalidateExport\(\);persistProfile\(\);\}\)/);
  assert.match(html,/highlight\.addEventListener\('change',\(\)=>\{invalidateExport\(\);updatePrintOptions\(\);\}\)/);
  assert.match(html,/if\(current!==previous\)\{previous=current;onChange\(current\);\}/);
  assert.match(html,/today = nextToday;\s*if\(birth!==null\)invalidateExport\(\);/);
  assert.match(html,/request=exportRequest;\s*snapshotBirth=birth/);
  assert.match(html,/request!==exportRequest\|\|birth!==snapshotBirth\|\|today!==snapshotToday/);
});
test('mobile CSS overrides fixed input widths and date rollover preserves selection',()=>{
  assert.match(html,/\.fields \.field input, \.fields #birth-year, \.fields #reference-age \{ width: 100%/);
  assert.match(html,/if \(birth !== null && birth <= today\) render\(true\)/);
});
