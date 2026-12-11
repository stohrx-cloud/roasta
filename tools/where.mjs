import { chromium } from './pw.mjs';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: +(process.argv[2]||1440), height: +(process.argv[3]||900) } });
await p.goto('file:///' + process.cwd().replace(/\\/g,'/') + '/index.html', { waitUntil: 'networkidle' });
console.log(await p.evaluate(() => [...document.querySelectorAll('header.hero, main > section, footer')].map(s => s.className.split(' ')[0] + ' ' + Math.round(s.getBoundingClientRect().top + scrollY) + '-' + Math.round(s.getBoundingClientRect().bottom + scrollY)).join('\n')));
await b.close();
