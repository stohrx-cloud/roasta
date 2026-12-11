import { chromium } from './pw.mjs';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.goto('file:///' + process.cwd().replace(/\\/g,'/') + '/index.html', { waitUntil: 'networkidle' });
await p.waitForTimeout(3500); // let the hint nudge finish
const name = () => p.textContent('[data-cn]');
console.log('start', await name());
const box = await p.locator('[data-counter]').boundingBox();
await p.mouse.move(box.x + box.width/2, box.y + box.height/2); await p.mouse.down();
for (let i = 1; i <= 10; i++) await p.mouse.move(box.x + box.width/2 - i*30, box.y + box.height/2);
await p.mouse.up(); await p.waitForTimeout(900);
console.log('after drag left 300px', await name());
await p.locator('[data-counter]').focus(); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(800);
console.log('after ArrowRight', await name());
await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(900);
console.log('after 2x ArrowLeft', await name());
// click a sibling
const cups = await p.$$('.cup img'); const bb = await cups[1].boundingBox(); await p.mouse.click(bb.x+bb.width/2, bb.y+bb.height/2); await p.waitForTimeout(900);
console.log('after click cup 1', await name());
// centred check: centre cup's centre vs counter centre
console.log(await p.evaluate(() => { const c=document.querySelector('[data-counter]'); const cur=document.querySelector('.cup[aria-current=true]'); const r=cur.getBoundingClientRect(), cr=c.getBoundingClientRect(); return 'offset from centre: ' + Math.round((r.left+r.width/2)-(cr.left+cr.width/2)); }));
// smoothness: sample transforms each frame during an arrow move
await p.evaluate(() => { window.__s=[]; const im=document.querySelectorAll('.cup img')[2]; let n=0; const f=()=>{ window.__s.push(im.getBoundingClientRect().left); if(++n<50) requestAnimationFrame(f); }; requestAnimationFrame(f); });
await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1000);
const s = await p.evaluate(() => window.__s); const d = s.slice(1).map((v,i)=>Math.round(v-s[i]));
console.log('per-frame px:', d.join(','));
console.log('errors:', errs.length ? errs : 'none');
await b.close();
