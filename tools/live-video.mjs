import { chromium } from './pw.mjs';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport:{width:1440,height:900} });
await p.goto('https://stohrx-cloud.github.io/roasta/', { waitUntil:'networkidle' });
await p.evaluate(()=>document.getElementById('story').scrollIntoView({behavior:'instant'}));
await p.waitForTimeout(4000);
console.log(await p.evaluate(()=>[...document.querySelectorAll('video')].map(v=>v.src.split('/').pop()+' t='+v.currentTime.toFixed(2)+' paused='+v.paused+' ready='+v.readyState).join('\n')));
await b.close();
