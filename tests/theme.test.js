const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');
const source = html.match(/<script id="theme-core">([\s\S]*?)<\/script>/)[1];
const KEY = 'days-of-your-life.theme';
function setup(saved=null, darkSystem=true, unavailable=false) {
  const values = new Map(saved===null ? [] : [[KEY,saved]]);
  const root={dataset:{}};
  const button=()=>({handlers:{},attrs:{},addEventListener(k,f){this.handlers[k]=f},setAttribute(k,v){this.attrs[k]=v},click(){this.handlers.click()}});
  const light=button(),dark=button(),events={},media={matches:darkSystem,addEventListener(k,f){this[k]=f}};
  let writes=0;
  const localStorage={getItem:k=>{if(unavailable)throw Error('blocked');return values.get(k)??null},
    setItem:(k,v)=>{writes++;if(unavailable)throw Error('blocked');values.set(k,v)}};
  const context=vm.createContext({document:{documentElement:root},localStorage,window:{addEventListener(k,f){events[k]=f}}});
  vm.runInContext(source,context);
  context.bindThemeControls(root,light,dark,media);
  return {root,light,dark,events,values,media,writes:()=>writes,active:()=>light.attrs['aria-pressed']==='true'?'light':'dark'};
}
test('only two theme buttons; system preference does not write storage',()=>{
  assert.equal((html.match(/id="theme-(?:light|dark)"/g)||[]).length,2);
  assert.ok(!html.includes('id="theme-system"'));
  for(const darkSystem of [true,false]){
    const s=setup(null,darkSystem);
    assert.equal(s.root.dataset.theme,'system');
    assert.equal(s.active(),darkSystem?'dark':'light');
    assert.equal(s.writes(),0);
    s.media.matches=!darkSystem;s.media.change();
    assert.equal(s.active(),darkSystem?'light':'dark');
    assert.equal(s.writes(),0);
  }
});
test('click, including active icon, persists choice and overrides system on next visit',()=>{
  for(const mode of ['light','dark']){
    const s=setup(null,mode==='dark');
    s[mode].click();
    assert.equal(s.values.get(KEY),mode);
    assert.equal(s.writes(),1);
    s.media.matches=mode==='light';s.media.change();
    assert.equal(s.active(),mode);
    const next=setup(s.values.get(KEY),mode==='light');
    assert.equal(next.active(),mode);
    assert.equal(next.writes(),0);
  }
});
test('missing, old automatic and invalid values follow system',()=>{
  for(const value of [null,'system','auto','invalid','']){
    const s=setup(value,true);
    assert.equal(s.root.dataset.theme,'system');
    assert.equal(s.active(),'dark');
    assert.equal(s.writes(),0);
  }
});
test('cross-tab updates and clearing site data restore automatic selection',()=>{
  const s=setup('light',true);
  s.values.set(KEY,'dark');s.events.storage({key:KEY});
  assert.equal(s.active(),'dark');
  s.values.clear();s.events.storage({key:null});
  assert.equal(s.root.dataset.theme,'system');
  s.media.matches=false;s.media.change();
  assert.equal(s.active(),'light');
  s.values.set(KEY,'dark');s.events.pageshow({persisted:true});
  assert.equal(s.active(),'dark');
  assert.equal(s.writes(),0);
});
test('blocked storage keeps manual selection for current page',()=>{
  const s=setup(null,true,true);
  assert.equal(s.active(),'dark');
  s.light.click();
  assert.equal(s.active(),'light');
  s.media.change();
  assert.equal(s.active(),'light');
});
