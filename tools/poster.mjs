import { chromium } from './pw.mjs';
import fs from 'fs';
const b = await chromium.launch({ channel: 'chrome' });
for (const [v, w, h] of [['cherries', 1024, 576], ['sea', 1280, 720]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  fs.writeFileSync('tools/_poster.html', `<body style="margin:0"><video id=v muted src="../assets/video/${v}.mp4" style="width:${w}px;height:${h}px;display:block"></video>`);
  await p.goto('file:///' + process.cwd().replace(/\\/g,'/') + '/tools/_poster.html');
  await p.evaluate(async () => { const x = document.getElementById('v'); if (x.readyState < 2) await new Promise(r => x.onloadeddata = r); x.currentTime = 0.05; await new Promise(r => x.onseeked = r); });
  await p.waitForTimeout(300);
  await p.screenshot({ path: `tools/_${v}.png` }); await p.close(); console.log(v);
}
fs.unlinkSync('tools/_poster.html');
await b.close();
