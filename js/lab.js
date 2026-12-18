/* =========================================================
   ZONE — lab mosaic
   A full-screen grid of cells that flicker test readings
   and brighten around the cursor.
   ========================================================= */
(function () {
  'use strict';
  const cv = document.getElementById('labCv');
  if (!cv) return;
  const section = cv.parentElement;
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, DPR = 1, cell = 30, cols = 0, rows = 0, cells = [], inView = false;
  const mouse = { x: -999, y: -999 };
  const pal = ['242,106,33', '242,233,216', '91,143,240', '138,141,148'];

  function build() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = section.clientWidth; H = section.clientHeight;
    cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    cell = W < 700 ? 24 : 32;
    cols = Math.ceil(W / cell); rows = Math.ceil(H / cell);
    cells = [];
    for (let i = 0; i < cols * rows; i++) cells.push({
      v: Math.random(), next: Math.random() * 3000, c: pal[Math.random() < .55 ? 3 : (Math.random() * 3) | 0], txt: Math.random() < .14
    });
  }
  addEventListener('resize', build); build();
  section.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  section.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
  new IntersectionObserver(es => { inView = es[0].isIntersecting; }).observe(section);

  ctx.textBaseline = 'middle';
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    if (!inView) return;
    const dt = now - last; last = now;
    ctx.clearRect(0, 0, W, H);
    ctx.font = `500 ${cell * .3}px Inter, sans-serif`;
    const t = now * .001;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const c = cells[y * cols + x];
      c.next -= dt;
      if (c.next < 0) { c.v = Math.random(); c.next = 400 + Math.random() * 2800; }
      const px = x * cell, py = y * cell;
      const d = Math.hypot(px + cell / 2 - mouse.x, py + cell / 2 - mouse.y);
      const glow = Math.max(0, 1 - d / 220);
      const wave = (Math.sin(x * .3 + y * .2 + t * 1.2) + 1) * .5;
      const a = .04 + c.v * .12 * wave + glow * .55;
      ctx.fillStyle = `rgba(${c.c},${a.toFixed(3)})`;
      ctx.fillRect(px + 1.5, py + 1.5, cell - 3, cell - 3);
      if (c.txt || glow > .35) {
        ctx.fillStyle = `rgba(242,233,216,${(.18 + glow * .8).toFixed(3)})`;
        ctx.fillText((c.v * 99).toFixed(0).padStart(2, '0'), px + 5, py + cell / 2);
      }
    }
  }
  requestAnimationFrame(frame);
})();
