/* Roasta concept: the counter, open-now, menu photo, drag rows, reveals */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- open now (Toronto time) ---------- */
  const HOURS = { 0: [9.25, 21.5], 1: [8.25, 21.5], 2: [8.25, 21.5], 3: [8.25, 21.5], 4: [8.25, 21.5], 5: [8.25, 22.5], 6: [9.25, 22.5] };
  const fmt = h => {
    const hh = Math.floor(h), mm = Math.round((h - hh) * 60);
    const ap = hh >= 12 ? 'pm' : 'am', h12 = ((hh + 11) % 12) + 1;
    return h12 + (mm ? ':' + String(mm).padStart(2, '0') : '') + ' ' + ap;
  };
  try {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    const get = t => parts.find(p => p.type === t).value;
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday').slice(0, 3));
    const now = +get('hour') + +get('minute') / 60;
    const [o, c] = HOURS[day];
    let msg;
    if (now >= o && now < c) msg = '<b>Open now</b> until ' + fmt(c) + ' tonight';
    else if (now < o) msg = '<b>Opens today</b> at ' + fmt(o);
    else msg = '<b>Closed now.</b> Opens tomorrow at ' + fmt(HOURS[(day + 1) % 7][0]);
    document.querySelectorAll('[data-open]').forEach(el => (el.innerHTML = msg));
    document.querySelectorAll('.hours tr').forEach(tr => {
      if (tr.dataset.days.split(',').map(Number).includes(day)) tr.classList.add('today');
    });
  } catch (e) { /* static text stays */ }

  /* ---------- drag-to-scroll for mouse ---------- */
  function dragScroll(el, onEnd) {
    let x0 = 0, s0 = 0, down = false, moved = 0;
    el.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = 0; x0 = e.clientX; s0 = el.scrollLeft;
      el.classList.add('dragging');
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', e => {
      if (!down) return;
      moved = Math.max(moved, Math.abs(e.clientX - x0));
      el.scrollLeft = s0 - (e.clientX - x0);
    });
    const up = e => {
      if (!down) return;
      down = false;
      // keep the position, then let snapping take over smoothly
      const keep = el.scrollLeft;
      el.classList.remove('dragging');
      el.scrollLeft = keep;
      onEnd && onEnd(moved, e);
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    return () => moved;
  }

  /* ---------- the counter (hero line-up) ---------- */
  const counter = document.querySelector('[data-counter]');
  if (counter) {
    const cups = [...counter.querySelectorAll('.cup')];
    const imgs = cups.map(c => c.querySelector('img'));
    const nameBox = document.querySelector('.cup-name');
    const cn = document.querySelector('[data-cn]'), cf = document.querySelector('[data-cf]');
    let current = -1, raf = 0, target = null, settle = 0;

    const layout = () => {
      raf = 0;
      const mid = counter.scrollLeft + counter.clientWidth / 2;
      const slot = cups[0].offsetWidth;
      let best = 0, bestD = 1e9;
      cups.forEach((c, i) => {
        const center = c.offsetLeft + slot / 2;
        const d = (center - mid) / slot;           // slots from centre, signed
        const a = Math.min(Math.abs(d), 3.2);
        if (Math.abs(d) < bestD) { bestD = Math.abs(d); best = i; }
        const scale = Math.pow(0.72, a);
        const lift = a * a * 1.4;                    // gentle arc: further = lower
        // pull neighbours in so the line-up overlaps a little, like cups on a bar
        const pull = -Math.sign(d) * Math.min(a, 2.6) * slot * 0.06;
        imgs[i].style.transform = `translate(${pull}px, ${lift}vh) scale(${scale})`;
        imgs[i].style.filter = `brightness(${(1 - Math.min(a, 3) * 0.17).toFixed(3)})`;
        // only whole cups: anything that would meet the edge fades out
        imgs[i].style.opacity = a > 2.35 ? '0' : a > 1.9 ? String(((2.35 - a) / 0.45).toFixed(2)) : '1';
        c.style.zIndex = String(10 - Math.round(a * 2));
      });
      cups.forEach((c, i) => c.setAttribute('aria-current', i === best ? 'true' : 'false'));
      if (best !== current) {
        current = best;
        cn.textContent = cups[best].dataset.name;
        cf.textContent = cups[best].dataset.fact;
        if (!reduce) { nameBox.classList.remove('swap'); void nameBox.offsetWidth; nameBox.classList.add('swap'); }
      }
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(layout); };
    counter.addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', () => { go(current, true); queue(); });

    const go = (i, instant) => {
      i = Math.max(0, Math.min(cups.length - 1, i));
      target = i; clearTimeout(settle); settle = setTimeout(() => (target = null), 700);
      const left = cups[i].offsetLeft + cups[i].offsetWidth / 2 - counter.clientWidth / 2;
      counter.scrollTo({ left, behavior: instant || reduce ? 'auto' : 'smooth' });
    };
    const start = cups.findIndex(c => c.hasAttribute('data-start'));
    go(start < 0 ? 0 : start, true);
    layout();

    counter.addEventListener('keydown', e => {
      const from = target ?? current;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(from + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(from - 1); }
    });
    // a drag settles on the nearest cup; a tap on a cup brings that cup forward
    const hit = (x, y) => imgs.findIndex(im => { const r = im.getBoundingClientRect(); return im.style.opacity !== '0' && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
    dragScroll(counter, (m, e) => {
      if (m > 6) return go(current);
      const i = hit(e.clientX, e.clientY);
      if (i >= 0 && i !== current) go(i);
    });
    counter.addEventListener('click', e => {        // touch and pen taps (mouse handled above)
      if (e.pointerType === 'mouse' || e.detail === 0) return;
      const i = hit(e.clientX, e.clientY);
      if (i >= 0 && i !== current) go(i);
    });

    // a quiet hint on first view: the counter turns once to show it moves
    if (!reduce && start > 0) {
      setTimeout(() => { if (current === start) { go(start + 1); setTimeout(() => go(start), 900); } }, 1600);
    }
  }

  /* ---------- other drag rows ---------- */
  document.querySelectorAll('[data-drag]').forEach(el => {
    if (getComputedStyle(el).overflowX !== 'visible') dragScroll(el);
  });

  /* ---------- menu photo follows the category ---------- */
  const cats = [...document.querySelectorAll('.cat')];
  const photos = [...document.querySelectorAll('.menu-photo img')];
  if (cats.length && photos.length) {
    let active = 'coffee';
    const pick = () => {
      const line = innerHeight * 0.5;
      let id = cats[0].dataset.cat;
      for (const c of cats) if (c.getBoundingClientRect().top < line) id = c.dataset.cat;
      if (id !== active) {
        active = id;
        photos.forEach(p => p.classList.toggle('on', p.dataset.for === id));
      }
    };
    addEventListener('scroll', () => requestAnimationFrame(pick), { passive: true });
    pick();
    // warm the next photos once the menu is near
    const near = new IntersectionObserver(es => {
      if (es.some(e => e.isIntersecting)) { photos.forEach(p => (p.loading = 'eager')); near.disconnect(); }
    }, { rootMargin: '600px' });
    near.observe(document.querySelector('.menu'));
  }

  /* ---------- videos play only when on screen ---------- */
  const vids = document.querySelectorAll('video');
  const vio = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && !reduce) e.target.play().catch(() => {}); else e.target.pause();
  }), { threshold: 0.2 });
  vids.forEach(v => { v.removeAttribute('autoplay'); v.pause(); vio.observe(v); });

  /* ---------- reveals: parts of each section, staggered ---------- */
  const groups = new Map();
  document.querySelectorAll('.rv').forEach(el => {
    const sec = el.closest('section,header') || document.body;
    if (!groups.has(sec)) groups.set(sec, []);
    groups.get(sec).push(el);
  });
  groups.forEach(list => list.forEach((el, i) => (el.style.transitionDelay = Math.min(i % 6, 5) * 80 + 'ms')));
  const io = new IntersectionObserver(es => {
    const hits = es.filter(e => e.isIntersecting);
    const jump = hits.length > 8;            // a jump or a very tall window: show at once
    hits.forEach(e => { if (jump) e.target.classList.add('now'); e.target.classList.add('in'); io.unobserve(e.target); });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv').forEach(el => io.observe(el));
  // safety: nothing stays hidden
  setTimeout(() => document.querySelectorAll('.rv:not(.in)').forEach(el => {
    if (el.getBoundingClientRect().top < innerHeight) el.classList.add('in');
  }), 2500);
})();
