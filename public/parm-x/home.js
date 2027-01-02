// Home: each part of the page has its own map, its own view of the model and its own colour.
import { Scene } from './scene.js';
const $ = (q) => document.querySelector(q), root = document.documentElement, small = matchMedia('(max-width: 760px)');
const VIEWS = { top: [-28, 34, .96], flood: [14, 40, 1.08], buses: [-20, 52, 1.06], reach: [10, 52, 1.1], sun: [30, 32, .98], compare: [0, 56, 1.06], night: [-24, 32, 1.02] };
const view = (id) => { const [turn, tilt, zoom] = VIEWS[id]; return small.matches ? { turn, tilt: tilt + 6, zoom: zoom * 1.02, x: 0, y: .04, wide: .9 } : { turn, tilt, zoom, x: .41, y: id === 'top' ? .03 : -.04, wide: 1.12 }; };
let scene = null, here = '', mine = null;
function light(on, chosen) { if (chosen) mine = on; root.classList.toggle('dark', !on); document.body.style.setProperty('--field', on ? getComputedStyle($(`#${here || 'top'}`)).getPropertyValue('--c') || '#ffc93d' : '#16181d'); $('.switch').setAttribute('aria-pressed', String(on)); scene?.light(on); }
const mark = (n) => document.querySelectorAll('.maps button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.map === n)));
const slider = $('#edge'), slide = () => { slider.style.setProperty('--at', `${slider.value}%`); scene?.split('day', 'night', slider.value / 100); };
function arrive(id) {
  if (id === here) return; here = id; if (id === 'top') mine = null; light(id === 'night' ? false : mine ?? true); if (!scene) return;
  scene.look(view(id)); if (id === 'compare') { scene.hand = null; slide(); } else { const m = { top: 'day' }[id] || id; scene.show(m); if (id === 'top') mark(m); }
}
try { scene = new Scene($('#table'), view('top')); } catch { root.classList.add('flat'); }
if (scene) {
  scene.look(view('top')); scene.ready.then(() => { scene.show('day'); setTimeout(() => scene.on(), 500); for (const [i, n] of ['flood', 'buses', 'reach', 'sun', 'night'].entries()) setTimeout(() => scene.get(n).catch(() => {}), 2500 + i * 500); }, () => root.classList.add('flat'));
  document.querySelectorAll('.maps button').forEach((b) => { b.onclick = () => { mark(b.dataset.map); scene.show(b.dataset.map); light(b.dataset.map !== 'night', true); }; });
  slider.oninput = slide; small.addEventListener('change', () => scene.look(view(here)));
}
$('.switch').onclick = () => light(root.classList.contains('dark'), true);
const parts = [...document.querySelectorAll('.scene')], look = () => { const mid = innerHeight * .55, p = parts.findLast((s) => s.getBoundingClientRect().top < mid) || parts[0]; arrive(p.id); };
addEventListener('scroll', look, { passive: true }); addEventListener('resize', look); look(); globalThis.parmx = scene;
