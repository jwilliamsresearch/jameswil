/** Two walks between the same two corners of Toronto: the shortest, and the one that suits the sliders. The route is worked out here, in the browser. */
import { near, num, sharp } from './load'; import { streets } from './streets';
const el = document.querySelector<HTMLElement>('[data-demo=walk]')!, cv = el.querySelector('canvas')!, sliders = [...el.querySelectorAll<HTMLInputElement>('input[type=range]')];
const put = (k: string, v: string) => { el.querySelector(`[data-out=${k}]`)!.textContent = v; };
near(el, async () => {
  const { D, n, S, from, to, len, name, at, raw, nodes, nx, ny, head, link, nearest } = await streets();
  // a score is where a street stands among all the streets here, by length: 0.7 is better than 70% of them
  const rank = raw.map((r) => { const o = [...r.keys()].sort((a, b) => r[a] - r[b]), all = len.reduce((a, b) => a + b, 0), out = new Float32Array(n); for (let i = 0, run = 0; i < n;) { let j = i, w = 0; while (j < n && r[o[j]] === r[o[i]]) w += len[o[j++]]; for (let k = i; k < j; k++) out[o[k]] = (run + w / 2) / all; run += w; i = j; } return out; });

  /** Dijkstra's method, with a heap. */
  const route = (a: number, b: number, cost: Float32Array) => {
    const d = new Float64Array(nodes).fill(Infinity), via = new Int32Array(nodes).fill(-1), hk: number[] = [], hv: number[] = [];
    const push = (k: number, v: number) => { let i = hk.length; hk.push(k); hv.push(v); while (i) { const p = (i - 1) >> 1; if (hk[p] <= k) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p; } hk[i] = k; hv[i] = v; };
    const pop = () => { const v = hv[0], k = hk.pop()!, x = hv.pop()!, m = hk.length; if (m) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= m) break; if (c + 1 < m && hk[c + 1] < hk[c]) c++; if (hk[c] >= k) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = k; hv[i] = x; } return v; };
    const done = new Uint8Array(nodes); d[a] = 0; push(0, a);
    while (hk.length) { const u = pop(); if (done[u]) continue; done[u] = 1; if (u === b) break; for (let k = head[u]; k < head[u + 1]; k++) { const e = link[k], v = from[e] === u ? to[e] : from[e], c = d[u] + cost[e]; if (c < d[v]) { d[v] = c; via[v] = e; push(c, v); } } }
    const path: number[] = []; for (let u = b; u !== a && via[u] >= 0;) { const e = via[u]; path.push(e); u = from[e] === u ? to[e] : from[e]; } return path.reverse();
  };
  const place = (s: string) => { const [x, y] = s.split(',').map(Number); return nearest(x * D.w, y * D.h); };
  let [a, b] = el.querySelector<HTMLElement>('[data-trip][aria-pressed=true]')!.dataset.trip!.split(' ').map(place), short: number[] = [], mine: number[] = [], want = new Float32Array(n), held = -1;

  const { g, fit } = sharp(cv, () => paint()), k = () => cv.clientWidth / D.w;
  const trace = (e: number) => { const s = k(); g.moveTo(D.geom[at[e]] * s, D.geom[at[e] + 1] * s); for (let i = at[e] + 2; i < at[e + 1]; i += 2) g.lineTo(D.geom[i] * s, D.geom[i + 1] * s); };
  const line = (p: number[], colour: string, w: number, dash: number[] = []) => { g.beginPath(); p.forEach(trace); g.strokeStyle = '#fff'; g.lineWidth = w + 3; g.setLineDash([]); g.stroke(); g.strokeStyle = colour; g.lineWidth = w; g.setLineDash(dash); g.stroke(); g.setLineDash([]); };
  const pin = (i: number, t: string) => { const x = nx[i] * k(), y = ny[i] * k(); g.beginPath(); g.arc(x, y, 13, 0, 7); g.fillStyle = '#16181d'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#fff'; g.font = '600 13px "Hanken Grotesk", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y + .5); };
  function paint() {
    const s = k(); g.clearRect(0, 0, cv.clientWidth, cv.clientHeight); g.lineCap = g.lineJoin = 'round';
    g.fillStyle = '#d3e9cf'; for (const p of D.parks) { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i] * s, p[i + 1] * s); g.fill(); }
    // streets in five shades, by how well they suit the sliders
    for (let q = 0; q < 5; q++) { g.beginPath(); for (let i = 0; i < n; i++) if (Math.min(4, Math.floor(want[i] * 5)) === q) trace(i); g.strokeStyle = ['#d9d8e0', '#c9c6e6', '#aea6ea', '#8b7ce8', '#5f47e0'][q]; g.lineWidth = 1 + q * .35; g.stroke(); }
    line(short, '#16181d', 3, [2, 7]); line(mine, '#ff2e6e', 5); pin(a, 'A'); pin(b, 'B');
  }
  const total = (p: number[]) => p.reduce((s, e) => s + len[e], 0), mean = (p: number[], i: number) => p.reduce((s, e) => s + rank[i][e] * len[e], 0) / (total(p) || 1);
  const solve = () => {
    const w = sliders.map((s) => +s.value / 100), sum = w.reduce((x, y) => x + y, 0), cost = new Float32Array(n);
    const t = performance.now();
    for (let e = 0; e < n; e++) { let u = 0; for (let i = 0; i < S; i++) u += w[i] * rank[i][e]; want[e] = sum ? u / sum : 0; cost[e] = len[e] * (1 + 6 * Math.min(1, sum) * (1 - want[e]) ** 2); }
    short = route(a, b, len); mine = route(a, b, cost); const ms = performance.now() - t;
    // stretch the shades so there is always something to see
    if (sum) { const v = [...want].sort((x, y) => x - y), lo = v[Math.floor(n * .05)], hi = v[Math.floor(n * .97)]; want = want.map((x) => Math.min(.999, Math.max(0, (x - lo) / (hi - lo || 1)))); }
    const A = total(short), B = total(mine); put('short', `${(A / 1000).toFixed(1)} km`); put('mine', `${(B / 1000).toFixed(1)} km`); put('extra', B - A < 10 ? 'no longer' : `${Math.max(1, Math.round((B - A) / 80))} min longer`); put('ms', `${num(n)} stretches of street searched twice in ${Math.max(1, Math.round(ms))} ms`);
    sliders.forEach((s, i) => { const row = s.closest('label')!; const p = mean(short, i), q = mean(mine, i); row.querySelector('output')!.textContent = `${Math.round(p * 100)} to ${Math.round(q * 100)}`; });
    const along = new Map<number, number>(); mine.forEach((e) => { if (name[e]) along.set(name[e], (along.get(name[e]) ?? 0) + len[e]); }); const top = [...along].sort((x, y) => y[1] - x[1]).slice(0, 4).map(([i]) => i), order = [...new Set(mine.map((e) => name[e]))].filter((i) => top.includes(i)); put('via', order.map((i) => D.names[i]).join(', '));
    paint();
  };
  const spot = (e: PointerEvent): [number, number] => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / k(), (e.clientY - r.top) / k()]; };
  const over = (x: number, y: number) => { const f = (i: number) => Math.hypot(nx[i] - x, ny[i] - y) * k(); return Math.min(f(a), f(b)) > 26 ? -1 : f(a) < f(b) ? 0 : 1; };
  cv.addEventListener('pointerdown', (e) => { held = over(...spot(e)); if (held >= 0) { cv.setPointerCapture(e.pointerId); e.preventDefault(); } });
  cv.addEventListener('touchstart', (e) => { if (held >= 0) e.preventDefault(); }, { passive: false });
  cv.addEventListener('pointermove', (e) => { const p = spot(e); if (held < 0) { cv.style.cursor = over(...p) >= 0 ? 'grab' : ''; return; } const i = nearest(...p); if (i === a || i === b) return; if (held) b = i; else a = i; trips.forEach((t) => t.setAttribute('aria-pressed', 'false')); solve(); });
  ['pointerup', 'pointercancel'].forEach((t) => cv.addEventListener(t, () => { held = -1; }));
  const trips = [...el.querySelectorAll<HTMLButtonElement>('[data-trip]')]; trips.forEach((t) => t.addEventListener('click', () => { trips.forEach((x) => x.setAttribute('aria-pressed', String(x === t))); [a, b] = t.dataset.trip!.split(' ').map(place); solve(); }));
  sliders.forEach((s) => s.addEventListener('input', solve)); fit(); solve(); el.dataset.ready = '';
});
