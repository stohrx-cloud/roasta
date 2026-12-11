import { chromium } from './pw.mjs';
const b = await chromium.launch({ channel: 'chrome' });
for (const [w,h,d,n] of [[1440,900,1,'live-desk'],[390,844,2,'live-phone']]) {
  const p = await b.newPage({ viewport:{width:w,height:h}, deviceScaleFactor:d });
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('requestfailed',r=>errs.push('failed '+r.url()));
  await p.goto('https://stohrx-cloud.github.io/roasta/', { waitUntil:'networkidle' }); await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(1500);
  const font = await p.evaluate(()=>document.fonts.check('300 40px Sentient'));
  await p.screenshot({ path:`shots/${n}.jpg`, type:'jpeg', quality:80 });
  console.log(n, 'font', font, 'errors', errs.length?errs:'none');
  await p.close();
}
await b.close();
