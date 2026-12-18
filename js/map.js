/* =========================================================
   ZONE — store locator map
   A tilted 3D map of the US. States pop in, then the states
   where ZONE is sold rise up in orange with pulsing pins.
   Edit STATES to change where ZONE is available.
   ========================================================= */
(function () {
  'use strict';
  const mapEl = document.getElementById('usMap');
  if (!mapEl) return;

  // Sample states and store counts — replace with your real markets.
  // id = US FIPS code (Michigan 26, Pennsylvania 42, New Jersey 34, New Mexico 35 …)
  const STATES = [
    { id: '26', name: 'Michigan', abbr: 'MI', stores: 24 },
    { id: '42', name: 'Pennsylvania', abbr: 'PA', stores: 18 },
    { id: '34', name: 'New Jersey', abbr: 'NJ', stores: 12 },
    { id: '35', name: 'New Mexico', abbr: 'NM', stores: 9 },
  ];
  const DATA = 'https://cdn.jsdelivr.net/npm/us-atlas@3.0.1/states-albers-10m.json';
  const NS = 'http://www.w3.org/2000/svg';
  const byId = Object.fromEntries(STATES.map(s => [s.id, s]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- text bits (nav dropdown, list, lead line) ---- */
  const names = STATES.map(s => s.name);
  document.getElementById('whereNames').textContent = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0];
  const list = document.getElementById('whereList');
  list.innerHTML = STATES.map(s => `<li data-id="${s.id}"><b>${s.abbr}</b><span>${s.name}</span><em><i data-n="${s.stores}">0</i> stores</em></li>`).join('');
  const mm = document.getElementById('mmStates');
  if (mm) mm.insertAdjacentHTML('beforeend', STATES.map(s => `<a href="#locations" data-state="${s.id}"><b><s class="dot t-sativa"></s>${s.name}</b><span>${s.stores} stores</span></a>`).join(''));

  /* ---- geometry: projected (Albers USA) TopoJSON → SVG paths ---- */
  const ring = r => 'M' + r.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L') + 'Z';
  const toPath = g => g.type === 'Polygon' ? g.coordinates.map(ring).join('') : g.type === 'MultiPolygon' ? g.coordinates.map(p => p.map(ring).join('')).join('') : '';
  const el = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; };

  let svg, activeG, built = false;
  async function build() {
    if (built) return; built = true;
    let us;
    try { us = await fetch(DATA).then(r => r.json()); } catch (e) { mapEl.classList.add('is-failed'); return; }
    if (!window.topojson) { mapEl.classList.add('is-failed'); return; }
    const feats = topojson.feature(us, us.objects.states).features;
    svg = el('svg', { viewBox: '-10 -10 995 650', class: 'usmap' });
    const depth = el('g', { class: 'm-depth' }, svg);
    const base = el('g', { class: 'm-base' }, svg);
    activeG = el('g', { class: 'm-active' }, svg);
    const pins = el('g', { class: 'm-pins' }, svg);

    feats.forEach(f => {
      const d = toPath(f.geometry);
      for (let k = 1; k <= 3; k++) el('path', { d, transform: `translate(0 ${k * 3})`, class: 'm-ext' }, depth);
      const p = el('path', { d, class: 'm-state', 'data-name': f.properties.name }, base);
      p.dataset.id = f.id;
      if (byId[f.id]) {
        const g = el('g', { class: 'm-up', 'data-id': f.id }, activeG);
        for (let k = 1; k <= 4; k++) el('path', { d, transform: `translate(0 ${k * 2.5})`, class: 'm-up-ext' }, g);
        el('path', { d, class: 'm-up-top', 'data-name': f.properties.name }, g);
      }
    });
    mapEl.appendChild(svg);

    // pins + labels at each active state's centre
    STATES.forEach(s => {
      const top = activeG.querySelector(`.m-up[data-id="${s.id}"] .m-up-top`);
      if (!top) return;
      const b = top.getBBox(), cx = b.x + b.width / 2, cy = b.y + b.height / 2;
      const at = el('g', { transform: `translate(${cx.toFixed(1)} ${cy.toFixed(1)})` }, pins);
      const g = el('g', { class: 'm-pin', 'data-id': s.id }, at);
      el('circle', { r: 16, class: 'm-ripple' }, g);
      el('circle', { r: 16, class: 'm-ripple m-ripple--2' }, g);
      el('path', { d: 'M0 0c-7-9-11-14-11-20a11 11 0 0122 0c0 6-4 11-11 20z', class: 'm-drop' }, g);
      el('circle', { cy: -20, r: 4, class: 'm-dot' }, g);
      const t = el('text', { y: -40, class: 'm-label', 'text-anchor': 'middle' }, g);
      t.textContent = s.abbr;
    });

    // order states west → east for the pop-in wave
    const statesEls = [...base.querySelectorAll('.m-state')];
    statesEls.forEach(p => { const b = p.getBBox(); p.dataset.x = b.x + b.width / 2; });
    statesEls.sort((a, b) => a.dataset.x - b.dataset.x);
    play(statesEls);
    wire();
  }

  function play(statesEls) {
    const ups = [...activeG.querySelectorAll('.m-up')];
    const pins = [...svg.querySelectorAll('.m-pin')];
    if (!window.gsap || reduce) { svg.classList.add('is-done'); countUp(); return; }
    gsap.set(statesEls, { opacity: 0, y: -26 });
    gsap.set(ups, { opacity: 0, y: 0 });
    gsap.set(pins, { opacity: 0, y: -60 });
    gsap.set('.m-depth', { opacity: 0 });
    const tl = gsap.timeline();
    tl.fromTo(mapEl, { rotateX: 0, rotateZ: 0, scale: .9 }, { rotateX: 42, rotateZ: -6, scale: 1, duration: 1.6, ease: 'power3.inOut' }, 0)
      .to(statesEls, { opacity: 1, y: 0, duration: .5, stagger: .018, ease: 'back.out(2)' }, .1)
      .to('.m-depth', { opacity: 1, duration: .6 }, .6)
      .to(ups, { opacity: 1, y: -14, duration: .7, stagger: .18, ease: 'back.out(2.2)' }, 1.3)
      .to(pins, { opacity: 1, y: -14, duration: .6, stagger: .18, ease: 'bounce.out' }, 1.6)
      .add(() => { svg.classList.add('is-done'); countUp(); }, 1.8);
  }

  function countUp() {
    list.querySelectorAll('i[data-n]').forEach((i, k) => {
      const end = +i.dataset.n, t0 = performance.now() + k * 150;
      (function tick(now) { const p = Math.min(1, Math.max(0, (now - t0) / 1200)); i.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); })(performance.now());
    });
    list.querySelectorAll('li').forEach((li, k) => setTimeout(() => li.classList.add('is-on'), k * 150));
  }

  /* ---- hover: tooltip, list ↔ map highlight, gentle tilt ---- */
  function wire() {
    const tip = document.getElementById('mapTip');
    const stage = mapEl.parentElement;
    const show = (id, x, y, name) => {
      const s = byId[id];
      tip.innerHTML = s ? `<b>${s.name}</b><span>${s.stores} stores carry ZONE</span>` : `<b>${name}</b><span>Coming soon</span>`;
      tip.hidden = false;
      const r = stage.getBoundingClientRect();
      tip.style.left = (x - r.left) + 'px'; tip.style.top = (y - r.top) + 'px';
      svg.querySelectorAll('.is-hot').forEach(n => n.classList.remove('is-hot'));
      if (s) { svg.querySelector(`.m-up[data-id="${id}"]`)?.classList.add('is-hot'); list.querySelector(`li[data-id="${id}"]`)?.classList.add('is-hot'); }
    };
    const hide = () => { tip.hidden = true; svg.querySelectorAll('.is-hot').forEach(n => n.classList.remove('is-hot')); list.querySelectorAll('.is-hot').forEach(n => n.classList.remove('is-hot')); };
    svg.addEventListener('pointermove', e => {
      const t = e.target.closest('.m-state, .m-up, .m-pin');
      if (!t) return hide();
      const id = t.dataset.id || t.closest('[data-id]')?.dataset.id;
      const name = t.dataset.name || t.querySelector?.('[data-name]')?.dataset.name || '';
      show(id, e.clientX, e.clientY, name);
    });
    svg.addEventListener('pointerleave', hide);
    list.querySelectorAll('li').forEach(li => {
      li.addEventListener('pointerenter', () => { svg.querySelector(`.m-up[data-id="${li.dataset.id}"]`)?.classList.add('is-hot'); li.classList.add('is-hot'); });
      li.addEventListener('pointerleave', hide);
    });
    if (window.gsap && !reduce && matchMedia('(pointer: fine)').matches) {
      stage.addEventListener('pointermove', e => {
        const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        gsap.to(mapEl, { rotateX: 42 - y * 8, rotateZ: -6 + x * 6, duration: .8, ease: 'power2.out', overwrite: 'auto' });
      });
    }
  }

  // build when the section comes near the screen
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); build(); } }, { rootMargin: '0px 0px -20% 0px' });
  io.observe(mapEl);
})();
