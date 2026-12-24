(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const INK = '#12312A', SOFT = '#4C675F', CELL = '#D2DFD7', FILL = '#23604F', PLUM = '#A01858', RULE = '#A9BDB3';

/* ---------- Figure 3: passages by qualifications ---------- */
const Q = ['Implementation', 'Aggregate', 'Scope', 'Contamination', 'Saturation', 'Item error'];
const CLASS = { C1: [['Construction', 'paper'], null], C2: [['Repair papers'], [1.47, 2.08]], C3: [['Model reports'], [.85, 1.32]], C5: [['Governance', 'syntheses'], [0, .67]] };
const { docs, events } = window.TALLY, shown = events.filter(e => docs[e[0]][1] !== 'C4');
const byClass = Object.keys(CLASS).map(k => ({ k, idx: shown.map((_, i) => i).filter(i => docs[shown[i][0]][1] === k) }));
const count = e => [...e[2]].filter(b => b === '1').length;
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 15}" fill="${o.fill || INK}" text-anchor="${o.at || 'start'}" font-weight="${o.w || 400}">${s}</text>`;
const svg = $('#matrix'), slider = $('#event'); let place = [], cur = -1;
slider.max = shown.length - 1;

function draw() {
  const W = svg.clientWidth, small = W < 860, left = small ? 104 : 150, rh = small ? 13 : 25, vg = small ? 3 : 4, fs = small ? 13 : 15;
  const dg = small ? 1.5 : 3, cg = small ? 0 : 34, lines = small ? byClass.map(c => [c]) : [byClass], breaks = c => new Set(c.idx.map(i => shown[i][0])).size - 1;
  const room = l => W - left - cg * (l.length - 1) - dg * l.reduce((a, c) => a + breaks(c), 0), num = l => l.reduce((a, c) => a + c.idx.length, 0);
  const col = Math.min(...lines.map(l => room(l) / num(l)));
  let s = '', y0 = 0; place = [];
  for (const l of lines) {
    const head = small ? 50 : 104, top = y0 + head, bottom = top + 6 * (rh + vg) - vg; let x = left;
    Q.forEach((q, r) => s += T(0, top + r * (rh + vg) + rh / 2 + fs * .36, q, { size: fs, fill: r === 5 ? PLUM : INK, w: r === 5 ? 700 : 400 }));
    if (!small) s += T(0, y0 + 70, 'Mean of six', { size: fs, fill: SOFT }) + T(0, bottom + 30, 'Carry none', { size: fs, fill: SOFT });
    for (const c of l) {
      const x0 = x; let last = null;
      for (const i of c.idx) {
        const e = shown[i]; if (last !== null && e[0] !== last) x += dg; last = e[0];
        [...e[2]].forEach((b, r) => s += `<rect x="${x.toFixed(2)}" y="${top + r * (rh + vg)}" width="${Math.max(1.6, col - (small ? .8 : 1.2)).toFixed(2)}" height="${rh}" fill="${b === '1' ? (r === 5 ? PLUM : FILL) : CELL}"/>`);
        place[i] = { x, w: col, top, bottom }; x += col;
      }
      const mean = c.idx.reduce((a, i) => a + count(shown[i]), 0) / c.idx.length, none = Math.round(100 * c.idx.filter(i => !count(shown[i])).length / c.idx.length), [name, ci] = CLASS[c.k];
      if (small) s += T(0, y0 + 17, `${name.join(' ')}, ${c.idx.length} passages`, { size: 14, w: 700 }) + T(0, y0 + 37, `${mean.toFixed(2)} of six${ci ? ` [${ci[0].toFixed(2)}, ${ci[1].toFixed(2)}]` : ''}, ${none}% none`, { size: 12.5, fill: SOFT });
      else {
        name.forEach((n, j) => s += T(x0, y0 + 16 + 20 * j, n, { size: fs, w: 700 }));
        s += T(x0, y0 + 72, mean.toFixed(2), { size: 25, w: 700 }) + (ci && c.k !== 'C5' ? T(x0 + 66, y0 + 71, `[${ci[0].toFixed(2)}, ${ci[1].toFixed(2)}]`, { size: 13.5, fill: SOFT }) : ci ? T(x0, y0 + 92, `[${ci[0].toFixed(2)}, ${ci[1].toFixed(2)}]`, { size: 13.5, fill: SOFT }) : '');
        s += T(x0, bottom + 30, none + '%', { size: fs });
        if (c.k === 'C3') s += T(x - 1, bottom + 30, 'no passage of 77 mentions item errors', { size: fs, fill: PLUM, w: 700, at: 'end' }) + `<path d="M${x0} ${bottom + 7}H${x - 1}" stroke="${PLUM}" stroke-width="3"/>`;
      }
      if (small && c.k === 'C3') s += `<path d="M${x0} ${bottom + 5}H${x - 1}" stroke="${PLUM}" stroke-width="2.5"/>` + T(x0, bottom + 22, 'no item error in 77', { size: 12.5, fill: PLUM, w: 700 });
      x += cg;
    }
    y0 = bottom + (small ? (l[0].k === 'C3' ? 48 : 30) : 42);
  }
  svg.setAttribute('viewBox', `0 0 ${W} ${y0}`); svg.innerHTML = s + '<rect class="sel" fill="none"/>';
  if (cur >= 0) mark();
}
function mark() { const p = place[cur], r = svg.querySelector('.sel'); r.setAttribute('x', p.x - 2.5); r.setAttribute('y', p.top - 5); r.setAttribute('width', p.w + 4); r.setAttribute('height', p.bottom - p.top + 10); r.setAttribute('stroke', PLUM); r.setAttribute('stroke-width', 2.5); }
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function read(i) {
  if (i === cur || !shown[i]) return; cur = i; slider.value = i; mark();
  const [d, where, bits, quote] = shown[i], has = Q.filter((_, r) => bits[r] === '1').map(q => q.toLowerCase());
  const said = has.length ? `Carries ${['', 'one', 'two', 'three', 'four', 'five', 'six'][has.length]} of six, ${has.length > 1 ? has.slice(0, -1).join(', ') + ' and ' + has[has.length - 1] : has[0]}.` : 'Carries none of the six.';
  $('#read').innerHTML = `<b>${esc(docs[d][0])}</b>, ${esc(where)}. ${said}<br><span>&ldquo;${esc(quote)}${/[.!?]$/.test(quote) ? '' : '&hellip;'}&rdquo;</span>`;
  slider.setAttribute('aria-valuetext', `${docs[d][0]}, ${where}. ${said}`);
}
const at = e => {
  const b = svg.getBoundingClientRect(), k = svg.viewBox.baseVal.width / b.width, x = (e.clientX - b.left) * k, y = (e.clientY - b.top) * k; let best = -1, far = 14;
  place.forEach((p, i) => { if (y < p.top - 6 || y > p.bottom + 6) return; const d = Math.abs(x - p.x - p.w / 2); if (d < far) { far = d; best = i; } });
  if (best >= 0) read(best);
};
svg.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') at(e); });
svg.addEventListener('click', at);
slider.addEventListener('input', () => read(+slider.value));

/* ---------- the line builder ---------- */
const form = $('#build'), WANT = { benchmark: 'benchmark', implementation: 'implementation', contamination_check: 'contamination check', item_error_rate: 'item error rate', scope: 'scope' };
function build() {
  const v = Object.fromEntries([...new FormData(form)].map(([k, x]) => [k, x.trim()])), say = k => v[k] || `${WANT[k]} not stated`;
  $('#prose').textContent = `${v.model || 'The model'} scores ${v.score || '(score)'} on ${say('benchmark')}. ` + ['implementation', 'contamination_check', 'item_error_rate', 'scope'].map(say).map((s, i) => i ? s : s[0].toUpperCase() + s.slice(1)).join('; ') + '.';
  $('#meta').textContent = JSON.stringify(Object.fromEntries(['model', 'score', ...Object.keys(WANT)].map(k => [k, v[k] ? (k === 'score' && isFinite(v[k]) ? +v[k] : v[k]) : null])), null, 2);
}
form.addEventListener('input', build); form.addEventListener('submit', e => e.preventDefault());

const all = () => { draw(); }; all(); build(); read(shown.findIndex(e => e[4] === 43));
document.fonts && document.fonts.ready.then(all);
let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; all(); } });

$$('.copy').forEach(b => { const was = b.textContent; b.addEventListener('click', async () => { try { await navigator.clipboard.writeText($('#' + b.dataset.copy).textContent); b.textContent = 'Copied'; } catch { getSelection().selectAllChildren($('#' + b.dataset.copy)); b.textContent = 'Selected, now press copy'; } setTimeout(() => b.textContent = was, 1800); }); });
$$('.play').forEach(b => {
  const v = $('#' + b.dataset.for), say = () => b.textContent = v.paused ? 'Play' : 'Pause'; let mine = false;
  b.addEventListener('click', () => { mine = !v.paused; v.paused ? v.play() : v.pause(); });
  v.addEventListener('play', say); v.addEventListener('pause', say);
  if (still) { v.removeAttribute('autoplay'); v.pause(); mine = true; say(); }
  else if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!mine) v.play().catch(() => {}); } else v.pause(); }, { threshold: .15 }).observe(v);
});
})();
