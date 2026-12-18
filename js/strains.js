/* =========================================================
   ZONE — strains library
   Each strain has a name, a type (Indica, Sativa or Hybrid)
   and a photo in assets/strain-<name>.jpg. Edit STRAINS to change it.
   ========================================================= */
(function () {
  'use strict';
  const grid = document.getElementById('libGrid');
  if (!grid) return;

  // Strains found in both the brand list and the strain photo set.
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
  const state = { type: 'all' };
  const count = document.getElementById('libCount');
  const buttons = [...document.querySelectorAll('.lib__group[data-key="type"] button')];

  const esc = v => String(v).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  const card = s => `
    <article class="strain strain--photo t-${s.type}-b">
      <div class="strain__img"><img src="assets/strain-${esc(s.img)}.jpg" alt="${esc(s.name)} cannabis flower" loading="lazy" width="640" height="427"></div>
      <div class="strain__body">
        <span class="strain__type t-${s.type}">${LABEL[s.type]}</span>
        <h3>${esc(s.name)}</h3>
      </div>
    </article>`;

  function render() {
    const list = STRAINS.filter(s => state.type === 'all' || s.type === state.type);
    grid.innerHTML = list.map(card).join('');
    if (count) count.textContent = list.length + (list.length === 1 ? ' strain' : ' strains');
    buttons.forEach(b => b.classList.toggle('on', b.dataset.v === state.type));
    if (window.gsap) gsap.fromTo('#libGrid .strain', { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: .04, duration: .5, ease: 'power3.out' });
  }
  buttons.forEach(b => b.addEventListener('click', () => { state.type = b.dataset.v; render(); }));
  render();
})();
