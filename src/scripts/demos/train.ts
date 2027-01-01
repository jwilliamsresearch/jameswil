/** Trains a small language model while the reader watches. The work is in train.worker.ts. */
import { near, num, sharp } from './load'; import { texts } from './texts';
interface Point { step: number; seen: number; unseen: number }
const el = document.querySelector<HTMLElement>('[data-demo=train]')!, cv = el.querySelector('canvas')!, pick = el.querySelector('select')!, go = el.querySelector<HTMLButtonElement>('[data-go]')!, now = el.querySelector<HTMLElement>('[data-now]')!, first = el.querySelector<HTMLElement>('[data-first]')!, STEPS = 3000;
const put = (k: string, v: string) => { el.querySelector(`[data-out=${k}]`)!.textContent = v; };
near(el, async () => {
  const T = await texts(); let w: Worker | undefined, id = 0, on = false, pts: Point[] = []; const { g, fit } = sharp(cv, () => paint());
  function paint() {
    const W = cv.clientWidth, H = cv.clientHeight, l = 34, b = 24, top = 8, max = Math.max(20, ...pts.map((p) => Math.min(60, p.unseen))), x = (s: number) => l + (s / STEPS) * (W - l - 8), y = (v: number) => top + (1 - Math.log(Math.min(v, max)) / Math.log(max)) * (H - top - b); g.clearRect(0, 0, W, H); g.font = '12px "Hanken Grotesk", sans-serif'; g.lineWidth = 1; g.textBaseline = 'middle';
    for (const v of [1, 2, 5, 10, 20, 50]) if (v <= max) { g.strokeStyle = '#e4e2dc'; g.beginPath(); g.moveTo(l, y(v)); g.lineTo(W - 8, y(v)); g.stroke(); g.fillStyle = '#5a5f69'; g.textAlign = 'right'; g.fillText(String(v), l - 8, y(v)); } g.textBaseline = 'alphabetic'; for (const s of [0, 1000, 2000, 3000]) { g.textAlign = s ? s === STEPS ? 'right' : 'center' : 'left'; g.fillText(num(s), x(s), H - 6); }
    for (const [k, c] of [['seen', '#5f47e0'], ['unseen', '#ff2e6e']] as const) { g.strokeStyle = c; g.lineWidth = 2.5; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p) => g.lineTo(x(p.step), y(p[k]))); g.stroke(); }
  }
  const label = () => { go.textContent = on ? 'Stop' : pts.length ? 'Train it again' : 'Train it'; };
  const halt = () => { on = false; w?.postMessage({ stop: true }); label(); };
  const start = () => {
    if (!w) { w = new Worker(new URL('./train.worker.ts', import.meta.url), { type: 'module' }); w.addEventListener('message', ({ data: d }) => {
      if (d.id !== id) return; if (d.done) { on = false; label(); if (d.step < STEPS) { put('verdict', 'Stopped early.'); return; } const best = pts.reduce((a, p) => (p.unseen < a.unseen ? p : a), pts[0]), last = pts.at(-1)!; put('verdict', last.unseen > best.unseen * 1.06 ? `It did best on unseen text at round ${num(best.step)}, then got worse: it began learning this text by heart. More training can’t fix that. More text can.` : 'The two lines stayed close, so what it learned holds for text it had never seen.'); return; }
      pts.push(d); put('step', num(d.step)); put('guess', d.unseen < 9.95 ? d.unseen.toFixed(1) : num(d.unseen)); put('size', num(d.size)); put('time', `${(d.ms / 1000).toFixed(0)} s`); now.textContent = d.text; if (!d.step) first.textContent = d.text; paint(); }); }
    const t = T[pick.value]; id++; el.toggleAttribute('data-marks', /\p{M}/u.test(t.text)); pts = []; on = true; put('verdict', ''); put('chars', num(t.cut)); w.postMessage({ id, text: t.text, cut: t.cut, steps: STEPS }); label();
  };
  go.addEventListener('click', () => (on ? halt() : start())); pick.addEventListener('change', () => { put('chars', num(T[pick.value].cut)); start(); }); put('chars', num(T[pick.value].cut)); go.disabled = false; fit(); paint(); el.dataset.ready = '';
});
