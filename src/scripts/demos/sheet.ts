/** A messy spreadsheet, cleaned as it is typed. What can be settled is settled. What can't is left for a person. */
import { esc, num } from './load';
const el = document.querySelector<HTMLElement>('[data-demo=sheet]')!, box = el.querySelector('textarea')!, body = el.querySelector('tbody')!, log = el.querySelector<HTMLElement>('[data-log]')!;
const put = (k: string, v: string) => { el.querySelector(`[data-out=${k}]`)!.textContent = v; };
const MONTHS = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' '), CITIES: [RegExp, string][] = [[/^(to|t\.o\.?|tor|toronto)$/i, 'Toronto'], [/^(miss|mississauga|sauga)$/i, 'Mississauga'], [/^(ham|hamilton)$/i, 'Hamilton'], [/^(ott|ottawa)$/i, 'Ottawa'], [/^(mtl|montreal|montréal)$/i, 'Montréal']];
const split = (l: string) => { const o: string[] = []; let c = '', q = false; for (const x of l) if (x === '"') q = !q; else if (x === ',' && !q) { o.push(c); c = ''; } else c += x; o.push(c); return o.map((s) => s.trim()); };
const cap = (s: string) => s.toLowerCase().replace(/(^|[\s&-])\p{L}/gu, (c) => c.toUpperCase());
const real = (y: number, m: number, d: number) => { const t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? t.toISOString().slice(0, 10) : ''; };
function when(s: string): [string, string?] {
  let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/); if (m) return [real(+m[1], +m[2], +m[3])];
  m = s.match(/^([a-z]{3})[a-z]*\.? +(\d{1,2}),? +(\d{4})$/i); if (m) return [real(+m[3], MONTHS.indexOf(m[1].toLowerCase()) + 1, +m[2])]; m = s.match(/^(\d{1,2}) +([a-z]{3})[a-z]*\.?,? +(\d{4})$/i); if (m) return [real(+m[3], MONTHS.indexOf(m[2].toLowerCase()) + 1, +m[1])];
  m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2}|\d{4})$/); if (m) { const y = +m[3] < 100 ? 2000 + +m[3] : +m[3], a = +m[1], b = +m[2]; if (a > 12) return [real(y, b, a)]; if (b > 12 || a === b) return [real(y, a, b)]; return ['', `${s} could be ${b} ${cap(MONTHS[a - 1])} or ${a} ${cap(MONTHS[b - 1])}`]; } return [''];
}
function money(s: string) { const t = s.replace(/cad|\$|\s/gi, ''), m = t.match(/^(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(k)?$/i); return m ? +(m[1].replace(/,/g, '') + (m[2] ?? '')) * (m[3] ? 1000 : 1) : NaN; }
const key = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/\b(inc|ltd|co|limited|the)\b\.?/g, '').replace(/[^\p{L}\p{N}]/gu, '');
const run = () => {
  const lines = box.value.split('\n').filter((l) => l.trim()).slice(1, 201), ask: string[] = [], seen = new Map<string, number>(); let fixed = 0, dupes = 0; const out: string[] = [];
  lines.forEach((l, i) => {
    const c = split(l), [client = '', city = '', date = '', amount = ''] = c, row = i + 2, cell = (was: string, now: string, bad = '') => { if (bad) return `<td class="ask">${esc(bad)}</td>`; if (was !== now) fixed++; return `<td${was !== now ? ` class="new" title="Was: ${esc(was)}"` : ''}>${esc(now)}</td>`; };
    let name = client.replace(/\s+/g, ' '); if (name === name.toUpperCase() || name === name.toLowerCase()) name = cap(name); const where = city.replace(/[, ]+(on|ont|ontario|qc)\.?$/i, '').trim(), town = CITIES.find(([r]) => r.test(where))?.[1] ?? cap(where), [day, why] = when(date), sum = money(amount), k = `${key(client)}|${day || date}|${sum}`;
    if (key(client) && seen.has(k)) { dupes++; ask.push(`Row ${row} repeats row ${seen.get(k)}, so it was left out.`); return; } seen.set(k, row);
    if (!name) ask.push(`Row ${row} has no client.`); if (!day) ask.push(why ? `Row ${row}: ${why}.` : date ? `Row ${row}: “${date}” isn’t a date I can read.` : `Row ${row} has no date.`); if (Number.isNaN(sum)) ask.push(amount ? `Row ${row}: “${amount}” isn’t an amount.` : `Row ${row} has no amount.`);
    const f = Number.isNaN(sum) ? '' : sum.toFixed(2); out.push(`<tr>${cell(client, name, name ? '' : 'missing')}${cell(city, town, town ? '' : 'missing')}${cell(date, day, day ? '' : why ? 'which month?' : date ? 'unreadable' : 'missing')}${cell(amount, f, f ? '' : 'missing')}</tr>`);
  });
  body.innerHTML = out.join(''); put('rows', num(out.length)); put('fixed', num(fixed)); put('dupes', num(dupes)); put('ask', num(ask.length - dupes)); log.innerHTML = ask.map((a) => `<li>${esc(a)}</li>`).join('') || '<li>Nothing. Every row could be settled.</li>';
};
box.addEventListener('input', run); el.querySelector('[data-reset]')!.addEventListener('click', () => { box.value = box.defaultValue; run(); }); run(); el.dataset.ready = '';
