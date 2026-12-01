const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
const context=vm.createContext({});
vm.runInContext(html.match(/<script id="i18n-core">([\s\S]*?)<\/script>/)[1],context);
test('both language flags use embedded SVG, independent of platform or emoji font',()=>{
  const {flagSvg}=context;
  for(const code of ['ru','en']){
    assert.match(flagSvg(code),/^<svg class="flag-svg"/);
    assert.match(flagSvg(code),/aria-hidden="true"/);
    assert.ok(!flagSvg(code).includes('<use'));
  }
  assert.equal((flagSvg('en').match(/<path /g)||[]).length,50);
  assert.equal(flagSvg('de'),null);
  assert.equal(flagSvg('constructor'),null);
  const makeFlag=html.slice(html.indexOf('function makeFlag(code)'),html.indexOf('function renderLanguageControls()'));
  assert.ok(makeFlag.includes('flagSvg(code)'));
  assert.ok(!makeFlag.includes('navigator.userAgent'));
});
test('mobile calendar controls and legend are centered; submit spacing is balanced',()=>{
  assert.match(html,/\.calendar-heading \{ flex-direction: column; align-items: center; text-align: center; \}/);
  assert.match(html,/\.calendar-heading \.actions, \.legend \{ justify-content: center; \}/);
  assert.match(html,/\.fields \.primary \{ flex-basis: 100%; margin-block: 16px 12px; \}/);
});

test('short benchmark labels retain precise meaning in help, and mobile source metadata gets its own line',()=>{
  assert.equal(context.tr('en','average'),'Life expectancy');
  assert.equal(context.tr('ru','average'),'Ожидаемая продолжительность жизни');
  assert.ok(context.tr('en','benchmarkHelp').includes('at birth'));
  assert.ok(context.tr('ru','benchmarkHelp').includes('при рождении'));
  assert.match(html,/#benchmark-region-year \{ display: block; margin-top: 3px; \}/);
  assert.match(html,/#benchmark-region-year::before \{ content: none; \}/);
  assert.match(html,/#benchmark-data-year \{ white-space: nowrap; \}/);
  assert.match(html,/id="benchmark-region-label"/);
  assert.match(html,/id="benchmark-data-year"/);
});
