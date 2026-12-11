import { chromium } from './pw.mjs';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
await p.goto('file:///' + process.cwd().replace(/\\/g,'/') + '/index.html', { waitUntil: 'networkidle' });
const H = await p.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < H; y += 400) { await p.evaluate(y => scrollTo({top:y,behavior:'instant'}), y); await p.waitForTimeout(120); }
await p.waitForTimeout(1200);
console.log(await p.evaluate(() => [...document.querySelectorAll('.rv:not(.in)')].map(e => e.className + ' | ' + (e.textContent||'').trim().slice(0,40) + ' | top ' + Math.round(e.getBoundingClientRect().top+scrollY) + ' h ' + Math.round(e.offsetHeight)).join('\n') || 'all revealed'));
await b.close();
