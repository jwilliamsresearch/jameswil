/**
 * A very small language model, trained from nothing. It looks at the last few letters and guesses the next one.
 * One table of letters, one hidden layer, one row of answers, corrected with Adam. No library.
 */
const SEEN = 12, WIDE = 14, HID = 128, BATCH = 32; let stop = false, turn = 0;
const rnd = (() => { let s = 7; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })(), gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.2832 * rnd());
/** The sum of a row times a column, four at a time, which is about three times quicker here. */
const dot = (a: Float32Array, r: number, b: Float32Array, n: number) => { let p = 0, q = 0, s = 0, t = 0; for (let j = 0; j < n; j += 4) { p += a[r + j] * b[j]; q += a[r + j + 1] * b[j + 1]; s += a[r + j + 2] * b[j + 2]; t += a[r + j + 3] * b[j + 3]; } return p + q + s + t; };
interface Part { v: Float32Array; g: Float32Array; m: Float32Array; s: Float32Array }
const part = (n: number, scale: number): Part => ({ v: Float32Array.from({ length: n }, () => gauss() * scale), g: new Float32Array(n), m: new Float32Array(n), s: new Float32Array(n) });

async function train(id: number, text: string, cut: number, steps: number) {
  const chars = [...new Set(text)].sort(), V = chars.length, at = new Map(chars.map((c, i) => [c, i])), all = Int32Array.from(text, (c) => at.get(c)!), I = SEEN * WIDE, blank = at.get(' ')!;
  const E = part(V * WIDE, .3), A = part(I * HID, .9 / Math.sqrt(I)), a0 = part(HID, 0), B = part(HID * V, .05 / Math.sqrt(HID)), b0 = part(V, 0), parts = [E, A, a0, B, b0], size = parts.reduce((n, p) => n + p.v.length, 0);
  const x = new Float32Array(I), h = new Float32Array(HID), o = new Float32Array(V), dh = new Float32Array(HID), dx = new Float32Array(I), ctx = new Int32Array(SEEN);
  const look = (get: (k: number) => number) => {
    for (let k = 0; k < SEEN; k++) { const c = (ctx[k] = get(k)) * WIDE; for (let j = 0; j < WIDE; j++) x[k * WIDE + j] = E.v[c + j]; }
    for (let i = 0; i < HID; i++) h[i] = Math.tanh(a0.v[i] + dot(A.v, i * I, x, I));
    let mx = -1e9; for (let i = 0; i < V; i++) { const s = (o[i] = b0.v[i] + dot(B.v, i * HID, h, HID)); if (s > mx) mx = s; } let z = 0; for (let i = 0; i < V; i++) z += o[i] = Math.exp(o[i] - mx); for (let i = 0; i < V; i++) o[i] /= z;
  };
  const test = (from: number, to: number, n: number) => { let s = 0; const gap = Math.max(1, Math.floor((to - from) / n)); let c = 0; for (let p = from; p < to; p += gap) { look((k) => (p - SEEN + k >= 0 ? all[p - SEEN + k] : blank)); s -= Math.log(o[all[p]] + 1e-12); c++; } return s / c; };
  const write = (n: number) => { const out: number[] = Array(SEEN).fill(blank); for (let i = 0; i < n; i++) { const L = out.length; look((k) => out[L - SEEN + k]); let z = 0; for (let j = 0; j < V; j++) z += o[j] = o[j] ** 1.8; let r = rnd() * z, j = 0; while (j < V - 1 && (r -= o[j]) > 0) j++; out.push(j); } return out.slice(SEEN).map((i) => chars[i]).join(''); };
  const say = (step: number) => postMessage({ id, step, size, letters: V, seen: Math.exp(test(SEEN, cut, 500)), unseen: Math.exp(test(cut, all.length, 500)), text: write(170), ms: performance.now() - t0 });
  const t0 = performance.now(); say(0); let pause = performance.now();
  for (let step = 1; step <= steps; step++) {
    for (const p of parts) p.g.fill(0);
    for (let q = 0; q < BATCH; q++) {
      const p = SEEN + Math.floor(rnd() * (cut - SEEN)); look((k) => all[p - SEEN + k]); o[all[p]] -= 1; dh.fill(0); dx.fill(0);
      for (let i = 0; i < V; i++) { const e = o[i] / BATCH, r = i * HID; b0.g[i] += e; for (let j = 0; j < HID; j++) { B.g[r + j] += e * h[j]; dh[j] += e * B.v[r + j]; } }
      for (let i = 0; i < HID; i++) { const e = dh[i] * (1 - h[i] * h[i]), r = i * I; a0.g[i] += e; for (let j = 0; j < I; j++) { A.g[r + j] += e * x[j]; dx[j] += e * A.v[r + j]; } }
      for (let k = 0; k < SEEN; k++) { const c = ctx[k] * WIDE; for (let j = 0; j < WIDE; j++) E.g[c + j] += dx[k * WIDE + j]; }
    }
    const lr = .004 * (step < steps * .6 ? 1 : 1 - .85 * ((step / steps - .6) / .4)), c1 = 1 - .9 ** step, c2 = 1 - .999 ** step;
    for (const p of parts) for (let i = 0; i < p.v.length; i++) { const e = p.g[i]; p.m[i] = .9 * p.m[i] + .1 * e; p.s[i] = .999 * p.s[i] + .001 * e * e; p.v[i] -= (lr * (p.m[i] / c1)) / (Math.sqrt(p.s[i] / c2) + 1e-8); }
    if (step === steps || step % (step < 200 ? 20 : 50) === 0) say(step);
    if (performance.now() - pause > 60) { await new Promise((r) => setTimeout(r)); pause = performance.now(); if (stop || id !== turn) { if (id === turn) postMessage({ id, done: true, step }); return; } }
  }
  postMessage({ id, done: true, step: steps });
}
addEventListener('message', ({ data }) => { if (data.stop) { stop = true; return; } stop = false; turn = data.id; train(data.id, data.text, data.cut, data.steps); });
