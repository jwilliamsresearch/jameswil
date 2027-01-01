/** The same passage cut up by a large model's vocabulary, and by one learned here from that language's own text. */
import { esc, near, num, sharp } from './load'; import { texts } from './texts';
const el = document.querySelector<HTMLElement>('[data-demo=pieces]')!, cv = el.querySelector('canvas')!, pick = el.querySelector('select')!, many = el.querySelector<HTMLInputElement>('input')!, MAX = +many.max;
const put = (k: string, v: string) => { el.querySelector(`[data-out=${k}]`)!.textContent = v; };
/** Words, each kept with the space before it. Tibetan has no spaces between words, so it is cut at its own mark. */
const words = (t: string): string[] => t.match(/ ?[^ ་]+་?| /g) ?? [];
/** Byte-pair encoding: join the commonest pair of neighbours, again and again. */
function learn(t: string) {
  const c = new Map<string, number>(); for (const w of words(t)) c.set(w, (c.get(w) ?? 0) + 1); const list = [...c].map(([w, n]) => ({ p: [...w], n })), rules: [string, string][] = [];
  while (rules.length < MAX) { const q = new Map<string, number>(); for (const { p, n } of list) for (let i = 1; i < p.length; i++) { const k = `${p[i - 1]}\u0000${p[i]}`; q.set(k, (q.get(k) ?? 0) + n); } let best = '', m = 1; for (const [k, n] of q) if (n > m) { m = n; best = k; } if (!best) break; const [a, b] = best.split('\u0000') as [string, string]; rules.push([a, b]); for (const w of list) join(w.p, a, b); } return rules;
}
function join(p: string[], a: string, b: string) { for (let i = 1; i < p.length; i++) if (p[i - 1] === a && p[i] === b) p.splice(i - 1, 2, a + b); }
near(el, async () => {
  const T = await texts(), kept = new Map<string, number[]>(); let line: number[] = [], theirs = 0, rules: [string, string][] = [], held: string[] = []; const { g, fit } = sharp(cv, () => paint());
  const cut = (k: number) => { const memo = new Map<string, string[]>(); return held.flatMap((w) => { let p = memo.get(w); if (!p) { p = [...w]; for (let i = 0; i < k && p.length > 1; i++) join(p, ...rules[i]); memo.set(w, p); } return p; }); };
  const TINT = ['#e3dbfb', '#cfeedd', '#fbe5a2', '#ffd3e0', '#d8e4ff'], /** An accent cut from its letter can't be drawn alone, so it goes back with the letter, and the number says how many pieces that made. */
    whole = (p: [string, number][]) => { const o: [string, number][] = []; for (const [s, k] of p) if (o.length && /^\p{M}/u.test(s)) { const q = o[o.length - 1]; o[o.length - 1] = [q[0] + s, q[1] + k]; } else o.push([s, k]); return o; }, show = (p: [string, number][]) => { let n = 0, len = 0; const o: string[] = []; for (const [s, k] of whole(p)) { if ((len += s.length) > 330) break; o.push(`<span style="background:${TINT[n++ % 5]}">${esc(s)}${k > 1 ? `<sub>${k}</sub>` : ''}</span>`); } return o.join(''); };
  function paint() {
    const W = cv.clientWidth, H = cv.clientHeight, l = 46, b = 24, max = Math.max(theirs, line[0] ?? 1), x = (i: number) => l + (i / MAX) * (W - l - 10), y = (v: number) => 10 + (1 - v / max) * (H - 10 - b); g.clearRect(0, 0, W, H); g.font = '12px "Hanken Grotesk", sans-serif'; g.fillStyle = '#5a5f69'; g.strokeStyle = '#e4e2dc'; g.lineWidth = 1; for (const v of [0, .5, 1]) { g.beginPath(); g.moveTo(l, y(v * max)); g.lineTo(W - 10, y(v * max)); g.stroke(); g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText(num(v * max), l - 8, y(v * max)); } g.textBaseline = 'alphabetic'; for (const v of [0, 200, 400, 600]) { g.textAlign = v ? v === MAX ? 'right' : 'center' : 'left'; g.fillText(String(v), x(v), H - 6); }
    g.strokeStyle = '#16181d'; g.lineWidth = 2; g.setLineDash([3, 6]); g.beginPath(); g.moveTo(l, y(theirs)); g.lineTo(W - 10, y(theirs)); g.stroke(); g.setLineDash([]); g.strokeStyle = '#1d8a55'; g.lineWidth = 3; g.beginPath(); line.forEach((v, i) => g.lineTo(x(i * 20), y(v))); g.stroke(); const k = +many.value; g.beginPath(); g.arc(x(k), y(line[Math.round(k / 20)] ?? 0), 6, 0, 7); g.fillStyle = '#1d8a55'; g.fill();
  }
  const mark = () => { const k = Math.min(+many.value, rules.length), p = cut(k); el.querySelector('[data-ours]')!.innerHTML = show(p.map((s) => [s, 1])); put('many', num(k)); put('ours', num(p.length)); const d = 1 - p.length / theirs; put('change', d > .005 ? `${Math.round(d * 100)}% fewer` : d < -.005 ? `${Math.round(-d * 100)}% more` : 'the same'); paint(); };
  const run = () => {
    const t = T[pick.value]; rules = learn(t.text.slice(0, t.cut)); held = words(t.text.slice(t.cut)); theirs = t.qwen!.reduce((s, q) => s + q[1], 0);
    line = kept.get(pick.value) ?? Array.from({ length: MAX / 20 + 1 }, (_, i) => cut(Math.min(i * 20, rules.length)).length); kept.set(pick.value, line); el.querySelector('[data-theirs]')!.innerHTML = show(t.qwen!); put('theirs', num(theirs)); put('chars', num(t.cut)); mark();
  };
  pick.addEventListener('change', run); many.addEventListener('input', mark); fit(); run(); el.dataset.ready = '';
});
