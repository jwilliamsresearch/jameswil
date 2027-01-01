/** The same numbers on two maps, coloured by two different rules. */
import { near, num, sharp } from './load'; import { CORNERS, hexes } from './hexes';
const el = document.querySelector<HTMLElement>('[data-demo=classes]')!, picks = [...el.querySelectorAll<HTMLSelectElement>('[data-rule]')], what = el.querySelector<HTMLSelectElement>('[name=what]')!, many = el.querySelector<HTMLInputElement>('[name=many]')!, maps = [...el.querySelectorAll('canvas')], keys = [...el.querySelectorAll<HTMLElement>('[data-key]')], tells = [...el.querySelectorAll<HTMLElement>('[data-tell]')];
const mix = (t: number) => [[250, 236, 214], [236, 120, 110], [94, 22, 78]].reduce((_, __, i, a) => { const k = t * 2, j = Math.min(1, Math.floor(k)); return a[j].map((v, c) => Math.round(v + (a[j + 1][c] - v) * (k - j))); }, [0, 0, 0]);
/** Where each colour starts, after the first. */
const RULES: Record<string, (s: number[], k: number) => number[]> = {
  steps: (s, k) => Array.from({ length: k - 1 }, (_, i) => (s[s.length - 1] * (i + 1)) / k),
  groups: (s, k) => Array.from({ length: k - 1 }, (_, i) => s[Math.floor((s.length * (i + 1)) / k)]),
  // split where the gaps are: start from equal groups and move each edge until it is half way between the averages beside it
  natural: (s, k) => { let m = Array.from({ length: k }, (_, i) => s[Math.floor((s.length * (i + .5)) / k)]); let cut: number[] = []; for (let t = 0; t < 60; t++) { cut = m.slice(1).map((v, i) => (v + m[i]) / 2); const a = m.map(() => [0, 0]); for (const v of s) { let i = 0; while (i < k - 1 && v >= cut[i]) i++; a[i][0] += v; a[i][1]++; } m = a.map(([q, c], i) => (c ? q / c : m[i])).sort((x, y) => x - y); } return cut; },
};
near(el, async () => {
  const { w, h, grids } = await hexes(), G = grids[1];
  const draw = maps.map((cv, i) => { const { g, fit } = sharp(cv, () => paint());
    const paint = () => {
      const k = +many.value, val = (c: (typeof G.cells)[0]) => c.v[+what.value], sorted = G.cells.map(val).sort((a, b) => a - b), cut = RULES[picks[i].value](sorted, k), of = (v: number) => { let j = 0; while (j < k - 1 && v >= cut[j]) j++; return j; }, s = Math.min(cv.clientWidth / w, cv.clientHeight / h) * .97, ox = (cv.clientWidth - w * s) / 2, oy = (cv.clientHeight - h * s) / 2, hues = Array.from({ length: k }, (_, j) => `rgb(${mix(j / (k - 1)).join(' ')})`), count = new Array(k).fill(0);
      g.clearRect(0, 0, cv.clientWidth, cv.clientHeight); for (const c of G.cells) { const j = of(val(c)); count[j]++; g.fillStyle = hues[j]; g.beginPath(); for (const [a, b] of CORNERS) g.lineTo(ox + (c.x + a * G.r * .98) * s, oy + (c.y + b * G.r * .98) * s); g.fill(); }
      const lo = (j: number) => Math.ceil(j ? cut[j - 1] : 0); keys[i].innerHTML = hues.map((c, j) => { const a = lo(j), b = j < k - 1 ? lo(j + 1) - 1 : sorted[sorted.length - 1]; return `<li><i style="background:${c}"></i>${b < a ? 'none' : a === b ? num(a) : `${num(a)} to ${num(b)}`}</li>`; }).join('');
      const dark = (count[k - 1] / G.cells.length) * 100; tells[i].textContent = `${dark < 1 ? 'Under 1' : Math.round(dark)}% of the city is in the darkest colour.`;
    }; return { fit, paint }; });
  const all = () => { el.querySelector('[data-out=many]')!.textContent = many.value; draw.forEach((d) => d.paint()); }; [...picks, what, many].forEach((x) => x.addEventListener('input', all)); draw.forEach((d) => d.fit()); all(); el.dataset.ready = '';
});
