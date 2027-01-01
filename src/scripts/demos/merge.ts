/** Two lists of the same places, joined by rules the reader can change. */
import { esc, loadJson, near, num, sharp } from './load';
type Osm = [string, number, number, number]; type Ov = [string, number, number, number, number];
interface Data { w: number; h: number; kinds: string[]; osm: Osm[]; ov: Ov[]; streets: number[][] }
const el = document.querySelector<HTMLElement>('[data-demo=merge]')!, cv = el.querySelector('canvas')!, dist = el.querySelector<HTMLInputElement>('[name=dist]')!, same = el.querySelector<HTMLInputElement>('[name=same]')!, kind = el.querySelector<HTMLInputElement>('[name=kind]')!, rows = el.querySelector<HTMLElement>('[data-rows]')!;
const put = (k: string, v: string) => { el.querySelector(`[data-out=${k}]`)!.textContent = v; };
const norm = (s: string) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/['’]/g, '').replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();
/** Jaro-Winkler: how alike two names are, from 0 to 1. */
export function alike(a: string, b: string) {
  if (a === b) return 1; const n = a.length, m = b.length; if (!n || !m) return 0; const r = Math.max(0, (Math.max(n, m) >> 1) - 1), x = new Uint8Array(n), y = new Uint8Array(m); let c = 0;
  for (let i = 0; i < n; i++) for (let j = Math.max(0, i - r); j < Math.min(m, i + r + 1); j++) if (!y[j] && a[i] === b[j]) { x[i] = y[j] = 1; c++; break; }
  if (!c) return 0; let t = 0; for (let i = 0, j = 0; i < n; i++) if (x[i]) { while (!y[j]) j++; if (a[i] !== b[j++]) t++; }
  const q = (c / n + c / m + (c - t / 2) / c) / 3; let p = 0; while (p < 4 && p < n && a[p] === b[p]) p++; return q + p * .1 * (1 - q);
}
near(el, async () => {
  const D: Data = await loadJson('places.json.gz'), A = D.osm.map((o) => norm(o[0])), B = D.ov.map((o) => norm(o[0])), pairs: [number, number, number, number][] = [];
  D.osm.forEach((o, i) => D.ov.forEach((v, j) => { const d = Math.hypot(o[2] - v[2], o[3] - v[3]); if (d <= 150) { const s = alike(A[i], B[j]); if (s >= .6) pairs.push([i, j, d, s]); } }));
  pairs.sort((p, q) => q[3] - p[3] || p[2] - q[2]);
  let got: typeof pairs = [], lit = -1; const { g, fit } = sharp(cv, () => paint());
  function paint() {
    const s = cv.clientWidth / D.w; g.clearRect(0, 0, cv.clientWidth, cv.clientHeight); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = 'rgb(255 255 255 / .16)';
    for (const r of D.streets) { g.lineWidth = r[0] >= 3 ? 5 : 2.5; g.beginPath(); for (let i = 1; i < r.length; i += 2) g.lineTo(r[i] * s, r[i + 1] * s); g.stroke(); }
    const a = new Set(got.map((p) => p[0])), b = new Set(got.map((p) => p[1])), dot = (x: number, y: number, r: number, c: string) => { g.beginPath(); g.arc(x * s, y * s, r, 0, 7); g.fillStyle = c; g.fill(); };
    D.ov.forEach((v, i) => { if (!b.has(i)) dot(v[2], v[3], 2.2, '#ff7aa2'); }); D.osm.forEach((o, i) => { if (!a.has(i)) dot(o[2], o[3], 2.2, '#fff'); });
    g.strokeStyle = '#ffcf3a'; g.lineWidth = 1.5; g.beginPath(); for (const [i, j] of got) { g.moveTo(D.osm[i][2] * s, D.osm[i][3] * s); g.lineTo(D.ov[j][2] * s, D.ov[j][3] * s); } g.stroke(); for (const [i] of got) dot(D.osm[i][2], D.osm[i][3], 3.2, '#ffcf3a');
    if (lit >= 0 && got[lit]) { const [i, j] = got[lit], o = D.osm[i], v = D.ov[j]; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(o[2] * s, o[3] * s); g.lineTo(v[2] * s, v[3] * s); g.stroke(); dot(o[2], o[3], 6, '#fff'); dot(v[2], v[3], 6, '#ff7aa2'); g.beginPath(); g.arc((o[2] + v[2]) / 2 * s, (o[3] + v[3]) / 2 * s, 16 + Math.hypot(o[2] - v[2], o[3] - v[3]) / 2 * s, 0, 7); g.lineWidth = 2; g.stroke(); }
  }
  const run = () => {
    const d = +dist.value, m = +same.value / 100, t = performance.now(), a = new Set<number>(), b = new Set<number>(); got = [];
    for (const p of pairs) if (p[2] <= d && p[3] >= m && !a.has(p[0]) && !b.has(p[1]) && (!kind.checked || D.osm[p[0]][1] === D.ov[p[1]][1])) { got.push(p); a.add(p[0]); b.add(p[1]); }
    const ms = performance.now() - t; put('dist', `${d} m`); put('same', `${same.value}%`); put('osm', num(D.osm.length)); put('ov', num(D.ov.length)); put('both', num(got.length)); put('all', num(D.osm.length + D.ov.length - got.length)); put('ms', `${num(D.osm.length * D.ov.length)} possible pairs, sorted out in ${Math.max(1, Math.round(ms))} ms`);
    // the shakiest joins first, for a person to judge
    const shaky = got.map((p, i) => [i, p[3] - p[2] / 600] as const).sort((x, y) => x[1] - y[1]).slice(0, 4); lit = -1;
    rows.innerHTML = shaky.map(([i]) => { const p = got[i]; return `<li><button type="button" data-i="${i}"><b>${esc(D.osm[p[0]][0])}</b><span>${esc(D.ov[p[1]][0])}</span><em>${Math.round(p[3] * 100)}% alike, ${Math.round(p[2])} m apart</em></button></li>`; }).join('') || '<li>Nothing joined. The rules are too strict.</li>';
    el.querySelectorAll<HTMLButtonElement>('[data-set]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.set === `${dist.value} ${same.value} ${kind.checked ? 1 : 0}`))); paint();
  };
  rows.addEventListener('click', (e) => { const x = (e.target as Element).closest<HTMLElement>('[data-i]'); if (!x) return; lit = +x.dataset.i!; rows.querySelectorAll('[data-i]').forEach((y) => y.setAttribute('aria-pressed', String(y === x))); paint(); });
  [dist, same, kind].forEach((i) => i.addEventListener('input', run));
  el.querySelectorAll<HTMLButtonElement>('[data-set]').forEach((x) => x.addEventListener('click', () => { const [d, m, c] = x.dataset.set!.split(' '); dist.value = d; same.value = m; kind.checked = c === '1'; run(); }));
  fit(); run(); el.dataset.ready = '';
});
