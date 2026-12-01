// Optional real-browser QA: npm install --no-save --package-lock=false playwright
// npx playwright install chromium firefox webkit
// npm run test:browser
import { chromium, firefox, webkit } from 'playwright';
import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { mkdtemp } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url));
const dir = await mkdtemp(join(tmpdir(), 'days-calendar-qa-'));
const server = createServer((req,res)=>{
  res.setHeader('Content-Type','text/html; charset=utf-8');
  res.end(html);
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port;
const engines={chromium,firefox,webkit};
const requested=process.env.BROWSER ? [process.env.BROWSER] : Object.keys(engines);
try {
  for(const name of requested) {
    const browser=await engines[name].launch({headless:true});
    try {
      const context=await browser.newContext({viewport:{width:1280,height:900},colorScheme:'dark',locale:'en-US',acceptDownloads:true});
      const page=await context.newPage();
      const errors=[];
      page.on('pageerror',error=>errors.push(String(error)));
      await page.goto(url);
      const bg=()=>page.locator('body').evaluate(el=>getComputedStyle(el).backgroundColor);
      const preference=()=>page.evaluate(()=>localStorage.getItem('days-of-your-life.theme'));
      assert.equal(await page.locator('.theme button').count(),2);
      assert.equal(await bg(),'rgb(0, 0, 0)');
      assert.equal(await page.locator('#theme-dark').getAttribute('aria-pressed'),'true');
      assert.equal(await preference(),null);
      await page.emulateMedia({colorScheme:'light'});
      assert.equal(await bg(),'rgb(255, 255, 255)');
      assert.equal(await page.locator('#theme-light').getAttribute('aria-pressed'),'true');
      await page.reload();
      assert.equal(await preference(),null);
      await page.emulateMedia({colorScheme:'dark'});
      assert.equal(await bg(),'rgb(0, 0, 0)');
      await page.locator('#theme-light').click();
      assert.equal(await preference(),'light');
      await page.reload();
      assert.equal(await bg(),'rgb(255, 255, 255)');
      assert.equal(await page.locator('#theme-light').getAttribute('aria-pressed'),'true');
      await page.emulateMedia({colorScheme:'light'});
      await page.emulateMedia({colorScheme:'dark'});
      assert.equal(await bg(),'rgb(255, 255, 255)');
      await page.evaluate(()=>localStorage.clear());
      await page.reload();
      assert.equal(await bg(),'rgb(0, 0, 0)');
      assert.equal(await preference(),null);
      // Even an explicit click on the already-active theme persists it.
      await page.locator('#theme-dark').click();
      assert.equal(await preference(),'dark');
      await page.emulateMedia({colorScheme:'light'});
      assert.equal(await bg(),'rgb(0, 0, 0)');
      await page.locator('#birth-day').fill('31');
      await page.locator('#birth-month').fill('2');
      await page.locator('#birth-year').fill('2000');
      await page.locator('#show').click();
      assert.equal(await page.locator('#error').isVisible(),true);
      await page.locator('#birth-day').fill('29');
      await page.locator('#show').click();
      assert.equal(await page.locator('#results').isVisible(),true);
      assert.equal(await page.locator('#reference-age').inputValue(),'80');
      assert.match(await page.locator('#benchmark-value').textContent(),/80\.3/);
      await page.locator('#benchmark-sex').selectOption('male');
      assert.match(await page.locator('#benchmark-value').textContent(),/77\.7/);
      assert.equal(await page.locator('#reference-age').inputValue(),'80');
      await page.locator('#benchmark-region').selectOption('us');
      assert.match(await page.locator('#benchmark-value').textContent(),/76\.5/);
      await page.locator('#use-benchmark').click();
      assert.equal(await page.locator('#reference-age').inputValue(),'77');
      await page.locator('#reference-age').fill('80');
      await page.locator('#show').click();
      await page.locator('#benchmark-sex').selectOption('both');
      await page.locator('#benchmark-region').selectOption('auto');
      const defaultCount=await page.locator('[data-day]').count();
      assert.ok(defaultCount>=29219&&defaultCount<=29221);
      await page.locator('#reference-age').fill('151');
      await page.locator('#show').click();
      assert.equal(await page.locator('#error').isVisible(),true);
      assert.equal(await page.locator('[data-day]').count(),defaultCount);
      await page.locator('#reference-age').fill('100');
      await page.locator('#show').click();
      const count=await page.locator('[data-day]').count();
      assert.ok(count>=36523&&count<=36525);
      assert.equal(await page.locator('#reference-label').textContent(),'100-year reference');
      assert.match(await page.locator('#years-lived').textContent(),/^\d+\.\d$/);
      assert.equal(await page.locator('#winters-stat').isVisible(),false);
      await page.locator('#lang-ru').click();
      assert.equal(await page.locator('html').getAttribute('lang'),'ru');
      assert.match(await page.locator('#years-lived').textContent(),/^\d+,\d$/);
      assert.equal(await page.locator('#winters-stat').isVisible(),true);
      assert.equal(await page.locator('[data-day]').count(),count);
      await page.locator('#lang-en').click();
      assert.equal(await page.locator('#winters-stat').isVisible(),false);
      assert.equal(await page.locator('.day.today').count(),1);
      await page.locator('#open-export').click();
      assert.equal(await page.locator('#export-today').isChecked(),false);
      async function download(id,extension) {
        const event=page.waitForEvent('download');
        await page.locator(id).click();
        const d=await event;
        assert.ok(d.suggestedFilename().endsWith(extension));
        const path=join(dir,name+'-'+Math.random().toString(36).slice(2)+extension);
        await d.saveAs(path);
        return {path,data:await readFile(path)};
      }
      const pdf=await download('#export-pdf','.pdf');
      assert.ok(pdf.data.toString('ascii',0,8).startsWith('%PDF-1.4'));
      assert.ok(!pdf.data.includes(Buffer.from('(Today)')));
      assert.ok(pdf.data.includes(Buffer.from('100-year reference')));
      await page.locator('#export-format').selectOption('svg');
      const svg=await download('#export-image','.svg');
      assert.ok(svg.data.toString().startsWith('<svg'));
      assert.ok(!svg.data.includes(Buffer.from('#ff7979')));
      assert.ok(svg.data.includes(Buffer.from('100-year reference')));
      await page.locator('#export-today').check();
      const red=await download('#export-image','.svg');
      assert.ok(red.data.includes(Buffer.from('#ff7979')));
      await page.locator('#export-today').uncheck();
      await page.locator('#export-format').selectOption('png');
      const png=await download('#export-image','.png');
      assert.equal(png.data.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
      assert.ok(png.data.readUInt32BE(16)<=4096&&png.data.readUInt32BE(20)<=4096);
      await page.locator('#lang-ru').click();
      const ruPdf=await download('#export-pdf','.pdf');
      assert.ok(ruPdf.data.includes(Buffer.from('/ActualText <FEFF')));
      await page.locator('#export-format').selectOption('svg');
      const ruSvg=await download('#export-image','.svg');
      assert.ok(ruSvg.data.toString().includes('Зим осталось'));
      assert.ok(ruSvg.data.toString().includes('Дни твоей жизни'));
      await page.locator('#export-format').selectOption('png');
      const ruPng=await download('#export-image','.png');
      assert.equal(ruPng.data.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
      await page.locator('#lang-en').click();
      await page.locator('#benchmark-sex').selectOption('female');
      await page.locator('#benchmark-region').selectOption('eu');
      const saved=await download('#save','.html');
      assert.ok(saved.data.includes(Buffer.from('data-birth="2000-02-29"')));
      const offline=await context.newPage();
      offline.on('pageerror',error=>errors.push(String(error)));
      await offline.goto('file://'+saved.path);
      assert.equal(await offline.locator('[data-day]').count(),count);
      assert.equal(await offline.locator('#reference-age').inputValue(),'100');
      assert.equal(await offline.locator('#benchmark-sex').inputValue(),'female');
      assert.equal(await offline.locator('#benchmark-region').inputValue(),'eu');
      assert.equal(await offline.locator('#reference-label').textContent(),'100-year reference');
      assert.equal(await offline.locator('#export-today').isChecked(),false);
      await offline.close();
      for(const width of [320,390,768,1280]) {
        await page.setViewportSize({width,height:900});
        const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
        assert.equal(overflow,false,'horizontal overflow at '+width);
      }
      await page.emulateMedia({media:'print'});
      assert.equal(await page.locator('.day.today').evaluate(el=>getComputedStyle(el).backgroundColor),
        await page.locator('.day.future').first().evaluate(el=>getComputedStyle(el).backgroundColor));
      assert.equal(await page.locator('.legend-today').isVisible(),false);
      assert.equal(await bg(),'rgb(255, 255, 255)');
      await page.emulateMedia({media:'screen'});
      await page.locator('#open-export').click();
      if(process.env.SCREENSHOTS==='1') {
        const path=new URL('../qa/screenshots/',import.meta.url);
        await mkdir(fileURLToPath(path),{recursive:true});
        await page.locator('#theme-light').click();
        await page.screenshot({path:fileURLToPath(new URL(name+'-light.png',path))});
        await page.locator('#theme-dark').click();
        await page.screenshot({path:fileURLToPath(new URL(name+'-dark.png',path))});
      }
      assert.deepEqual(errors,[]);
      console.log(name+': passed');
      await context.close();
    } finally {await browser.close();}
  }
} finally {await new Promise(resolve=>server.close(resolve));}
