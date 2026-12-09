const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
const source=id=>html.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)<\\/script>'))[1];
const context=vm.createContext({});
vm.runInContext(source('i18n-core')+source('calendar-core')+source('profile-core'),context);
const {ordinal,normalizeProfile,normalizeExportPreferences,parseSavedBirth,readProfile,writeProfile,appPreferenceKeys,clearAppPreferences}=context;
const today=ordinal(2026,12,1),KEY='days-of-your-life.calendar';
function storage(initial=null){
  const values=new Map(initial===null?[]:[[KEY,initial]]);
  return {values,getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
}
test('missing, corrupt and blocked storage use safe defaults',()=>{
  for(const s of [storage(),storage('{'),storage('null'),null,{getItem(){throw Error('blocked')}}]){
    const p=readProfile(s,today);
    assert.equal(p.birth,null);assert.equal(p.age,80);assert.equal(p.sex,'both');assert.equal(p.region,'auto');
    assert.equal(p.exports.paper,'A4');assert.equal(p.exports.summary,true);
  }
  assert.equal(writeProfile(null,{},today),false);
  assert.equal(writeProfile({setItem(){throw Error('blocked')}},{},today),false);
});
test('valid calendar and export preferences survive round trip',()=>{
  const s=storage(),profile={birth:'2000-02-29',age:100,sex:'female',region:'eu',
    exports:{paper:'A3',orientation:'landscape',layout:'multi',format:'svg',theme:'dark',summary:false,highlight:true}};
  assert.equal(writeProfile(s,profile,today),true);
  const p=readProfile(s,today);
  assert.equal(p.birth,profile.birth);assert.equal(p.age,100);assert.equal(p.sex,'female');assert.equal(p.region,'eu');
  for(const k of ['paper','orientation','layout','format','theme','summary'])assert.equal(p.exports[k],profile.exports[k]);
  assert.equal(p.exports.highlight,undefined);
  assert.ok(!s.values.get(KEY).includes('highlight'));
});
test('malformed dates, ages and enums never restore invalid state',()=>{
  for(const birth of ['2026-12-02','1900-02-29','2000-2-29','1800-01-01',23,null]){
    assert.equal(normalizeProfile({birth,age:151,sex:'bad',region:'constructor',exports:{paper:'X',summary:'false'}},today).birth,null);
  }
  const p=normalizeProfile({age:'bad',sex:'bad',region:'constructor',exports:{paper:'X',summary:'false'}},today);
  assert.equal(p.age,80);assert.equal(p.sex,'both');assert.equal(p.region,'auto');assert.equal(p.exports.paper,'A4');assert.equal(p.exports.summary,true);
  assert.equal(parseSavedBirth('2000-02-29',today),ordinal(2000,2,29));
});
test('standalone files keep their embedded birth date and never overwrite site profile',()=>{
  assert.match(html,/const standalone=Boolean\(root\.dataset\.birth\)/);
  assert.match(html,/if\(standalone\)return;/);
  assert.match(html,/highlight\.checked=false/);
});

test('standalone reset cannot clear website profile or preferences',()=>{
  const keys=['days-of-your-life.theme','days-of-your-life.language','days-of-your-life.standalone.theme','days-of-your-life.standalone.language',KEY,'days-of-your-life.event-calendar','days-of-your-life.standalone.event-calendar'];
  const values=new Map(keys.map(key=>[key,'saved']));
  assert.equal(clearAppPreferences({removeItem:key=>values.delete(key)},appPreferenceKeys(true,keys[2],keys[3])),true);
  assert.equal(values.has(KEY),true);
  assert.equal(values.has(keys[0]),true);
  assert.equal(values.has(keys[1]),true);
  assert.equal(values.has(keys[2]),false);
  assert.equal(values.has(keys[3]),false);
  assert.equal(values.has(keys[5]),true);
  assert.equal(values.has(keys[6]),false);
  assert.deepEqual(Array.from(appPreferenceKeys(false,keys[0],keys[1])),[KEY,keys[0],keys[1],'days-of-your-life.event-calendar']);
});
