/* =========================================================
   ZONE — floating strains library
   Keep the original strain names, types and photo assets.
   ========================================================= */
(function () {
  'use strict';
  const grid = document.getElementById('libGrid');
  if (!grid) return;

  const STRAINS = [
    { name: 'Cadillac Rainbows', type: 'indica', img: 'cadillac-rainbows' },
    { name: 'Glitter Bomb', type: 'indica', img: 'glitter-bomb' },
    { name: 'Governmint Oasis', type: 'indica', img: 'governmint-oasis' },
    { name: 'Triangle Kush', type: 'indica', img: 'triangle-kush' },
    { name: 'Citral Glue', type: 'sativa', img: 'citral-glue' },
    { name: 'Devi 11 #1', type: 'sativa', img: 'devi-11-1' },
    { name: 'HiFi 4G #9', type: 'sativa', img: 'hifi-4g-9' },
    { name: 'Soleil', type: 'sativa', img: 'soleil' },
    { name: 'Blockberry', type: 'hybrid', img: 'blockberry' },
    { name: 'CAP Junky', type: 'hybrid', img: 'cap-junky' },
    { name: 'Purple OG', type: 'hybrid', img: 'purple-og' },
    { name: 'Super Boof Cherry', type: 'hybrid', img: 'super-boof-cherry' },
  ];
  const LABEL = { indica: 'Indica', sativa: 'Sativa', hybrid: 'Hybrid' };
  const count = document.getElementById('libCount');
  const buttons = [...document.querySelectorAll('.lib__group[data-key="type"] button')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const section = grid.closest('#strains');
  const style = document.createElement('style');
  style.textContent = `
    #strains.lib--floating { overflow: hidden; padding-top: clamp(48px, 6vw, 85px); padding-bottom: clamp(44px, 5vw, 70px); }
    #strains.lib--floating .lib__head { margin-bottom: 25px; }
    #strains.lib--floating .lib__filters { margin-bottom: 0; }
    #strains #libGrid.zone-deck {
      display:block; position:relative; height:clamp(310px, 35vw, 410px); margin:0;
      overflow:hidden; perspective:1100px; isolation:isolate; touch-action:pan-y;
      --step:clamp(205px, 28vw, 390px); --mx:0px; --my:0px; --yaw:0deg;
    }
    #strains .zone-deck::before {
      content:""; position:absolute; width:min(75%, 900px); aspect-ratio:1;
      top:50%; left:50%; transform:translate(-50%,-50%); pointer-events:none;
      background:radial-gradient(ellipse,rgba(84,114,160,.11) 0%,transparent 66%);
    }
    #strains #libGrid .strain.zone-slide {
      position:absolute; display:flex; flex-direction:column; top:50%; left:50%;
      width:min(37%, 420px); max-width:420px; margin:0; z-index:1;
      --slot-x:0px; --slot-y:0px; --size:.62; --turn:0deg; --light: .7;
      transform:translate3d(calc(-50% + var(--slot-x) + var(--mx)),calc(-50% + var(--slot-y) + var(--my)),0)
        rotateY(calc(var(--turn) + var(--yaw))) scale(var(--size));
      transform-origin:center; opacity:0; visibility:hidden; pointer-events:none;
      filter:brightness(var(--light)); box-shadow:0 16px 36px #0004;
      transition:transform .7s cubic-bezier(.2,.85,.25,1), opacity .55s ease,
        filter .6s ease, border-color .4s ease, box-shadow .4s ease, visibility .55s;
      will-change:transform,opacity;
    }
    #strains #libGrid .zone-slide[data-slot="prev"] {
      --slot-x:calc(-1 * var(--step)); --slot-y:12px; --size:.76; --turn:13deg; --light:.83;
      z-index:2; opacity:.85; visibility:visible; pointer-events:auto; cursor:pointer;
    }
    #strains #libGrid .zone-slide[data-slot="next"] {
      --slot-x:var(--step); --slot-y:12px; --size:.76; --turn:-13deg; --light:.83;
      z-index:2; opacity:.85; visibility:visible; pointer-events:auto; cursor:pointer;
    }
    #strains #libGrid .zone-slide[data-slot="active"] {
      --size:1; --light:1; z-index:4; opacity:1; visibility:visible;
      pointer-events:auto; border-color:#f2e9d85c; box-shadow:0 22px 55px #0008;
    }
    #strains #libGrid .zone-slide[data-slot="far-left"] { --slot-x:calc(-2 * var(--step)); --turn:18deg; }
    #strains #libGrid .zone-slide[data-slot="far-right"] { --slot-x:calc(2 * var(--step)); --turn:-18deg; }
    #strains #libGrid .zone-slide[data-slot="prev"]:hover,
    #strains #libGrid .zone-slide[data-slot="next"]:hover { --light:1; border-color:#f2e9d875; }
    /* Continuous constant-speed travel keeps the original coverflow. */
    #strains #libGrid.zone-deck--auto .zone-slide {
      --slot-x:calc(var(--step) * var(--flow-distance,0));
      --slot-y:calc(12px * min(1,var(--flow-abs,0)));
      --size:max(.62,calc(1 - .24 * var(--flow-abs,0)));
      --turn:calc(-13deg * var(--flow-distance,0));
      --light:max(.7,calc(1 - .17 * var(--flow-abs,0)));
      opacity:clamp(0,calc(1 - .15 * var(--flow-abs,0) - .9 * max(0,var(--flow-abs,0) - 1)),1);
      z-index:var(--flow-z,1); visibility:var(--flow-vis,hidden); pointer-events:none;
      transition:none; border-color:#f2e9d83b; box-shadow:0 18px 44px #0006;
    }
    #strains .zone-slide .strain__img { aspect-ratio:3/2; height:auto; width:100%; }
    #strains .zone-slide .strain__img img { width:100%; height:100%; object-fit:cover; display:block; }
    #strains .zone-slide .strain__body { min-height:91px; padding:13px 18px 17px; }
    #strains .zone-slide .strain__body h3 { font-size:clamp(17px, 2vw, 27px); line-height:1.12; }
    @keyframes zone-breathe { 0% { translate:-8px 5px; } 50% { translate:0 -6px; } 100% { translate:8px 5px; } }
    #strains .zone-deck.zone-motion-on .zone-slide { animation:zone-breathe 4.8s ease-in-out infinite alternate; animation-delay:calc(var(--i) * -.71s); }
    #strains .zone-deck--tracking .zone-slide { transition:transform .33s cubic-bezier(.2,.8,.25,1), opacity .55s ease, filter .6s ease, border-color .4s, box-shadow .4s, visibility .55s; }
    #strains .zone-controls {
      display:flex; align-items:center; justify-content:center; gap:clamp(7px,1.4vw,16px);
      position:relative; flex-wrap:wrap; margin:2px auto 0;
    }
    #strains .zone-controls button { font:inherit; color:inherit; cursor:pointer; }
    #strains .zone-control {
      display:grid; place-items:center; width:46px; height:46px; flex:0 0 46px;
      border:1px solid rgba(242,233,216,.26); background:#f2e9d80b; border-radius:50%;
      transition:background .2s,border-color .2s; padding:0;
    }
    #strains .zone-control:hover { background:#f2e9d81a; border-color:#f2e9d8a0; }
    #strains .zone-control svg { width:19px; height:19px; fill:none; stroke:currentColor; stroke-width:1.7; stroke-linecap:round; stroke-linejoin:round; }
    #strains .zone-dots { display:flex; align-items:center; gap:0; justify-content:center; }
    #strains .zone-dot { position:relative; display:grid; place-items:center; width:18px; min-width:18px; height:38px; border:0; padding:0; background:none; }
    #strains .zone-dot::after { content:""; width:6px; height:6px; border-radius:9px; background:#f2e9d84d; transition:width .3s ease, background .3s ease; }
    #strains .zone-dot[aria-current="true"]::after { width:14px; background:#f2e9d8; }
    #strains .zone-dot:hover::after { background:#f2e9d8; }
    #strains .zone-control:focus-visible,#strains .zone-dot:focus-visible,#strains .zone-deck:focus-visible,#strains .zone-slide:focus-visible { outline:2px solid #f2e9d8; outline-offset:3px; }
    #strains .zone-counter { color:#f2e9d8b3; font-size:12px; font-variant-numeric:tabular-nums; white-space:nowrap; }
    #strains .zone-motion { font-size:14px; width:40px; height:40px; flex-basis:40px; }
    #strains .zone-hint { margin:11px 0 0; text-align:center; font-size:11px; letter-spacing:.08em; color:#f2e9d88c; }
    #strains .zone-sr { position:absolute; width:1px; height:1px; padding:0; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
    @media (max-width: 900px) {
      #strains #libGrid.zone-deck { --step:clamp(165px,33vw,260px); height:clamp(300px,43vw,370px); }
      #strains #libGrid .strain.zone-slide { width:min(49%, 365px); }
    }
    @media (max-width: 600px) {
      #strains #libGrid.zone-deck { --step:87%; height:clamp(260px,74vw,330px); margin-inline:-12px; }
      #strains #libGrid .strain.zone-slide { width:min(66%, 310px); border-radius:17px; }
      #strains #libGrid .zone-slide[data-slot="prev"],#strains #libGrid .zone-slide[data-slot="next"] { --size:.75; --slot-y:5px; }
      #strains .zone-slide .strain__body { min-height:80px; padding:11px 12px 13px; }
      #strains .zone-slide .strain__body h3 { font-size:clamp(15px,4vw,21px); }
      #strains .zone-controls { gap:6px; }
      #strains .zone-control { width:42px; height:42px; flex-basis:42px; }
      #strains .zone-dot { width:12px; min-width:12px; height:32px; }
      #strains .zone-dot[aria-current="true"]::after { width:10px; }
      #strains .zone-counter { min-width:42px; text-align:center; }
      #strains .zone-hint { margin-top:6px; }
    }
    @media (prefers-reduced-motion:reduce) {
      #strains #libGrid .zone-slide, #strains .zone-dot::after { transition:none!important; animation:none!important; }
      #strains #libGrid.zone-deck { --mx:0px!important; --my:0px!important; --yaw:0deg!important; }
    }
  `;
  document.head.append(style);
  section.classList.add('lib--floating');
  grid.classList.add('zone-deck');
  grid.setAttribute('role', 'region');
  grid.setAttribute('aria-label', 'Strain gallery');
  grid.setAttribute('aria-roledescription', 'carousel');
  grid.tabIndex = 0;
  const controls = document.createElement('div');
  controls.className = 'zone-controls';
  controls.innerHTML = `
    <button type="button" class="zone-control zone-prev" aria-label="Previous strain"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M19 12H5m7-7-7 7 7 7"/></svg></button>
    <div class="zone-dots" role="group" aria-label="Select strain"></div>
    <button type="button" class="zone-control zone-next" aria-label="Next strain"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14m-7-7 7 7-7 7"/></svg></button>
    <span class="zone-counter" aria-hidden="true"></span>
    <button type="button" class="zone-control zone-motion" aria-label="Pause gallery motion" title="Pause gallery motion">Ⅱ</button>
    <span class="zone-sr" role="status" aria-live="polite"></span>`;
  grid.after(controls);
  const hint = document.createElement('p');
  hint.className = 'zone-hint';
  hint.textContent = finePointer.matches ? 'Move your cursor · Drag or use arrows' : 'Swipe left or right · Use arrows';
  controls.after(hint);
  const prev = controls.querySelector('.zone-prev');
  const next = controls.querySelector('.zone-next');
  const dots = controls.querySelector('.zone-dots');
  const counter = controls.querySelector('.zone-counter');
  const motion = controls.querySelector('.zone-motion');
  const status = controls.querySelector('.zone-sr');
  let type = 'all', list = [], cards = [], current = 0;
  let playing = !reduced.matches, hovering = false, focused = false, onscreen = false;
  let edgeTimer = 0, edge = 0, edgeUsed = false, drag = null, blockClick = false;
  let pointerFrame = 0, mx = 0, my = 0, yaw = 0;
  const esc = v => String(v).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  const card = (s, i) => `
    <article class="strain strain--photo t-${s.type}-b zone-slide" data-index="${i}" style="--i:${i}" role="group" aria-roledescription="slide" aria-label="${esc(s.name)}">
      <div class="strain__img"><img src="assets/strain-${esc(s.img)}.jpg" alt="${esc(s.name)} cannabis flower" loading="lazy" draggable="false" width="640" height="427"></div>
      <div class="strain__body"><span class="strain__type t-${s.type}">${LABEL[s.type]}</span><h3>${esc(s.name)}</h3></div>
    </article>`;
  const wrap = (i, n) => (i % n + n) % n;
  function clearEdge() { clearTimeout(edgeTimer); edgeTimer = 0; edge = 0; edgeUsed = false; }
  // Move at a constant physical speed, not a series of timed stops.
  // Right-to-left motion at 110 CSS px/s on desktop and 98 px/s on narrower screens.
  let autoFrame = 0, autoLast = 0, autoPosition = 0, autoStep = 390, autoSpeed = 110;
  function measureStep() {
    const width = window.innerWidth;
    autoStep = width <= 600 ? Math.max(1,(cards[0]?.offsetWidth || 240) * .87)
      : width <= 900 ? Math.min(260,Math.max(165,width * .33))
      : Math.min(390,Math.max(205,width * .28));
    autoSpeed = width <= 640 ? 98 : 110;
  }
  function drawFlow() {
    const n = list.length;
    if (!n) return;
    const nearest = wrap(Math.round(autoPosition),n);
    if (nearest !== current) { current = nearest; update(false); }
    cards.forEach((el,i) => {
      const d = wrap(i - autoPosition + n / 2,n) - n / 2;
      const a = Math.abs(d);
      if (a >= 1.95) {
        if (el.style.getPropertyValue('--flow-vis') !== 'hidden') el.style.setProperty('--flow-vis','hidden');
        return;
      }
      el.style.setProperty('--flow-vis','visible');
      el.style.setProperty('--flow-distance',d.toFixed(4));
      el.style.setProperty('--flow-abs',a.toFixed(4));
      el.style.setProperty('--flow-z',String(100-Math.round(a*40)));
    });
  }
  function tickFlow(t) {
    const dt = autoLast ? Math.min(100,t - autoLast) : 0;
    autoLast = t;
    autoPosition = wrap(autoPosition + autoSpeed * dt / (1000 * autoStep),list.length);
    drawFlow();
    autoFrame = requestAnimationFrame(tickFlow);
  }
  function startFlow() {
    if (autoFrame || list.length < 2) return;
    autoPosition = current; autoLast = 0;
    measureStep(); drawFlow();
    grid.classList.add('zone-deck--auto');
    autoFrame = requestAnimationFrame(tickFlow);
  }
  function stopFlow(snap = true) {
    if (!autoFrame && !grid.classList.contains('zone-deck--auto')) return;
    cancelAnimationFrame(autoFrame); autoFrame = autoLast = 0;
    grid.classList.remove('zone-deck--auto');
    if (snap && list.length) { current = wrap(Math.round(autoPosition),list.length); update(false); }
  }
  function syncMotion() {
    motion.textContent = playing ? 'Ⅱ' : '▶';
    motion.setAttribute('aria-label', playing ? 'Pause gallery motion' : 'Play gallery motion');
    motion.title = motion.getAttribute('aria-label');
    motion.setAttribute('aria-pressed', String(!playing));
    grid.classList.toggle('zone-motion-on', playing && onscreen && !document.hidden && !reduced.matches);
    if (playing && !hovering && !focused && !drag && onscreen && !document.hidden && !reduced.matches && list.length > 1) startFlow();
    else stopFlow();
  }
  function update(announce) {
    const n = list.length;
    if (!n) return;
    cards.forEach((el, i) => {
      const d = wrap(i - current, n);
      const slot = d === 0 ? 'active' : d === 1 ? 'next' : d === n - 1 ? 'prev' : d <= n / 2 ? 'far-right' : 'far-left';
      el.dataset.slot = slot;
      const visible = slot === 'active' || slot === 'prev' || slot === 'next';
      el.setAttribute('aria-hidden', String(!visible));
      el.tabIndex = -1;
      el.setAttribute('aria-current', slot === 'active' ? 'true' : 'false');
    });
    [...dots.children].forEach((el, i) => el.setAttribute('aria-current', String(i === current)));
    counter.textContent = String(current + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
    if (announce) status.textContent = list[current].name + ', ' + (current + 1) + ' of ' + n;
  }
  function select(i, manual) {
    if (!list.length) return;
    stopFlow(false);
    current = wrap(i, list.length);
    update(manual);
    if (manual) syncMotion();
  }
  function move(dir, manual = true) { select(current + dir, manual); }
  function render() {
    stopFlow(false);
    clearEdge();
    list = STRAINS.filter(s => type === 'all' || s.type === type);
    current = 0;
    grid.innerHTML = list.map(card).join('');
    cards = [...grid.children];
    dots.innerHTML = list.map((s,i) => '<button type="button" class="zone-dot" data-index="' + i + '" aria-label="Show ' + esc(s.name) + '"></button>').join('');
    if (count) count.textContent = list.length + (list.length === 1 ? ' strain' : ' strains');
    buttons.forEach(b => { const on = b.dataset.v === type; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    prev.disabled = next.disabled = list.length < 2;
    update(false);
    syncMotion();
  }
  buttons.forEach(b => b.addEventListener('click', () => { type = b.dataset.v; render(); }));
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  dots.addEventListener('click', e => { const b = e.target.closest('button[data-index]'); if (b) select(Number(b.dataset.index), true); });
  motion.addEventListener('click', () => { playing = !playing; clearEdge(); if (!playing) resetTilt(); syncMotion(); });
  grid.addEventListener('click', e => {
    if (blockClick) return;
    const el = e.target.closest('.zone-slide');
    if (el && el.dataset.slot !== 'active') select(Number(el.dataset.index), true);
  });
  grid.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); move(e.key === 'ArrowLeft' ? -1 : 1); }
    if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); select(e.key === 'Home' ? 0 : list.length - 1, true); }
  });
  function resetTilt() {
    grid.classList.remove('zone-deck--tracking');
    grid.style.setProperty('--mx','0px'); grid.style.setProperty('--my','0px'); grid.style.setProperty('--yaw','0deg');
    cancelAnimationFrame(pointerFrame); pointerFrame = 0; mx = my = yaw = 0;
  }
  grid.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hovering = true; syncMotion(); } });
  grid.addEventListener('pointerleave', () => { hovering = false; clearEdge(); resetTilt(); syncMotion(); });
  grid.addEventListener('pointermove', e => {
    if (drag && e.pointerId === drag.id) return;
    if (e.pointerType !== 'mouse' || !finePointer.matches || reduced.matches || !playing) return;
    const rect = grid.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, (e.clientX - rect.left) / rect.width * 2 - 1));
    const y = Math.max(-1, Math.min(1, (e.clientY - rect.top) / rect.height * 2 - 1));
    mx = x * -22; my = y * 10; yaw = x * 4;
    if (!pointerFrame) pointerFrame = requestAnimationFrame(() => {
      grid.classList.add('zone-deck--tracking');
      grid.style.setProperty('--mx', mx.toFixed(1) + 'px');
      grid.style.setProperty('--my', my.toFixed(1) + 'px');
      grid.style.setProperty('--yaw', yaw.toFixed(1) + 'deg');
      pointerFrame = 0;
    });
    const newEdge = x < -.70 ? -1 : x > .70 ? 1 : 0;
    if (newEdge !== edge) { clearEdge(); edge = newEdge; }
    if (edge && !edgeUsed && !edgeTimer) {
      edgeTimer = setTimeout(() => { edgeUsed = true; edgeTimer = 0; if (!drag) move(edge, true); }, 600);
    }
  });
  grid.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    drag = { id:e.pointerId, x:e.clientX, y:e.clientY };
    clearEdge();
    syncMotion();
    grid.setPointerCapture(e.pointerId);
  });
  grid.addEventListener('pointerup', e => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag = null;
    if (grid.hasPointerCapture(e.pointerId)) grid.releasePointerCapture(e.pointerId);
    if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      blockClick = true; move(dx > 0 ? -1 : 1); setTimeout(() => { blockClick = false; }, 100);
    } else if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
      const el = document.elementFromPoint(e.clientX,e.clientY)?.closest('.zone-slide');
      if (el && el.dataset.slot !== 'active') { blockClick = true; select(Number(el.dataset.index),true); setTimeout(() => { blockClick = false; }, 100); }
    }
    syncMotion();
  });
  grid.addEventListener('pointercancel', () => { drag = null; clearEdge(); resetTilt(); syncMotion(); });
  grid.addEventListener('lostpointercapture', () => { if (drag) { drag = null; syncMotion(); } });
  section.addEventListener('focusin', () => { focused = true; syncMotion(); });
  section.addEventListener('focusout', e => { if (!section.contains(e.relatedTarget)) { focused = false; syncMotion(); } });
  document.addEventListener('visibilitychange', syncMotion);
  window.addEventListener('resize', measureStep, {passive:true});
  reduced.addEventListener('change', () => { if (reduced.matches) { playing = false; resetTilt(); } syncMotion(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { onscreen = entries[0].isIntersecting; syncMotion(); }, { threshold:.35 }).observe(grid);
  } else { onscreen = true; }
  render();
  if (window.ScrollTrigger) requestAnimationFrame(() => window.ScrollTrigger.refresh());
})();
