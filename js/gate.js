/* =========================================================
   ZONE — age gate
   000 → 100% loader while a particle sphere forms,
   then "Are you 21 or older?". Asked on every new visit;
   only a reload of the same tab after a "yes" skips it.
   ========================================================= */
(function () {
  'use strict';
  const gate = document.getElementById('gate');
  if (!gate) return;
  const cv = document.getElementById('gateCv');
  const ctx = cv.getContext('2d');
  const countEl = document.getElementById('gateCount');
  const barEl = document.getElementById('gateBar');
  const lineEl = document.getElementById('gateLine');
  const yes = document.getElementById('gateYes');
  const no = document.getElementById('gateNo');
  const deny = document.getElementById('gateDeny');

  const KEY = 'zone21';
  const already = (() => { try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; } })();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let W = 0, H = 0, DPR = 1, mobile = false;
  function resize() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    mobile = W < 900;
    cv.width = W * DPR; cv.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  addEventListener('resize', resize); resize();

  /* ---------- Particles ---------- */
  const N = mobile ? 2600 : 6500;
  const RING = mobile ? 500 : 1100;
  const cols = ['242,106,33', '242,233,216', '46,107,216', '255,138,69', '91,143,240'];
  const P = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = golden * i;
    P.push({
      hx: Math.cos(th) * r, hy: y, hz: Math.sin(th) * r,   // home on unit sphere
      sx: (Math.random() - 0.5) * 6, sy: (Math.random() - 0.5) * 6, sz: (Math.random() - 0.5) * 6, // start (scattered)
      d: Math.random() * 0.55,                               // arrival delay
      c: cols[(Math.random() * cols.length) | 0],
      tw: Math.random() * Math.PI * 2,
      ox: 0, oy: 0,                                          // mouse swirl offset
      ring: false,
    });
  }
  for (let i = 0; i < RING; i++) {
    const a = (i / RING) * Math.PI * 2;
    P.push({ hx: Math.cos(a) * 1.42, hy: (Math.random() - 0.5) * 0.04, hz: Math.sin(a) * 1.42,
      sx: (Math.random() - 0.5) * 6, sy: (Math.random() - 0.5) * 6, sz: (Math.random() - 0.5) * 6,
      d: 0.3 + Math.random() * 0.5, c: i % 3 ? '242,106,33' : '242,233,216', tw: Math.random() * 6, ox: 0, oy: 0, ring: true });
  }

  let load = 0;            // 0..1 loader progress
  let spin = 0, spinV = 0.18, spinTarget = 0.18;
  let breathe = 0, burst = 0, bursting = false;
  let mx = -9999, my = -9999;
  let center = { x: 0, y: 0, R: 0 };
  let ready = false, done = false;

  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  addEventListener('pointerleave', () => { mx = my = -9999; });

  function layout() {
    if (mobile) center = { x: W / 2, y: H * (ready ? 0.27 : 0.42), R: Math.min(W, H) * 0.27 };
    else center = { x: W * (ready ? 0.7 : 0.5), y: H * 0.5, R: Math.min(W, H) * 0.3 };
  }
  let cx = W / 2, cy = H / 2;

  const ease = t => 1 - Math.pow(1 - t, 3);

  function draw(now) {
    if (done) return;
    requestAnimationFrame(draw);
    layout();
    cx += (center.x - cx) * 0.06; cy += (center.y - cy) * 0.06;
    const R = center.R * (1 + Math.sin(breathe) * 0.025) * (1 + burst * 4);
    breathe += 0.02;
    spinV += (spinTarget - spinV) * 0.04;
    spin += spinV * 0.016;

    ctx.clearRect(0, 0, W, H);
    // soft glow behind the sphere
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.9);
    g.addColorStop(0, `rgba(242,106,33,${0.18 * load * (1 - burst)})`);
    g.addColorStop(0.5, `rgba(46,107,216,${0.08 * load * (1 - burst)})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    const cs = Math.cos(spin), sn = Math.sin(spin);
    const tilt = 0.35, ct = Math.cos(tilt), st = Math.sin(tilt);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < P.length; i++) {
      const p = P[i];
      const k = ease(Math.min(1, Math.max(0, (load - p.d) / (1 - p.d + 1e-6)) * 1.0));
      // rotate home position
      let x = p.hx * cs - p.hz * sn, z = p.hx * sn + p.hz * cs, y = p.hy;
      if (p.ring) { const y2 = y * ct - z * st; z = y * st + z * ct; y = y2; }
      // fly in from scattered start
      x = p.sx + (x - p.sx) * k; y = p.sy + (y - p.sy) * k; z = p.sz + (z - p.sz) * k;
      const persp = 3 / (3 + z);
      let px = cx + x * R * persp, py = cy + y * R * persp;
      // mouse swirl
      const dx = px - mx, dy = py - my, d2 = dx * dx + dy * dy;
      if (d2 < 14000) {
        const f = (1 - d2 / 14000) * 26;
        p.ox += (-dy / 120) * f * 0.12 + (dx / 120) * f * 0.05;
        p.oy += (dx / 120) * f * 0.12 + (dy / 120) * f * 0.05;
      }
      p.ox *= 0.92; p.oy *= 0.92;
      px += p.ox; py += p.oy;
      const depth = (z + 1.5) / 3;
      const tw = 0.55 + Math.sin(now * 0.003 + p.tw) * 0.45;
      const a = Math.max(0, (0.25 + (1 - depth) * 0.75) * tw * (0.25 + k * 0.75) * (1 - burst));
      const s = (p.ring ? 1.1 : 1.5) * persp * (mobile ? 1.1 : 1.25) * (1 + burst * 3);
      ctx.fillStyle = `rgba(${p.c},${a.toFixed(3)})`;
      ctx.fillRect(px - s / 2, py - s / 2, s, s);
    }
    ctx.globalCompositeOperation = 'source-over';
    if (bursting) burst = Math.min(1, burst + 0.025);
  }
  requestAnimationFrame(draw);

  /* ---------- Loader 000 → 100 ---------- */
  const DUR = already ? 1400 : (reduce ? 800 : 3400);
  const t0 = performance.now();
  (function tick(now) {
    const k = Math.min(1, (now - t0) / DUR);
    load = 1 - Math.pow(1 - k, 2.2);
    const n = Math.round(load * 100);
    countEl.textContent = String(n).padStart(3, '0');
    barEl.style.width = n + '%';
    if (k < 1) requestAnimationFrame(tick);
    else setTimeout(already ? enter : showQuestion, 260);
  })(t0);

  /* ---------- Question ---------- */
  const lines = [
    'Good things grow slowly.',
    'Rooted in nature. Raised in the Zone.',
    'Tune out. Zone in.',
    'Small batch. Big feeling.',
    'Breathe easy — you’re in good hands.',
  ];
  let li = 0, rotTimer;
  function rotate() {
    li = (li + 1) % lines.length;
    if (window.gsap) {
      gsap.to(lineEl, { yPercent: -110, opacity: 0, duration: .45, ease: 'power2.in', onComplete() {
        lineEl.textContent = lines[li];
        gsap.fromTo(lineEl, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .6, ease: 'power3.out' });
      } });
    } else lineEl.textContent = lines[li];
  }

  function showQuestion() {
    ready = true;
    gate.classList.add('is-ready');
    if (window.gsap) {
      gsap.fromTo('.gate__panel > *:not(.gate__title):not(.gate__deny)', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .9, stagger: .07, ease: 'power3.out', delay: .25 });
      gsap.to('.gate__title .ln > span', { y: 0, duration: 1.1, stagger: .12, ease: 'expo.out', delay: .15 });
    } else {
      document.querySelectorAll('.gate__title .ln > span').forEach(s => (s.style.transform = 'none'));
    }
    rotTimer = setInterval(rotate, 2600);
    setTimeout(() => yes.focus({ preventScroll: true }), 900);
  }

  yes.addEventListener('mouseenter', () => (spinTarget = 1.1));
  yes.addEventListener('mouseleave', () => (spinTarget = 0.18));
  no.addEventListener('mouseenter', () => (spinTarget = -0.7));
  no.addEventListener('mouseleave', () => (spinTarget = 0.18));

  no.addEventListener('click', () => {
    deny.hidden = false;
    spinTarget = -0.5;
    if (window.gsap) gsap.fromTo(deny, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: 'power3.out' });
  });

  yes.addEventListener('click', () => {
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
    enter();
  });

  function enter() {
    if (bursting) return;
    clearInterval(rotTimer);
    bursting = true; spinTarget = 3;
    const finish = () => {
      done = true;
      gate.classList.add('is-gone');
      document.body.classList.remove('is-locked');
      window.dispatchEvent(new Event('zone:enter'));
    };
    if (window.ZScene) window.ZScene.playIntro();
    if (window.gsap && !reduce) {
      gsap.to('.gate__panel, .gate__top, .gate__hint, .gate__loader', { opacity: 0, y: -20, duration: .5, ease: 'power2.in' });
      gsap.fromTo(gate, { clipPath: 'circle(150% at 50% 50%)' }, { clipPath: 'circle(0% at 50% 50%)', duration: 1.15, delay: .45, ease: 'expo.inOut', onComplete: finish });
    } else finish();
  }
})();
