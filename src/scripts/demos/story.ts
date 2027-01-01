/** Toronto as a model you can turn, with a story told in four steps. Drawn on a plain canvas, back to front. */
import { near, num, sharp } from './load'; import { CORNERS, hexes } from './hexes';
const el = document.querySelector<HTMLElement>('[data-demo=story]')!, cv = el.querySelector('canvas')!, steps = [...el.querySelectorAll<HTMLButtonElement>('[data-step]')], says = [...el.querySelectorAll<HTMLElement>('[data-say]')], here = el.querySelector<HTMLElement>('[data-out=here]')!;
const STEPS = [{ v: 0, tall: 4600, hue: [43, 138, 88], yaw: -.35 }, { v: 1, tall: 6400, hue: [22, 105, 122], yaw: .15 }, { v: 3, tall: 12500, hue: [240, 120, 40], yaw: .55 }, { v: 3, tall: 12500, hue: [240, 120, 40], yaw: -.15 }];
near(el, async () => {
  const { w, h, grids } = await hexes(), { r, cells } = grids[0], n = cells.length, top = [0, 1, 2, 3].map((k) => [...cells].map((c) => c.v[k]).sort((a, b) => b - a)[Math.floor(n * .002)] || 1), still = matchMedia('(prefers-reduced-motion: reduce)');
  let at = 0, yaw = STEPS[0].yaw, lit = -1, drag: { x: number; yaw: number } | null = null, frame = 0; const pitch = .62, tall = new Float32Array(n), tone = Array.from({ length: n }, () => [226, 224, 216]), { g, fit } = sharp(cv, () => paint());
  const both = (i: number) => cells[i].v[3] >= 10 && cells[i].v[1] >= 25;
  const goal = (i: number): [number, number[]] => { const s = STEPS[at], q = Math.min(1.15, cells[i].v[s.v] / top[s.v]); if (at === 3) return [q * s.tall, both(i) ? [255, 46, 110] : q ? [206, 200, 188] : [232, 229, 221]]; const m = Math.min(1, Math.sqrt(q)); return [q * s.tall, [232, 229, 221].map((v, k) => v + (s.hue[k] - v) * m)]; };
  const sx = new Float32Array(n), sy = new Float32Array(n), order = Uint32Array.from({ length: n }, (_, i) => i);
  function paint() {
    const W = cv.clientWidth, H = cv.clientHeight, s = Math.min(W / (w * 1.0), H / (h * .72 + 9000)), c = Math.cos(yaw), d = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch); g.clearRect(0, 0, W, H);
    for (let i = 0; i < n; i++) { const x = cells[i].x - w / 2, y = cells[i].y - h / 2; sx[i] = W / 2 + (x * c - y * d) * s; sy[i] = H * .62 + (x * d + y * c) * sp * s; }
    order.sort((a, b) => sy[a] - sy[b]);
    const P = CORNERS.map(([a, b]) => [(a * c - b * d) * r * .97 * s, (a * d + b * c) * sp * r * .97 * s]), sides = P.map((p, i) => [p, P[(i + 1) % 6]] as const).filter(([p, q]) => p[1] + q[1] > 0);
    for (const i of order) {
      const x = sx[i], u = tall[i] * cp * s, y = sy[i] - u, [a, b, e] = i === lit ? [22, 24, 29] : tone[i];
      if (u > .6) for (const [p, q] of sides) { const k = p[0] + q[0] < 0 ? .7 : .84; g.fillStyle = `rgb(${(a * k) | 0} ${(b * k) | 0} ${(e * k) | 0})`; g.beginPath(); g.moveTo(x + p[0], y + p[1]); g.lineTo(x + q[0], y + q[1]); g.lineTo(x + q[0], y + q[1] + u); g.lineTo(x + p[0], y + p[1] + u); g.fill(); }
      g.fillStyle = `rgb(${a | 0} ${b | 0} ${e | 0})`; g.beginPath(); for (const p of P) g.lineTo(x + p[0], y + p[1]); g.fill();
    }
  }
  const move = (turn: boolean) => {
    cancelAnimationFrame(frame); const t0 = performance.now(), a = tall.slice(), b = tone.map((t) => t.slice()), y0 = yaw, y1 = turn ? STEPS[at].yaw : yaw, to = cells.map((_, i) => goal(i));
    const tick = (now: number) => { const t = still.matches ? 1 : Math.min(1, (now - t0) / 900), k = t * t * (3 - 2 * t); for (let i = 0; i < n; i++) { tall[i] = a[i] + (to[i][0] - a[i]) * k; for (let c = 0; c < 3; c++) tone[i][c] = b[i][c] + (to[i][1][c] - b[i][c]) * k; } if (!drag) yaw = y0 + (y1 - y0) * k; paint(); if (t < 1) frame = requestAnimationFrame(tick); }; frame = requestAnimationFrame(tick);
  };
  const go = (i: number) => { at = i; steps.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); says.forEach((p, k) => { p.hidden = k !== i; }); move(true); };
  steps.forEach((b, i) => b.addEventListener('click', () => go(i))); el.querySelector('[data-next]')!.addEventListener('click', () => go((at + 1) % STEPS.length));
  el.querySelector<HTMLInputElement>('[name=turn]')!.addEventListener('input', (e) => { yaw = (+(e.target as HTMLInputElement).value * Math.PI) / 180; paint(); });
  cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, yaw }; cv.setPointerCapture(e.pointerId); }); ['pointerup', 'pointercancel'].forEach((t) => cv.addEventListener(t, () => { drag = null; }));
  cv.addEventListener('pointermove', (e) => {
    if (drag) { yaw = drag.yaw - (e.clientX - drag.x) * .006; paint(); return; } const b = cv.getBoundingClientRect(), s = Math.min(cv.clientWidth / (w * 1.0), cv.clientHeight / (h * .72 + 9000)), x = e.clientX - b.left, y = e.clientY - b.top; let m = (r * s) ** 2 * 1.4, hit = -1;
    // nearest to the reader first, so a tall one in front is chosen over the one it hides
    for (let i = 0; i < n; i++) { const u = tall[i] * Math.cos(pitch) * s, d = (sx[i] - x) ** 2 + Math.max(0, sy[i] - u - y, y - sy[i]) ** 2; if (d < m || (hit >= 0 && d < (r * s) ** 2 * .7 && sy[i] > sy[hit])) { m = Math.min(m, d); hit = i; } }
    if (hit !== lit) { lit = hit; const v = hit >= 0 ? cells[hit].v : null; here.textContent = v ? `Here: ${num(v[0])} street ${v[0] === 1 ? 'tree' : 'trees'}, ${num(v[1])} of them big, and ${num(v[3])} ${v[3] === 1 ? 'place' : 'places'} to eat.` : 'Point at a hexagon to read it.'; paint(); }
  }); cv.addEventListener('pointerleave', () => { if (lit >= 0) { lit = -1; paint(); } });
  fit(); go(0); el.dataset.ready = '';
});
