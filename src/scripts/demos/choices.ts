/** One question, asked in every reasonable way. Each dot is the answer from one set of choices. */
import { near, sharp } from './load'; import { hexes } from './hexes';
const el = document.querySelector<HTMLElement>('[data-demo=choices]')!, cv = el.querySelector('canvas')!, sets = [...el.querySelectorAll<HTMLFieldSetElement>('fieldset')], put = (k: string, v: string) => { el.querySelector(`[data-out=${k}]`)!.textContent = v; };
const ranks = (v: number[]) => { const o = v.map((_, i) => i).sort((a, b) => v[a] - v[b]), r = new Array<number>(v.length); for (let i = 0; i < o.length;) { let j = i; while (j < o.length && v[o[j]] === v[o[i]]) j++; for (let k = i; k < j; k++) r[o[k]] = (i + j - 1) / 2; i = j; } return r; };
/** Pearson's correlation. */
const link = (a: number[], b: number[]) => { const n = a.length, ma = a.reduce((x, y) => x + y, 0) / n, mb = b.reduce((x, y) => x + y, 0) / n; let p = 0, q = 0, r = 0; for (let i = 0; i < n; i++) { const x = a[i] - ma, y = b[i] - mb; p += x * y; q += x * x; r += y * y; } return p / Math.sqrt(q * r); };
const HOW: ((v: number[]) => number[])[] = [(v) => v, (v) => v.map(Math.log1p), ranks];
near(el, async () => {
  const { grids } = await hexes(), all: { c: number[]; r: number }[] = [], t = performance.now();
  for (let s = 0; s < 4; s++) for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let o = 0; o < 2; o++) { const cells = grids[s].cells.filter((c) => !o || c.v[2]), x = cells.map((c) => c.v[a]), y = cells.map((c) => c.v[2 + b]); HOW.forEach((f, m) => all.push({ c: [s, a, b, o, m], r: link(f(x), f(y)) })); }
  const ms = performance.now() - t; all.sort((x, y) => x.r - y.r); const N = all.length, hi = Math.ceil(all[N - 1].r * 10) / 10; let on = 0; const { g, fit } = sharp(cv, () => paint());
  const X = (i: number) => 40 + ((i + .5) / N) * (cv.clientWidth - 50), Y = (r: number) => 14 + (1 - r / hi) * (cv.clientHeight - 32);
  function paint() {
    g.clearRect(0, 0, cv.clientWidth, cv.clientHeight); g.font = '12px "Hanken Grotesk", sans-serif'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.lineWidth = 1;
    for (let v = 0; v <= hi + .01; v += .1) { g.strokeStyle = v < .01 ? '#16181d' : '#e4e2dc'; g.beginPath(); g.moveTo(40, Y(v)); g.lineTo(cv.clientWidth - 6, Y(v)); g.stroke(); g.fillStyle = '#5a5f69'; g.fillText(v.toFixed(1), 32, Y(v)); }
    all.forEach((a, i) => { g.beginPath(); g.arc(X(i), Y(a.r), i === on ? 8 : 3.4, 0, 7); g.fillStyle = i === on ? '#ff2e6e' : '#2343dc'; g.fill(); if (i === on) { g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = 1; } });
  }
  const show = () => { const a = all[on]; put('r', a.r.toFixed(2)); put('word', a.r < .095 ? 'You would report no real link.' : a.r < .3 ? 'You would report a weak link.' : 'You would report a moderate link.'); put('place', `Ranked ${on + 1} of ${N}`); paint(); };
  const read = () => { const c = sets.map((s) => +s.querySelector<HTMLInputElement>(':checked')!.value); on = all.findIndex((a) => a.c.every((v, i) => v === c[i])); show(); };
  const pick = (i: number) => { on = i; sets.forEach((s, k) => { s.querySelector<HTMLInputElement>(`[value="${all[i].c[k]}"]`)!.checked = true; }); show(); };
  const near2 = (e: PointerEvent) => { const b = cv.getBoundingClientRect(); pick(Math.min(N - 1, Math.max(0, Math.round(((e.clientX - b.left - 40) / (cv.clientWidth - 50)) * N - .5)))); };
  cv.addEventListener('pointerdown', near2); cv.addEventListener('pointermove', (e) => { if (e.buttons) near2(e); }); sets.forEach((s) => s.addEventListener('input', read));
  el.querySelector('[data-low]')!.addEventListener('click', () => pick(0)); el.querySelector('[data-high]')!.addEventListener('click', () => pick(N - 1));
  put('low', all[0].r.toFixed(2)); put('high', all[N - 1].r.toFixed(2)); put('ms', `All ${N} worked out here in ${Math.max(1, Math.round(ms))} ms.`); fit(); read(); el.dataset.ready = '';
});
