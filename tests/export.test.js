const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');
const source = id => html.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)<\\/script>'))[1];
const context = vm.createContext({});
vm.runInContext(source('i18n-core') + source('calendar-core') + source('export-core'), context);
const { ordinal, calendarStats, exportYears, exportState, exportPlan, exportScene, renderSvg, renderPdf, renderPng } = context;
const birth = ordinal(2000, 2, 29), today = ordinal(2026, 12, 1);
const dayRects = (page, highlight) => page.rects.slice(highlight ? 4 : 3);
test('highlight is opt-in and today is empty by default', () => {
  assert.equal(exportState(today, today), 'future');
  assert.equal(exportState(today, today, true), 'today');
  assert.equal(exportState(today-1, today, false), 'past');
  assert.equal(exportState(today+1, today, true), 'future');
  assert.match(html, /id="export-today">/);
  assert.match(html, /highlight.checked=false/);
  assert.match(html, /:root:not\(\[data-print-today="true"\]\) \.day\.today/);
});
test('partial calendar years and leap dates retain every day', () => {
  const years = exportYears(birth, today);
  assert.equal(years[0].start, birth);
  assert.equal(years[0].end-years[0].start, 307);
  assert.equal(years.reduce((sum,y)=>sum+y.end-y.start,0), calendarStats(birth,today).end-birth);
  for (let i=1;i<years.length;i++) assert.equal(years[i-1].end,years[i].start);
});
test('all PDF layouts contain every year and day once, inside the page', () => {
  for (const b of [birth,ordinal(1900,1,1),today])
    for(const paper of ['A4','A3']) for(const orientation of ['portrait','landscape'])
      for(const layout of ['single','multi']) {
        const {pages,plan}=exportScene(b,today,{kind:'pdf',paper,orientation,layout});
        assert.equal(pages.length,plan.pages);
        if(layout==='single') assert.equal(pages.length,1);
        else assert.ok(plan.pitch*.78*25.4/72>=1.5);
        assert.equal(pages[0].width>pages[0].height,orientation==='landscape');
        assert.equal(pages.flatMap(p=>p.years).join(','),exportYears(b,today).map(y=>y.year).join(','));
        assert.equal(pages.reduce((s,p)=>s+dayRects(p,false).length,0),calendarStats(b,today).end-b);
        for(const page of pages) {
          assert.ok(page.rects.every(r=>r.x>=0&&r.y>=0&&r.x+r.w<=page.width+0.001&&r.y+r.h<=page.height+0.001));
          assert.ok(page.texts.every(t=>t.x>=0&&t.y>=0&&t.x<page.width&&t.y<page.height));
        }
      }
});
test('SVG themes, optional legend and summary', () => {
  for (const theme of ['light','dark']) for (const highlight of [false,true]) {
    const {pages}=exportScene(birth,today,{kind:'image',theme,highlight,summary:false});
    const page=pages[0], accent=theme==='dark'?'#ff7979':'#b52d34';
    assert.equal(page.rects[0].fill,theme==='dark'?'#000000':'#ffffff');
    assert.equal(dayRects(page,highlight).filter(r=>r.fill===accent).length,highlight?1:0);
    assert.equal(page.texts.some(t=>t.value==='Today'),highlight);
    assert.equal(page.texts.some(t=>t.value.toLowerCase().includes('days lived')),false);
    const svg=renderSvg(page);
    assert.equal(svg.includes(accent),highlight);
    assert.ok(svg.startsWith('<svg')&&svg.endsWith('</svg>'));
    assert.equal((svg.match(/<rect /g)||[]).length,page.rects.length);
  }
  assert.ok(exportScene(birth,today,{kind:'image'}).pages[0].texts.some(t=>t.value.includes('days lived')));
});
test('PDF is vector, has valid cross-reference offsets, stream sizes and page tree', () => {
  for(const highlight of [false,true]) {
    const pages=exportScene(birth,today,{kind:'pdf',layout:'multi',highlight}).pages;
    const pdf=renderPdf(pages);
    assert.match(pdf,/^%PDF-1\.4/);
    assert.ok(pdf.includes('/Count '+pages.length+' /Kids'));
    assert.ok(!pdf.includes('/Subtype /Image'));
    assert.equal(pdf.includes('(Today)'),highlight);
    assert.equal(pdf.includes('0.71 0.176 0.204 rg'),highlight);
    const start=Number(/startxref\n(\d+)/.exec(pdf)[1]);
    assert.equal(pdf.slice(start,start+4),'xref');
    const lines=pdf.slice(start).split('\n'), count=Number(lines[1].split(' ')[1]);
    for(let i=1;i<count;i++) assert.ok(pdf.slice(Number(lines[i+2].slice(0,10))).startsWith(i+' 0 obj\n'));
    for(const m of pdf.matchAll(/\/Length (\d+) >>\nstream\n([\s\S]*?)endstream/g)) assert.equal(Buffer.byteLength(m[2]),Number(m[1]));
  }
});
test('PNG canvas renders full scene at 2x and handles encoding errors', async () => {
  const page=exportScene(birth,today,{kind:'image'}).pages[0];
  let fills=0,strokes=0,labels=0,encodedWidth=0,encodedHeight=0;
  const canvas={getContext:()=>({scale:(x,y)=>assert.deepEqual([x,y],[2,2]),fillRect:()=>fills++,strokeRect:()=>strokes++,fillText:()=>labels++}),toBlob:(fn,type)=>{encodedWidth=canvas.width;encodedHeight=canvas.height;fn({type,size:1})}};
  const blob=await renderPng(page,canvas);
  assert.equal(blob.type,'image/png');
  assert.equal(encodedWidth,Math.ceil(page.width*2));
  assert.equal(encodedHeight,Math.ceil(page.height*2));
  assert.equal(canvas.width,0);
  assert.equal(canvas.height,0);
  assert.equal(fills,page.rects.length);
  assert.equal(strokes,page.rects.filter(r=>r.stroke).length);
  assert.equal(labels,page.texts.length);
  canvas.toBlob=fn=>fn(null);
  await assert.rejects(renderPng(page,canvas),/encoding failed/);
  assert.throws(()=>renderPng(page,{getContext:()=>null}),/Canvas/);
});
test('oldest supported birth has an image below common mobile canvas limits', () => {
  const p=exportPlan(exportYears(ordinal(1900,1,1),today).length,{kind:'image'});
  assert.ok(p.width*2*p.height*2<=16777216);
  assert.ok(p.width*2<=4096);
  assert.ok(p.height*2<=4096);
  assert.equal(p.panels,3);
});

test('oversized PNG rejects before allocating a canvas; SVG stays available', () => {
  const page=exportScene(birth,today,{kind:'image'}).pages[0];
  const canvas={getContext:()=>{throw Error('unexpected allocation')}};
  assert.throws(()=>renderPng({...page,height:3000},canvas),/Choose SVG/);
  assert.ok(renderSvg({...page,height:3000}).startsWith('<svg'));
});
test('native print removes transient hover and selection outlines', () => {
  assert.match(html,/\.day:not\(\.outside\):hover, \.day\.selected, \.calendar:focus-visible \{ outline: none; \}/);
});
test('download fallback remains present and standalone export uses clean template', () => {
  assert.match(html,/id="export-download"/);
  assert.match(html,/const exportTemplate = root\.cloneNode\(true\)/);
  assert.match(html,/const copy = exportTemplate\.cloneNode\(true\)/);
});

test('custom target age is shared by PDF, SVG and PNG scene geometry', () => {
  for(const age of [1,25,80,100,150]) {
    const expected=calendarStats(birth,today,age).end-birth;
    const years=exportYears(birth,today,age);
    for(const kind of ['pdf','image']) {
      const {pages,plan}=exportScene(birth,today,{kind,age,layout:'multi'});
      assert.equal(pages.reduce((s,p)=>s+dayRects(p,false).length,0),expected);
      assert.equal(pages.flatMap(p=>p.years).join(','),years.map(y=>y.year).join(','));
      assert.ok(pages.every(p=>p.texts.some(t=>t.value.includes(age+'-year reference'))));
      if(kind==='image') {
        assert.ok(plan.width*2<=4096&&plan.height*2<=4096);
        assert.ok(renderSvg(pages[0]).includes(age+'-year reference'));
      } else assert.ok(renderPdf(pages).includes(age+'-year reference'));
    }
  }
});
