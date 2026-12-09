const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');
const source = html.match(/<script id="theme-core">([\s\S]*?)<\/script>/)[1];
const KEY = 'days-of-your-life.theme';
function setup(saved=null,darkSystem=true,unavailable=false,standalone=false) {
  const values=new Map(saved===null?[]:[[KEY,saved]]),root={dataset:standalone?{birth:'2000-02-29'}:{}},events={};
  const icon=()=>({hidden:false,toggleAttribute(name,force){if(name==='hidden')this.hidden=force;}});
  const icons={light:icon(),dark:icon()};
  const button={dataset:{},attrs:{},handlers:{},addEventListener(k,f){this.handlers[k]=f},
    setAttribute(k,v){this.attrs[k]=v},querySelector(q){return icons[q.includes('light')?'light':'dark']},click(){this.handlers.click()}};
  const media={matches:darkSystem,addEventListener(k,f){this[k]=f}};
  let writes=0,language='en',errors=0;
  const localStorage={getItem:k=>{if(unavailable)throw Error('blocked');return values.get(k)??null},
    setItem:(k,v)=>{writes++;if(unavailable)throw Error('blocked');values.set(k,v)}};
  const context=vm.createContext({document:{documentElement:root},localStorage,window:{addEventListener(k,f){events[k]=f}}});
  vm.runInContext(source,context);
  const sync=context.bindThemeControls(root,button,media,target=>language+':'+target,()=>{},()=>{errors++;});
  return {root,button,icons,events,values,media,writes:()=>writes,errors:()=>errors,active:()=>context.effectiveTheme(root.dataset.theme,media.matches),
    target:()=>button.dataset.target,translate(lang){language=lang;sync();}};
}
test('single theme toggle shows opposite icon and follows system without storage writes',()=>{
  assert.equal((html.match(/id="theme-toggle"/g)||[]).length,1);
  assert.ok(!/id="theme-(light|dark|system)"/.test(html));
  for(const darkSystem of [true,false]){
    const s=setup(null,darkSystem);
    assert.equal(s.active(),darkSystem?'dark':'light');
    assert.equal(s.target(),darkSystem?'light':'dark');
    assert.equal(s.icons.light.hidden,!darkSystem);
    assert.equal(s.icons.dark.hidden,darkSystem);
    s.media.matches=!darkSystem;s.media.change();
    assert.equal(s.target(),darkSystem?'dark':'light');
    assert.equal(s.writes(),0);
  }
});
test('click toggles both ways, persists choice, and overrides system on next visit',()=>{
  for(const initial of [true,false]){
    const s=setup(null,initial),target=s.target();
    s.button.click();
    assert.equal(s.active(),target);
    assert.equal(s.values.get(KEY),target);
    assert.equal(s.writes(),1);
    s.media.matches=target==='light';s.media.change();
    assert.equal(s.active(),target);
    const next=setup(s.values.get(KEY),target==='light');
    assert.equal(next.active(),target);
    assert.equal(next.writes(),0);
    s.button.click();
    assert.equal(s.active(),target==='light'?'dark':'light');
    assert.equal(s.writes(),2);
  }
});
test('missing, old automatic and invalid values follow system',()=>{
  for(const value of [null,'system','auto','invalid','']){
    const s=setup(value,true);
    assert.equal(s.root.dataset.theme,'system');
    assert.equal(s.active(),'dark');
    assert.equal(s.target(),'light');
    assert.equal(s.writes(),0);
  }
});
test('cross-tab updates and clearing site data restore automatic selection',()=>{
  const s=setup('light',true);
  s.values.set(KEY,'dark');s.events.storage({key:KEY});
  assert.equal(s.target(),'light');
  s.values.clear();s.events.storage({key:null});
  assert.equal(s.root.dataset.theme,'system');
  s.media.matches=false;s.media.change();
  assert.equal(s.target(),'dark');
  s.values.set(KEY,'dark');s.events.pageshow({persisted:true});
  assert.equal(s.target(),'light');
  assert.equal(s.writes(),0);
});
test('blocked storage keeps manual selection for current page',()=>{
  const s=setup(null,true,true);
  s.button.click();
  assert.equal(s.active(),'light');
  s.media.change();
  assert.equal(s.active(),'light');
});
test('translated tooltip describes the destination without writing preferences',()=>{
  const s=setup(null,true);
  assert.equal(s.button.attrs['aria-label'],'en:light');
  s.translate('ru');
  assert.equal(s.button.title,'ru:light');
  assert.equal(s.writes(),0);
  s.button.click();
  assert.equal(s.button.attrs['aria-label'],'ru:dark');
});

test('standalone theme writes use separate keys; blocked writes report failure',()=>{
  const standalone=setup(null,true,false,true);
  standalone.button.click();
  assert.equal(standalone.values.get('days-of-your-life.standalone.theme'),'light');
  assert.equal(standalone.values.has(KEY),false);
  const blocked=setup(null,true,true);
  blocked.button.click();
  assert.equal(blocked.active(),'light');
  assert.equal(blocked.errors(),1);
});
