/* =========================================================
   ZONE — page interactions & scroll animation
   Smooth scroll (Lenis) + GSAP ScrollTrigger.
   Edit PRODUCTS below to change the menu.
   ========================================================= */
(function () {
  'use strict';

  /* ---------- Products (sample data — replace with your real menu) ---------- */
  // type: 'sativa' | 'indica' | 'hybrid'  ·  cat: 'flower' | 'pre-roll' | 'edible' | 'concentrate'
  const PRODUCTS = [
    { name: 'Midnight Zkittlez', cat: 'flower', size: '3.5g jar', type: 'indica', thc: '27.4%', cbd: '0.1%', effects: ['Relaxed', 'Sleepy', 'Happy'], desc: 'Grape candy nose with a heavy, calm finish.', price: 45, img: 'assets/jar.svg' },
    { name: 'Chrome Haze', cat: 'flower', size: '3.5g pouch', type: 'sativa', thc: '24.1%', cbd: '', effects: ['Energetic', 'Creative', 'Focused'], desc: 'Bright citrus and pine for clear-headed days.', price: 42, img: 'assets/pouch-blue-target.svg' },
    { name: 'Frost OG', cat: 'flower', size: '3.5g pouch', type: 'hybrid', thc: '26.0%', cbd: '0.2%', effects: ['Happy', 'Relaxed', 'Uplifted'], desc: 'Gassy OG crossed with sweet cake. Balanced and smooth.', price: 44, img: 'assets/pouch-gray-target.svg' },
    { name: 'Orange Zone', cat: 'flower', size: '1/4 oz small buds', type: 'indica', thc: '25.3%', cbd: '', effects: ['Relaxed', 'Sleepy', 'Hungry'], desc: 'Small buds, same flavour and potency, easier to grind.', price: 78, img: 'assets/pouch-orange.svg' },
    { name: 'Zone Stripes', cat: 'pre-roll', size: '5 × 0.5g', type: 'hybrid', thc: '23.2%', cbd: '', effects: ['Social', 'Happy', 'Creative'], desc: 'Five half-gram pre-rolls, made to share.', price: 38, img: 'assets/pouch-stripe.svg' },
    { name: 'Blue Target', cat: 'pre-roll', size: '1g', type: 'sativa', thc: '22.0%', cbd: '', effects: ['Energetic', 'Inspired', 'Focused'], desc: 'A single gram pre-roll with a lemon-pine lift.', price: 14, img: 'assets/pouch-blue-target.svg' },
    { name: 'Calm Rings', cat: 'edible', size: '10 × 10mg', type: 'indica', thc: '10mg', cbd: '10mg', effects: ['Calm', 'Sleepy', 'Relaxed'], desc: '1:1 THC:CBD berry gummies. Start low, go slow.', price: 25, img: 'assets/pouch-blue.svg' },
    { name: 'Live Rosin', cat: 'concentrate', size: '1g', type: 'hybrid', thc: '78.0%', cbd: '', effects: ['Euphoric', 'Happy', 'Relaxed'], desc: 'Solventless, cold-cured rosin with loud terps.', price: 60, img: 'assets/pouch-stripe-blue.svg' },
  ];
  const TYPE_LABEL = { sativa: 'Sativa', indica: 'Indica', hybrid: 'Hybrid' };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const hasGSAP = !!(window.gsap && window.ScrollTrigger);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = matchMedia('(max-width: 900px)').matches;
  if (hasGSAP) gsap.registerPlugin(ScrollTrigger);

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    if (hasGSAP) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
    lenis.stop(); // until the gate is passed
  }
  // anchor links glide
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); const el = id.length > 1 && $(id);
    if (!el) return; e.preventDefault(); closeMenu();
    if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.6 }); else el.scrollIntoView({ behavior: 'smooth' });
  }));

  /* ---------- Enter (after the age gate) ---------- */
  function onEnter() {
    if (lenis) lenis.start();
    if (hasGSAP) {
      gsap.fromTo('.hero__logo .hw', { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.4, stagger: .07, ease: 'expo.out', delay: .2 });
      gsap.to('.reveal-up', { y: 0, opacity: 1, duration: 1.1, stagger: .08, ease: 'power3.out', delay: .7 });
      gsap.fromTo('.nav', { yPercent: -100 }, { yPercent: 0, duration: 1, ease: 'expo.out', delay: .4, clearProps: 'transform' });
      ScrollTrigger.refresh();
    } else $$('.reveal-up').forEach(e => { e.style.opacity = 1; e.style.transform = 'none'; });
  }
  window.addEventListener('zone:enter', onEnter, { once: true });

  /* ---------- Nav: solid on scroll, hide when scrolling down ---------- */
  const nav = $('#nav'), chat = $('#chat');
  let lastY = 0;
  function onScroll(y) {
    nav.classList.toggle('is-solid', y > 40);
    nav.classList.toggle('is-hidden', y > lastY && y > innerHeight * .8 && !menuOpen);
    chat.classList.toggle('is-on', y > innerHeight * .6);
    lastY = y;
  }
  if (lenis) lenis.on('scroll', e => onScroll(e.scroll)); else addEventListener('scroll', () => onScroll(scrollY), { passive: true });

  /* ---------- Mobile menu ---------- */
  const burger = $('#burger'), menu = $('#menu');
  let menuOpen = false;
  function closeMenu() { menuOpen = false; menu.hidden = true; burger.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  burger.addEventListener('click', () => {
    menuOpen = !menuOpen; menu.hidden = !menuOpen; burger.setAttribute('aria-expanded', String(menuOpen));
    if (menuOpen) { if (lenis) lenis.stop(); if (hasGSAP) gsap.from('#menu a', { y: 40, opacity: 0, stagger: .06, duration: .7, ease: 'expo.out' }); }
    else if (lenis) lenis.start();
  });

  /* ---------- Scroll scenes ---------- */
  if (hasGSAP && !reduce) {
    // hero letters break apart, blur and drift as you scroll
    const spread = { l: [-260, -80, -18], z: [-120, 140, 10], o: [0, 0, 0], n: [120, -120, -12], e: [200, 90, 16], r: [300, -60, 22] };
    $$('.hero__logo .hw').forEach(g => {
      const k = g.classList[1].replace('hw-', ''), [x, y, r] = spread[k] || [0, 0, 0];
      gsap.to(g, { x, y, rotate: r, opacity: k === 'o' ? 1 : 0, filter: 'blur(10px)', ease: 'none',
        scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
    });
    gsap.to('.hero__label, .hero__side, .hero__pill, .hero__thumb, .hero__season, .hero .terrain', {
      y: -60, opacity: 0, ease: 'none', scrollTrigger: { trigger: '#hero', start: '10% top', end: '60% top', scrub: true } });

    // story (sticky section scrubbed)
    const st = gsap.timeline({ scrollTrigger: { trigger: '#story', start: 'top top', end: 'bottom bottom', scrub: 1 } });
    st.from('.chips span', { y: 30, opacity: 0, stagger: .05, duration: .3 })
      .from('.story__title .line > *', { yPercent: 110, stagger: .08, duration: .5 }, '<.1')
      .from('.story__copy, .story__cta', { y: 30, opacity: 0, stagger: .1, duration: .4 }, '<.2')
      .from('.story__big', { xPercent: 40, opacity: 0, duration: 1.2 }, 0)
      .from('.packs .p1', { y: 220, rotate: -30, opacity: 0, duration: .8 }, .2)
      .from('.packs .p2', { y: 300, rotate: 30, opacity: 0, duration: .8 }, .35)
      .to('.packs .p1', { y: -40, rotate: -4, duration: 1 }, 1.1)
      .to('.packs .p2', { y: -80, rotate: 12, duration: 1 }, 1.1)
      .to('.story__big', { xPercent: -20, duration: 1 }, 1.1);
    const dots = $$('.dots i');
    ScrollTrigger.create({ trigger: '#story', start: 'top top', end: 'bottom bottom', onUpdate: s => {
      const i = Math.min(dots.length - 1, Math.floor(s.progress * dots.length));
      dots.forEach((d, j) => d.classList.toggle('on', j === i));
    } });

    // immersive captions
    const im = gsap.timeline({ scrollTrigger: { trigger: '#immerse', start: 'top top', end: 'bottom bottom', scrub: 1 } });
    im.to('#railFill', { height: '100%', ease: 'none', duration: 3 }, 0)
      .fromTo('.immerse__cap.c1', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .35 }, .1)
      .to('.immerse__cap.c1', { opacity: 0, y: -40, duration: .3 }, .8)
      .fromTo('.immerse__cap.c2', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .35 }, 1.1)
      .to('.immerse__cap.c2', { opacity: 0, y: -40, duration: .3 }, 1.8)
      .fromTo('.immerse__cap.c3', { opacity: 0, scale: .85 }, { opacity: 1, scale: 1, duration: .45 }, 2.1)
      .to('.immerse__cap.c3', { opacity: 0, duration: .3 }, 2.75);

    // lab + drop + stats reveals
    gsap.from('.lab__inner > *', { y: 50, opacity: 0, stagger: .1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '#lab', start: 'top 60%' } });
    gsap.from('.drop__title > *', { yPercent: 100, opacity: 0, stagger: .1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '#drop', start: 'top 70%' } });
    gsap.from('.footer__title, .footer__top p, .news', { y: 40, opacity: 0, stagger: .1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '#footer', start: 'top 75%' } });
    gsap.from('.footer__word', { yPercent: 40, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.footer__word', start: 'top 95%' } });
  } else {
    $$('.immerse__cap').forEach(c => (c.style.opacity = 1));
  }

  /* ---------- Stat counters ---------- */
  const counters = $$('[data-count]');
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const end = +e.target.dataset.count, t0 = performance.now();
    (function tick(now) { const k = Math.min(1, (now - t0) / 1600); e.target.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); })(t0);
  }), { threshold: .5 });
  counters.forEach(c => cio.observe(c));

  /* ---------- Wireframe terrain panels ---------- */
  $$('[data-terrain]').forEach(cv => {
    const ctx = cv.getContext('2d'); let w, h, vis = false;
    const size = () => { const r = cv.getBoundingClientRect(); w = r.width; h = r.height; const d = Math.min(devicePixelRatio, 2); cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    size(); addEventListener('resize', size);
    new IntersectionObserver(es => (vis = es[0].isIntersecting)).observe(cv);
    (function draw(now) {
      requestAnimationFrame(draw); if (!vis) return;
      const t = now * .0006; ctx.clearRect(0, 0, w, h);
      for (let row = 0; row < 14; row++) {
        const z = row / 14; ctx.beginPath();
        for (let i = 0; i <= 40; i++) {
          const x = i / 40;
          const n = Math.sin(x * 9 + t + row * .4) * .5 + Math.sin(x * 21 - t * 1.4 + row) * .25 + Math.cos(x * 4 + row * .3) * .4;
          const px = x * w, py = h * (.35 + z * .7) - Math.max(0, n) * h * .32 * (1 - z * .5);
          i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.strokeStyle = `rgba(${row % 3 ? '242,233,216' : '242,106,33'},${(.15 + z * .5).toFixed(2)})`;
        ctx.lineWidth = 1; ctx.stroke();
      }
    })(0);
  });

  /* ---------- Product cards ---------- */
  const cardsEl = $('#cards'), cartCount = $('#cartCount'), cartBtn = $('.cart');
  let cart = 0;
  try { cart = +(localStorage.getItem('zoneCart') || 0); } catch (e) {}
  cartCount.textContent = cart;
  const heart = '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/></svg>';
  const esc = v => String(v).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  cardsEl.innerHTML = PRODUCTS.map((p, i) => `
    <article class="card" data-cat="${esc(p.cat)}" data-type="${esc(p.type)}" data-i="${i}">
      <div class="card__img">
        <span class="card__type t-${esc(p.type)}">${TYPE_LABEL[p.type]}</span>
        <button class="card__fav" aria-label="Save ${esc(p.name)}" aria-pressed="false">${heart}</button>
        <img src="${esc(p.img)}" alt="${esc(p.name)} pack" loading="lazy" width="520" height="758">
      </div>
      <div class="card__body">
        <p class="card__cat">${esc(p.size)}</p>
        <h3 class="card__name">${esc(p.name)}</h3>
        <p class="card__desc">${esc(p.desc)}</p>
        <p class="card__pot"><b class="c-${esc(p.type)}">${TYPE_LABEL[p.type]}</b> THC: ${esc(p.thc)}${p.cbd ? ' · CBD: ' + esc(p.cbd) : ''}</p>
        <div class="card__meta">${p.effects.map(e => `<span>${esc(e)}</span>`).join('')}</div>
        <div class="card__foot"><span class="card__price">$${p.price}</span><button class="card__add">Add to bag</button></div>
      </div>
    </article>`).join('');

  cardsEl.addEventListener('click', e => {
    const fav = e.target.closest('.card__fav');
    if (fav) { const on = fav.classList.toggle('on'); fav.setAttribute('aria-pressed', String(on)); return; }
    const add = e.target.closest('.card__add');
    if (add) {
      cart++; cartCount.textContent = cart;
      try { localStorage.setItem('zoneCart', cart); } catch (err) {}
      cartBtn.classList.remove('bump'); void cartBtn.offsetWidth; cartBtn.classList.add('bump');
      add.textContent = 'Added ✓'; add.classList.add('done');
      setTimeout(() => { add.textContent = 'Add to bag'; add.classList.remove('done'); }, 1400);
    }
  });

  // filters: strain type × category
  const filt = { t: 'all', f: 'all' };
  const emptyEl = $('#cardsEmpty');
  function applyFilters(animate) {
    $$('.filters--type button').forEach(x => x.classList.toggle('on', x.dataset.t === filt.t));
    $$('.filters:not(.filters--type) button').forEach(x => x.classList.toggle('on', x.dataset.f === filt.f));
    let shown = 0;
    $$('.card', cardsEl).forEach(c => {
      const ok = (filt.t === 'all' || c.dataset.type === filt.t) && (filt.f === 'all' || c.dataset.cat === filt.f);
      c.classList.toggle('is-hidden', !ok); if (ok) shown++;
    });
    emptyEl.hidden = shown > 0;
    cardsEl.scrollTo({ left: 0, behavior: 'smooth' });
    if (animate && hasGSAP) gsap.fromTo($$('.card:not(.is-hidden)', cardsEl), { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: .05, duration: .6, ease: 'power3.out' });
    updateBar();
  }
  $$('.filters--type button').forEach(b => b.addEventListener('click', () => { filt.t = b.dataset.t; applyFilters(true); }));
  $$('.filters:not(.filters--type) button').forEach(b => b.addEventListener('click', () => { filt.f = b.dataset.f; applyFilters(true); }));
  // menu links that jump to the shop with a filter set
  $$('.mm a[data-type], .mm a[data-cat], .menu a[data-type]').forEach(a => a.addEventListener('click', () => {
    filt.t = a.dataset.type || 'all'; filt.f = a.dataset.cat || 'all'; applyFilters(false);
  }));

  // progress bar + arrows
  const bar = $('#cardsBar');
  function updateBar() {
    const max = cardsEl.scrollWidth - cardsEl.clientWidth;
    const vis = cardsEl.clientWidth / cardsEl.scrollWidth;
    bar.style.width = Math.min(100, vis * 100) + '%';
    bar.style.transform = `translateX(${max > 0 ? (cardsEl.scrollLeft / max) * (1 / vis - 1) * 100 : 0}%)`;
  }
  cardsEl.addEventListener('scroll', updateBar, { passive: true }); addEventListener('resize', updateBar); updateBar();
  const step = () => (cardsEl.querySelector('.card:not(.is-hidden)')?.offsetWidth || 300) + 20;
  $('#prev').addEventListener('click', () => cardsEl.scrollBy({ left: -step(), behavior: 'smooth' }));
  $('#next').addEventListener('click', () => cardsEl.scrollBy({ left: step(), behavior: 'smooth' }));

  // drag to scroll (mouse)
  let drag = null;
  cardsEl.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.target.closest('button')) return; drag = { x: e.clientX, s: cardsEl.scrollLeft, moved: false }; cardsEl.classList.add('is-drag'); });
  addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 4) drag.moved = true; cardsEl.scrollLeft = drag.s - dx; });
  addEventListener('pointerup', () => { if (drag) { cardsEl.classList.remove('is-drag'); drag = null; } });

  // 3D tilt
  if (!mobile) $$('.card', cardsEl).forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = `rotateY(${x * 12}deg) rotateX(${-y * 10}deg) translateY(-6px)`;
      c.style.boxShadow = `${-x * 30}px ${30 - y * 10}px 60px -20px rgba(0,0,0,.7)`;
    });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; c.style.boxShadow = ''; });
  });

  /* ---------- Magnetic buttons ---------- */
  if (!mobile) $$('.magnetic').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`; });
    b.addEventListener('pointerleave', () => (b.style.transform = ''));
  });

  /* ---------- Footer dust ---------- */
  (function () {
    const cv = $('#dustCv'); if (!cv) return;
    const ctx = cv.getContext('2d'); let w, h, vis = false, P = [];
    const cols = ['242,106,33', '242,233,216', '91,143,240'];
    const size = () => { w = cv.parentElement.clientWidth; h = cv.parentElement.clientHeight; cv.width = w; cv.height = h;
      P = Array.from({ length: Math.round(w * h / 9000) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.8 + .4, v: Math.random() * .3 + .08, c: cols[(Math.random() * 3) | 0], p: Math.random() * 6 })); };
    size(); addEventListener('resize', size);
    new IntersectionObserver(es => (vis = es[0].isIntersecting)).observe(cv);
    (function draw(now) {
      requestAnimationFrame(draw); if (!vis) return; ctx.clearRect(0, 0, w, h);
      P.forEach(p => { p.y -= p.v; if (p.y < -5) p.y = h + 5; const a = .25 + Math.sin(now * .002 + p.p) * .25;
        ctx.fillStyle = `rgba(${p.c},${a.toFixed(2)})`; ctx.beginPath(); ctx.arc(p.x + Math.sin(now * .0005 + p.p) * 8, p.y, p.r, 0, 6.29); ctx.fill(); });
    })(0);
  })();

  /* ---------- Newsletter ---------- */
  $('#news').addEventListener('submit', e => {
    e.preventDefault();
    $('#news').hidden = true; $('#newsOk').hidden = false;
  });

  /* ---------- Chat ---------- */
  const panel = $('#chatPanel'), log = $('#chatLog');
  chat.addEventListener('click', () => { panel.hidden = !panel.hidden; chat.querySelector('span').style.display = 'none'; if (!panel.hidden) $('#chatMsg').focus(); });
  $('#chatForm').addEventListener('submit', e => {
    e.preventDefault();
    const inp = $('#chatMsg'), txt = inp.value.trim(); if (!txt) return;
    const me = document.createElement('p'); me.className = 'bubble me'; me.textContent = txt; log.appendChild(me);
    inp.value = '';
    setTimeout(() => {
      const q = txt.toLowerCase();
      const reply = /sleep|relax|calm/.test(q) ? 'For winding down, try Midnight Zkittlez or Orange Zone — both indica.'
        : /focus|energy|day/.test(q) ? 'For daytime, Chrome Haze (sativa) is a favourite.'
        : /edible|gummy/.test(q) ? 'Calm Rings gummies are 10mg each — start low, go slow.'
        : 'Thanks! A budtender will reply shortly. Meanwhile, browse the drop below.';
      const b = document.createElement('p'); b.className = 'bubble'; b.textContent = reply; log.appendChild(b);
      log.scrollTop = log.scrollHeight;
    }, 700);
    log.scrollTop = log.scrollHeight;
  });
})();
