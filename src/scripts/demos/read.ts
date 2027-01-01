/** Finds the towns named in a piece of writing, keeps the words each came from, and says what else each could have been. */
import { esc, loadJson, near, num, sharp } from './load';
type Town = [string, string, number, number, number]; interface Data { towns: Town[]; old: Record<string, string>; land: number[][]; countries: Record<string, string> }
interface Found { said: string; at: number; can: Town[]; on: number; sure: boolean }
const el = document.querySelector<HTMLElement>('[data-demo=read]')!, cv = el.querySelector('canvas')!, box = el.querySelector('textarea')!, rows = el.querySelector<HTMLElement>('tbody')!, first = box.value;
const put = (k: string, v: string) => { el.querySelector(`[data-out=${k}]`)!.textContent = v; };
const flat = (s: string) => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
/** Words that start with a capital and are seldom a town, though a town somewhere has the name. */
const NOT = new Set('the from to of in on at by and but or a an he she it they we you i his her this that these those then when where while after before yes no mr mrs dr sir total monday tuesday wednesday thursday friday saturday sunday january february march april may june july august september october november december north south east west'.split(' '));
near(el, async () => {
  const D: Data = await loadJson('towns.json.gz'), by = new Map<string, Town[]>(), nations = new Map(Object.entries(D.countries).map(([k, v]) => [flat(v), k])); for (const t of D.towns) { const k = flat(t[0]); by.set(k, [...(by.get(k) ?? []), t]); } for (const [a, b] of Object.entries(D.old)) by.set(flat(a), [...(by.get(flat(b)) ?? []), ...(by.get(flat(a)) ?? [])]);
  let found: Found[] = [], lit = -1; const { g, fit } = sharp(cv, () => paint());
  const X = (lo: number) => ((lo + 170) / 360) * cv.clientWidth, Y = (la: number) => ((78 - la) / 134) * cv.clientHeight;
  function paint() {
    const W = cv.clientWidth; g.clearRect(0, 0, W, cv.clientHeight); g.fillStyle = '#d9d5c8'; for (const p of D.land) { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(X(p[i]), Y(p[i + 1])); g.fill(); }
    const spot = found.map((f) => { const t = f.can[f.on]; return [X(t[3]), Y(t[2])]; }); g.strokeStyle = '#ff2e6e'; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath();
    spot.forEach(([x, y], i) => { if (!i) { g.moveTo(x, y); return; } const [a, b] = spot[i - 1]; if (Math.abs(x - a) > W / 2) { const d = x > a ? -W : W; g.lineTo(x + d, y); g.moveTo(a - d, b); g.lineTo(x, y); } else g.lineTo(x, y); }); g.stroke();
    spot.forEach(([x, y], i) => { g.beginPath(); g.arc(x, y, i === lit ? 9 : 5, 0, 7); g.fillStyle = found[i].sure ? '#16181d' : '#c77700'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); });
  }
  const run = () => {
    const text = box.value.slice(0, 8000), miss: string[] = []; found = []; lit = -1; const named = new Set<string>(); const low = ` ${flat(text).replace(/[^\p{L}]+/gu, ' ')} `; for (const [n, k] of nations) if (low.includes(` ${n} `)) named.add(k);
    // runs of words that each start with a capital, such as Hong Kong
    for (const m of text.matchAll(/\p{Lu}[\p{L}\p{M}'’.-]*(?:[ \n]+(?:de |del |la |le |of )?\p{Lu}[\p{L}\p{M}'’.-]*)*/gu)) {
      const w = [...m[0].matchAll(/[^ \n]+/g)].map((x) => ({ s: x[0].replace(/[.'’]+$|['’]s$/, ''), at: m.index + x.index })); let left: string[] = [];
      for (let i = 0; i < w.length;) {
        let n = Math.min(4, w.length - i), can: Town[] | undefined; for (; n; n--) { const s = w.slice(i, i + n).map((x) => x.s).join(' '); if (n === 1 && NOT.has(flat(s))) { can = undefined; n = 0; break; } can = by.get(flat(s)); if (can) break; }
        if (can) { const said = text.slice(w[i].at, w[i + n - 1].at + w[i + n - 1].s.length), home = can.filter((t) => named.has(t[1])), list = home.length && home.length < can.length ? [...home, ...can.filter((t) => !named.has(t[1]))] : can; found.push({ said, at: w[i].at, can: list.slice(0, 12), on: 0, sure: list.length === 1 || list[0][4] >= list[1][4] * 15 }); i += n; } else { if (!NOT.has(flat(w[i].s))) left.push(w[i].s); else if (left.length) { miss.push(left.join(' ')); left = []; } i++; }
      }
      if (left.length && !nations.has(flat(left.join(' ')))) miss.push(left.join(' '));
    }
    found = found.slice(0, 40); const list = [...new Set(miss)].slice(0, 8); put('miss', list.length ? `Not placed: ${list.join(', ')}. They may be people, regions or places that aren’t towns.` : ''); draw();
  };
  const draw = () => {
    const text = box.value; put('count', num(found.length)); put('doubt', num(found.filter((f) => !f.sure).length)); put('other', num(found.reduce((s, f) => s + f.can.length - 1, 0)));
    rows.innerHTML = found.map((f, i) => { const a = text.slice(Math.max(0, f.at - 26), f.at), b = text.slice(f.at + f.said.length, f.at + f.said.length + 26), name = (t: Town) => `${t[0]}, ${D.countries[t[1]] ?? t[1]}`; return `<tr data-i="${i}"${f.sure ? '' : ' class="ask"'}><td>${f.can.length > 1 ? `<select aria-label="Which ${esc(f.said)}?">${f.can.map((t, k) => `<option value="${k}"${k === f.on ? ' selected' : ''}>${esc(name(t))}${f.can.filter((u) => u[1] === t[1]).length > 1 ? ` (${num(t[4])},000 people)` : ''}</option>`).join('')}</select>` : esc(name(f.can[0]))}</td><td>${f.at > 26 ? '…' : ''}${esc(a)}<mark>${esc(f.said)}</mark>${esc(b)}…</td></tr>`; }).join('') || '<tr><td colspan="2">No towns found. Try naming a few.</td></tr>'; paint();
  };
  rows.addEventListener('change', (e) => { const s = e.target as HTMLSelectElement, f = found[+s.closest<HTMLElement>('tr')!.dataset.i!]; f.on = +s.value; f.sure = true; const said = flat(f.said); found.forEach((x) => { if (flat(x.said) === said) { x.on = f.on; x.sure = true; } }); draw(); });
  rows.addEventListener('pointerover', (e) => { const t = (e.target as Element).closest<HTMLElement>('tr[data-i]'); const i = t ? +t.dataset.i! : -1; if (i !== lit) { lit = i; paint(); } }); rows.addEventListener('pointerleave', () => { lit = -1; paint(); });
  let wait = 0; box.addEventListener('input', () => { clearTimeout(wait); wait = window.setTimeout(run, 150); }); el.querySelector('[data-back]')!.addEventListener('click', () => { box.value = first; run(); }); fit(); run(); el.dataset.ready = '';
});
