import { chromium } from './pw.mjs';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
await p.goto('file:///' + process.cwd().replace(/\\/g,'/') + '/index.html', { waitUntil: 'networkidle' });
const H = await p.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < H; y += 400) { await p.evaluate(y => scrollTo({top:y,behavior:'instant'}), y); await p.waitForTimeout(100); }
await p.waitForTimeout(1200);
console.log(H, await p.evaluate(() => [...document.querySelectorAll('h2,h3,p,img,a,li')].map(e => { const r = e.getBoundingClientRect(); return [e.tagName, (e.textContent||e.alt||'').trim().slice(0,30), Math.round(r.top+scrollY), Math.round(r.height), getComputedStyle(e).opacity]; }).filter(x => x[2] > 9700 && x[2] < 11800).map(x=>x.join(' | ')).join('\n')));
await b.close();
