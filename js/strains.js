/* =========================================================
   ZONE — strain library
   Every strain is Sativa, Indica or Hybrid. Filter by type,
   terpene and taste + aroma. Edit STRAINS to change the list.
   ========================================================= */
(function () {
  'use strict';
  const grid = document.getElementById('libGrid');
  if (!grid) return;

  // Sample data — replace with your real strains and lab results.
  const STRAINS = [
    { name: 'Midnight Zkittlez', type: 'indica', lineage: 'Zkittlez × Purple Punch', thc: '24–28%', terps: ['Myrcene', 'Caryophyllene'], taste: ['Grape', 'Candy'], effects: ['Relaxed', 'Sleepy'] },
    { name: 'Chrome Haze', type: 'sativa', lineage: 'Super Silver Haze × GMO', thc: '22–25%', terps: ['Terpinolene', 'Ocimene'], taste: ['Citrus', 'Pine'], effects: ['Energetic', 'Creative'] },
    { name: 'Frost OG', type: 'hybrid', lineage: 'OG Kush × Wedding Cake', thc: '25–27%', terps: ['Limonene', 'Caryophyllene'], taste: ['Gas', 'Vanilla'], effects: ['Happy', 'Relaxed'] },
    { name: 'Orange Zone', type: 'indica', lineage: 'Tangie × Gelato 41', thc: '23–26%', terps: ['Limonene', 'Myrcene'], taste: ['Orange', 'Cream'], effects: ['Calm', 'Hungry'] },
    { name: 'Blue Target', type: 'sativa', lineage: 'Blue Dream × Lemon Tree', thc: '21–23%', terps: ['Pinene', 'Limonene'], taste: ['Berry', 'Lemon'], effects: ['Focused', 'Uplifted'] },
    { name: 'Zone Stripes', type: 'hybrid', lineage: 'Runtz × Zkittlez', thc: '22–24%', terps: ['Linalool', 'Caryophyllene'], taste: ['Candy', 'Fruity'], effects: ['Social', 'Happy'] },
    { name: 'Cream Ring', type: 'indica', lineage: 'Ice Cream Cake × Biscotti', thc: '26–29%', terps: ['Linalool', 'Myrcene'], taste: ['Vanilla', 'Cookie'], effects: ['Sleepy', 'Relaxed'] },
    { name: 'Lime Pulse', type: 'sativa', lineage: 'Key Lime Pie × Jack Herer', thc: '20–23%', terps: ['Terpinolene', 'Pinene'], taste: ['Lime', 'Pine'], effects: ['Energetic', 'Inspired'] },
    { name: 'Gray Matter', type: 'hybrid', lineage: 'GSC × Chem Dog', thc: '24–26%', terps: ['Caryophyllene', 'Humulene'], taste: ['Earthy', 'Diesel'], effects: ['Focused', 'Relaxed'] },
    { name: 'Sunset Valencia', type: 'sativa', lineage: 'Tangie × Durban Poison', thc: '19–22%', terps: ['Valencene', 'Limonene'], taste: ['Orange', 'Floral'], effects: ['Happy', 'Creative'] },
    { name: 'Deep Blue', type: 'indica', lineage: 'Blueberry × Northern Lights', thc: '21–24%', terps: ['Myrcene', 'Pinene'], taste: ['Berry', 'Earthy'], effects: ['Sleepy', 'Calm'] },
    { name: 'Halo Cake', type: 'hybrid', lineage: 'Wedding Cake × Gelato', thc: '25–28%', terps: ['Limonene', 'Linalool'], taste: ['Vanilla', 'Berry'], effects: ['Euphoric', 'Relaxed'] },
  ];
  const LABEL = { sativa: 'Sativa', indica: 'Indica', hybrid: 'Hybrid' };
  const PAGE = 6;
  const state = { type: 'all', terp: 'all', taste: 'all', limit: PAGE };

  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const terpSel = $('#libTerp'), tasteSel = $('#libTaste'), more = $('#libMore'), empty = $('#libEmpty');
  const uniq = arr => [...new Set(arr)].sort();
  const fill = (sel, items) => items.forEach(v => { const o = document.createElement('option'); o.value = v; o.textContent = v; sel.appendChild(o); });
  fill(terpSel, uniq(STRAINS.flatMap(s => s.terps)));
  fill(tasteSel, uniq(STRAINS.flatMap(s => s.taste)));

  const esc = v => String(v).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  const card = s => `
    <article class="strain t-${s.type}-b">
      <div class="strain__top"><span class="strain__type t-${s.type}">${LABEL[s.type]}</span><span class="strain__thc">THC ${esc(s.thc)}</span></div>
      <h3>${esc(s.name)}</h3>
      <p class="strain__lin">${esc(s.lineage)}</p>
      <dl>
        <div><dt>Terpenes</dt><dd>${s.terps.map(esc).join(' · ')}</dd></div>
        <div><dt>Taste + aroma</dt><dd>${s.taste.map(esc).join(' · ')}</dd></div>
        <div><dt>Feels</dt><dd>${s.effects.map(esc).join(' · ')}</dd></div>
      </dl>
    </article>`;

  function render() {
    const list = STRAINS.filter(s =>
      (state.type === 'all' || s.type === state.type) &&
      (state.terp === 'all' || s.terps.includes(state.terp)) &&
      (state.taste === 'all' || s.taste.includes(state.taste)));
    grid.innerHTML = list.slice(0, state.limit).map(card).join('');
    empty.hidden = list.length > 0;
    more.parentElement.hidden = list.length <= state.limit;
    $$('.lib__group[data-key="type"] button').forEach(b => b.classList.toggle('on', b.dataset.v === state.type));
    if (window.gsap) gsap.fromTo('#libGrid .strain', { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: .04, duration: .5, ease: 'power3.out' });
  }
  $$('.lib__group[data-key="type"] button').forEach(b => b.addEventListener('click', () => { state.type = b.dataset.v; state.limit = PAGE; render(); }));
  terpSel.addEventListener('change', () => { state.terp = terpSel.value; state.limit = PAGE; render(); });
  tasteSel.addEventListener('change', () => { state.taste = tasteSel.value; state.limit = PAGE; render(); });
  more.addEventListener('click', () => { state.limit += PAGE; render(); });
  // nav links: Strain Library → Sativa / Indica / Hybrid
  $$('a[data-strain]').forEach(a => a.addEventListener('click', () => { state.type = a.dataset.strain; state.limit = PAGE; render(); }));
  render();
})();
