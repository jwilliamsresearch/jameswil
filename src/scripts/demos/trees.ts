/** Every street tree the City of Toronto has a place for, searched in the browser with no server behind it. */
import { esc, load, near, num } from './load';
const el = document.querySelector<HTMLElement>('[data-demo=trees]')!, cv = el.querySelector('canvas')!, g = cv.getContext('2d')!, find = el.querySelector<HTMLInputElement>('[name=species]')!, street = el.querySelector<HTMLInputElement>('[name=street]')!, min = el.querySelector<HTMLInputElement>('[name=min]')!;
const $ = (k: string) => el.querySelector<HTMLElement>(`[data-out=${k}]`)!;
near(el, async () => {
  const buf = await load('trees.bin.gz'), hl = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), n: number = H.n, u = new Uint8Array(buf, 4 + hl);
  const col = (k: number) => { const o = new Uint16Array(n), a = u.subarray(k * 2 * n, (k * 2 + 1) * n), b = u.subarray((k * 2 + 1) * n, (k * 2 + 2) * n); for (let i = 0; i < n; i++) o[i] = a[i] | (b[i] << 8); return o; };
  const X = col(0), Y = col(1), kind = col(2), road = col(3), size = u.subarray(8 * n, 9 * n); for (let i = 1; i < n; i++) { X[i] += X[i - 1]; Y[i] += Y[i - 1]; }
  const species: string[] = H.species, roads: string[] = H.streets.map((s: string) => s.replace(/\s+/g, ' ').trim()), nice = (s: string) => { const [a, b] = s.split(', '); return b ? `${b.charAt(0).toUpperCase() + b.slice(1)} ${a.toLowerCase()}` : a; }, names = species.map(nice), low = names.map((s, i) => `${s} ${species[i]}`.toLowerCase()), lowRoad = roads.map((s) => s.toLowerCase()), title = (s: string) => s.toLowerCase().replace(/(^|[\s-])\w/g, (c) => c.toUpperCase());
  const per = H.m / 65535, W = H.w / per, land = H.h / per; let T = land, hits = new Uint32Array(0), view = { x: 0, y: 0, z: 1 }, only = -1;
  /** The frame can be taller than the city, so work out how much it shows, and keep the city in the middle of it. */
  const keep = () => { T = (W * cv.clientHeight) / (cv.clientWidth || 1); view.x = Math.min(W - W / view.z, Math.max(0, view.x)); const tall = T / view.z; view.y = tall >= land ? (land - tall) / 2 : Math.min(land - tall, Math.max(0, view.y)); };
  const paint = () => {
    const d = Math.min(2, devicePixelRatio), w = cv.width = Math.round(cv.clientWidth * d), h = cv.height = Math.round(cv.clientHeight * d), s = (w / W) * view.z, count = new Uint16Array(w * h), ox = view.x * s, oy = view.y * s, r = view.z >= 8 ? 2 : view.z >= 3 ? 1 : 0;
    for (let q = 0; q < hits.length; q++) { const i = hits[q], x = (X[i] * s - ox) | 0, y = (Y[i] * s - oy) | 0; if (x < r || y < r || x >= w - r || y >= h - r) continue; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) count[(y + a) * w + x + b]++; }
    const im = g.createImageData(w, h), p = im.data, few = hits.length < 30000 ? 1 : 0, full = Math.max(5, (3.5 * hits.length) / (w * h)); for (let i = 0; i < count.length; i++) { const c = count[i]; if (!c) continue; const t = Math.min(1, (c + few * 3) / full), o = i * 4; p[o] = 60 + 175 * t; p[o + 1] = 165 + 85 * t; p[o + 2] = 105 + 45 * t; p[o + 3] = 130 + 125 * t; } g.putImageData(im, 0, 0);
  };
  const inView = (i: number) => X[i] >= view.x && Y[i] >= view.y && X[i] <= view.x + W / view.z && Y[i] <= view.y + T / view.z;
  const run = () => {
    keep();
    const t = performance.now(), q = find.value.trim().toLowerCase(), st = street.value.trim().toLowerCase(), m = +min.value;
    const okS = new Uint8Array(species.length), okR = new Uint8Array(roads.length); for (let i = 0; i < species.length; i++) okS[i] = only >= 0 ? +(i === only) : +(!q || low[i].includes(q)); for (let i = 0; i < roads.length; i++) okR[i] = +(!st || lowRoad[i].includes(st));
    const out = new Uint32Array(n), byS = new Uint32Array(species.length), bySize = new Uint32Array(10); let c = 0, big = -1, zoomed = view.z > 1;
    for (let i = 0; i < n; i++) if (okS[kind[i]] && okR[road[i]] && size[i] >= m && (!zoomed || inView(i))) { out[c++] = i; byS[kind[i]]++; bySize[Math.min(9, Math.floor(size[i] / 10))]++; if (big < 0 || size[i] > size[big]) big = i; }
    hits = out.slice(0, c); const ms = performance.now() - t;
    $('count').textContent = num(c); $('ms').textContent = `of ${num(n)} trees, found in ${Math.max(1, Math.round(ms))} ms`; $('min').textContent = m ? `${m} cm or more` : 'any';
    const top = [...byS.keys()].filter((i) => byS[i]).sort((a, b) => byS[b] - byS[a]).slice(0, 6), mx = byS[top[0]] || 1; $('top').innerHTML = top.map((i) => `<li><button type="button" data-kind="${i}" aria-pressed="${i === only}"><i style="width:${(byS[i] / mx) * 100}%"></i><b>${esc(names[i])}</b><span>${num(byS[i])}</span></button></li>`).join('');
    const hm = Math.max(1, ...bySize); $('sizes').innerHTML = [...bySize].map((v, i) => `<i style="height:${Math.max(v ? 2 : 0, (v / hm) * 100)}%" title="${i * 10}${i === 9 ? ' cm or more' : ` to ${i * 10 + 9} cm`}: ${num(v)}"></i>`).join('');
    const big8 = Array.from(hits.length > 60000 ? hits.filter((i) => size[i] >= Math.min(90, size[big])) : hits).sort((a, b) => size[b] - size[a]).slice(0, 6); $('rows').innerHTML = big8.map((i) => `<tr><td>${esc(names[kind[i]])}</td><td>${esc(title(roads[road[i]]))}</td><td>${size[i] ? `${size[i]}${size[i] === 255 ? '+' : ''} cm` : 'not recorded'}</td></tr>`).join('') || '<tr><td colspan="3">No trees match.</td></tr>';
    const lit = (s: string) => `'${s.replace(/'/g, "''")}'`, where = [only >= 0 ? `species = ${lit(species[only])}` : q && `species ILIKE ${lit(`%${q}%`)}`, st && `street ILIKE ${lit(`%${st}%`)}`, m && `trunk_cm >= ${m}`, zoomed && 'geom && :map_view'].filter(Boolean); $('sql').textContent = `SELECT species, street, trunk_cm\nFROM street_trees${where.length ? `\nWHERE ${where.join('\n  AND ')}` : ''}\nORDER BY trunk_cm DESC;`;
    paint();
  };
  let wait = 0; const soon = () => { cancelAnimationFrame(wait); wait = requestAnimationFrame(run); };
  find.addEventListener('input', () => { only = -1; soon(); }); street.addEventListener('input', soon); min.addEventListener('input', soon);
  el.addEventListener('click', (e) => {
    const t = (e.target as Element).closest<HTMLElement>('button'); if (!t) return;
    if (t.dataset.kind) { only = only === +t.dataset.kind ? -1 : +t.dataset.kind; find.value = only >= 0 ? names[only] : ''; run(); }
    if (t.dataset.zoom) { const z = Math.min(64, Math.max(1, view.z * +t.dataset.zoom)); zoom(z, view.x + W / view.z / 2, view.y + T / view.z / 2); }
    if ('clear' in t.dataset) { find.value = street.value = ''; min.value = '0'; only = -1; view = { x: 0, y: 0, z: 1 }; run(); }
    if ('csv' in t.dataset) { const q = (s: string) => `"${s.replace(/"/g, '""')}"`, lines = ['species,street,trunk_cm']; for (const i of hits) lines.push(`${q(names[kind[i]])},${q(title(roads[road[i]]))},${size[i] || ''}`); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' })); a.download = 'toronto-street-trees.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
  });
  const zoom = (z: number, cx: number, cy: number) => { view = { z, x: cx - W / z / 2, y: cy - T / z / 2 }; run(); };
  let drag: { x: number; y: number; vx: number; vy: number; far: boolean } | null = null;
  cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, far: false }; if (view.z > 1) cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', (e) => { if (!drag) return; const s = (cv.clientWidth / W) * view.z, dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 5) drag.far = true; if (view.z > 1 && drag.far) { view.x = drag.vx - dx / s; view.y = drag.vy - dy / s; soon(); } });
  cv.addEventListener('pointerup', (e) => { if (drag && !drag.far) { const r = cv.getBoundingClientRect(), s = (cv.clientWidth / W) * view.z; zoom(Math.min(64, view.z * 3), view.x + (e.clientX - r.left) / s, view.y + (e.clientY - r.top) / s); } drag = null; }); cv.addEventListener('pointercancel', () => { drag = null; });
  const touch = () => { cv.style.touchAction = view.z > 1 ? 'none' : 'pan-y'; }; el.addEventListener('pointerup', () => setTimeout(touch)); touch();
  new ResizeObserver(soon).observe(cv); run(); el.dataset.ready = '';
});
