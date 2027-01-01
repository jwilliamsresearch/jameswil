/**
 * The holidays on the opening page. Everything happens in the model's own space, over its own places: fireworks burst above
 * Amsterdam and light its tiles, lanterns rise from the towns, snow settles on the hexagons. The more places a tile has, the more
 * likely something is to start from it. Opening.astro loads this only on the days in data/holidays.ts.
 */
import { moonAt, type Scene } from '../data/holidays';
import { Camera, Relief, loadTiles, topOf, type Box, type Light, type Tile, type V3 } from './tiles';

interface Look { night: [number, number, number]; dim: number; stars: number; sky: V3 }
const NIGHT: [number, number, number] = [15, 27, 104];
/** The panel's colour, how bright the model stays, how many stars, and the light that falls on every tile. */
export const LOOKS: Record<Scene, Look> = {
  newyear: { night: NIGHT, dim: .4, stars: 90, sky: [.05, .08, .26] }, canada: { night: NIGHT, dim: .4, stars: 90, sky: [.62, .62, .74] },
  bonfire: { night: [14, 21, 78], dim: .33, stars: 110, sky: [.04, .05, .18] }, lunar: { night: [22, 26, 104], dim: .38, stars: 110, sky: [.06, .05, .24] }, eid: { night: [12, 38, 96], dim: .38, stars: 130, sky: [.02, .1, .24] },
  ramadan: { night: [11, 20, 72], dim: .27, stars: 260, sky: [.03, .06, .2] }, snow: { night: [38, 66, 168], dim: .84, stars: 0, sky: [0, 0, 0] },
  halloween: { night: [27, 14, 62], dim: .25, stars: 150, sky: [0, 0, 0] },
  gis: { night: [35, 67, 220], dim: 1, stars: 0, sky: [0, 0, 0] }, walk: { night: [24, 82, 176], dim: 1, stars: 0, sky: [0, 0, 0] }, earth: { night: [21, 86, 160], dim: 1, stars: 0, sky: [0, 0, 0] },
};

const TAU = Math.PI * 2, between = (a: number, b: number) => a + Math.random() * (b - a), pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)], clamp = (x: number) => Math.min(1, Math.max(0, x)), smooth = (a: number, b: number, x: number) => { const y = clamp((x - a) / (b - a)); return y * y * (3 - 2 * y); };
const rgb = (hex: string): V3 => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as V3, times = (c: V3, k: number): V3 => [c[0] * k, c[1] * k, c[2] * k];
type Pen = CanvasRenderingContext2D;
function layer(panel: HTMLElement, name: string, behind = false) { const cv = document.createElement('canvas'); cv.className = `sky ${name}`; cv.setAttribute('aria-hidden', 'true'); if (behind) panel.prepend(cv); else panel.querySelector('.say')!.before(cv); return cv; }
/** A picture drawn once and stamped many times. */
function stamp(w: number, h: number, draw: (g: Pen) => void) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d')!; g.lineJoin = g.lineCap = 'round'; draw(g); return cv; }
const glow = (c: string) => stamp(128, 128, (g) => { const f = g.createRadialGradient(64, 64, 0, 64, 64, 64); f.addColorStop(0, `${c}cc`); f.addColorStop(.25, `${c}55`); f.addColorStop(.6, `${c}14`); f.addColorStop(1, `${c}00`); g.fillStyle = f; g.fillRect(0, 0, 128, 128); });

/** A round paper lantern, with ribs, gold ends and a tassel. */
const paper = (c: string, deep: string) => stamp(120, 170, (g) => {
  const f = g.createRadialGradient(60, 70, 4, 60, 66, 58); f.addColorStop(0, '#ffe9a8'); f.addColorStop(.35, c); f.addColorStop(1, deep); g.fillStyle = f; g.beginPath(); g.ellipse(60, 64, 54, 44, 0, 0, TAU); g.fill();
  g.strokeStyle = '#ffd56a66'; g.lineWidth = 2; for (const w of [14, 32, 46]) { g.beginPath(); g.ellipse(60, 64, w, 44, 0, 0, TAU); g.stroke(); }
  g.fillStyle = '#ffcf3a'; g.fillRect(38, 14, 44, 10); g.fillRect(38, 104, 44, 10); g.strokeStyle = '#ffcf3a'; g.lineWidth = 3; g.beginPath(); g.moveTo(60, 14); g.lineTo(60, 2); for (const x of [50, 57, 63, 70]) { g.moveTo(60, 114); g.lineTo(x, 164); } g.stroke();
});
/** A fanous: a brass lantern with a dome and coloured glass. */
const fanous = (glass: string, deep: string) => stamp(120, 170, (g) => {
  const shape = (...p: number[]) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); };
  g.strokeStyle = '#ffd97a'; g.lineWidth = 5; g.beginPath(); g.arc(60, 13, 9, 0, TAU); g.stroke();
  g.fillStyle = '#f2b93c'; g.beginPath(); g.moveTo(60, 20); g.bezierCurveTo(66, 38, 92, 38, 94, 60); g.lineTo(26, 60); g.bezierCurveTo(28, 38, 54, 38, 60, 20); g.fill(); g.fillStyle = '#c98a1e'; g.fillRect(20, 58, 80, 8);
  const f = g.createRadialGradient(60, 104, 3, 60, 104, 48); f.addColorStop(0, '#fff6cf'); f.addColorStop(.4, glass); f.addColorStop(1, deep); g.fillStyle = f; shape(24, 66, 96, 66, 86, 142, 34, 142); g.fill();
  g.strokeStyle = '#f2b93c'; g.lineWidth = 4; g.stroke(); g.beginPath(); g.moveTo(47, 66); g.lineTo(51, 142); g.moveTo(73, 66); g.lineTo(69, 142); g.moveTo(27, 88); g.lineTo(93, 88); g.stroke(); g.fillStyle = '#f2b93c'; shape(30, 142, 90, 142, 98, 158, 22, 158); g.fill();
});
interface World { tiles: Tile[]; cam: Camera; t: number; phone: boolean; box: Box; w: number; h: number; on: number; any(even?: boolean): Tile }
interface Act { step(dt: number, o: World): void; draw(g: Pen, o: World): void; /** What is behind the model. */ behind?(g: Pen, o: World): void; lights?(o: World): Light[] }

/** Rockets go up from the towns. `fires` also lights bonfires on a few of them. */
function fireworks(palettes: string[][], fires: V3[] = []): Act {
  interface Spark { p: V3; v: V3; age: number; life: number; c: string; size: number }
  interface Rocket { p: V3; from: number; to: number; age: number; time: number; cs: string[] }
  interface Flash { p: V3; c: V3; age: number }
  let rockets: Rocket[] = [], sparks: Spark[] = [], flashes: Flash[] = [], wait = .2; const DRAG = 1.9, FALL = 1.05, halo = glow('#ff9a3a'), beat = fires.map(() => Math.random() * 9);
  const height = (o: World, s: Tile) => { const y = o.box.y + o.box.h * between(.13, .36); let a = topOf(s, o.t) + .7, b = 9; if (o.cam.see(s.x, s.y, a)[1] < y) return a; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (o.cam.see(s.x, s.y, m)[1] > y) a = m; else b = m; } return a; };
  const burst = (r: Rocket, o: World) => {
    const p: V3 = [r.p[0], r.p[1], r.to], reach = between(1.25, 2.1) * DRAG * (o.phone ? 1.45 : 1), size = o.phone ? .8 : 1, spark = (v: V3, c: string, life = between(1.4, 2.5)) => sparks.push({ p: [...p], v, age: 0, life, c, size: between(1.4, 2.6) * size });
    flashes.push({ p, c: rgb(r.cs[0]).map((v, i) => (v + rgb(r.cs[1])[i]) / 2) as V3, age: 0 });
    const ring = Math.random() < .14, n = o.phone ? 100 : 210;
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, z = ring ? between(-.05, .05) : between(-1, 1), k = reach * between(.82, 1.05), q = Math.sqrt(1 - z * z); spark([Math.cos(a) * q * k, Math.sin(a) * q * k, z * k], r.cs[i % r.cs.length]); }
  };
  return {
    step(dt, o) {
      if (o.on && (wait -= dt) <= 0) for (let k = Math.random() < .35 ? 2 : 1; k--; wait = between(.5, 1.25)) { let s = o.any(); for (let i = 0; i < 9 && !o.phone && o.cam.see(s.x, s.y, 2)[0] < o.w * .46; i++) s = o.any(); /* clear of the words */ const z = topOf(s, o.t); rockets.push({ p: [s.x, s.y, z], from: z, to: height(o, s), age: 0, time: between(.75, 1.05), cs: pick(palettes) }); }
      rockets = rockets.filter((r) => { r.age += dt; const k = Math.min(1, r.age / r.time); r.p[2] = r.from + (r.to - r.from) * (1 - (1 - k) ** 2); if (k < 1) return true; burst(r, o); return false; });
      const slow = Math.exp(-DRAG * dt); sparks = sparks.filter((s) => { if ((s.age += dt) >= s.life) return false; for (const i of [0, 1, 2]) { s.v[i] *= slow; s.p[i] += s.v[i] * dt; } s.v[2] -= FALL * dt; return true; });
      flashes = flashes.filter((f) => (f.age += dt) < 1.7);
      fires.forEach((f, i) => { beat[i] += dt; if (o.on && Math.random() < dt * 16) sparks.push({ p: [f[0] + between(-.09, .09), f[1] + between(-.09, .09), f[2] + between(.1, .4)], v: [between(-.4, .4), between(-.2, .2), between(1.6, 3.4)], age: 0, life: between(.7, 1.9), c: pick(['#ffb13a', '#ff7a2a', '#ffe08a']), size: 1.3 }); });
    },
    draw(g, o) {
      fires.forEach((f, i) => {
        const b = beat[i], [x, y, u] = o.cam.see(...f), s = u * (o.phone ? .44 : .28); g.globalCompositeOperation = 'lighter'; g.globalAlpha = o.on * (.85 + .15 * Math.sin(b * 11)); g.drawImage(halo, x - s * 3.4, y - s * 3.9, s * 6.8, s * 6.8);
        // tongues of flame, each swaying by itself
        for (const [c, k, n] of [['#e8431a', 1, 5], ['#d9661a', .72, 4], ['#c98a3a', .4, 2]] as const) { g.fillStyle = c; g.globalAlpha = o.on * .75; for (let j = 0; j < n; j++) { const at = (j - (n - 1) / 2) / n, tall = s * k * (2 - Math.abs(at) * 2.4 + .4 * Math.sin(b * (7 + j) + j * 2.1 + i)), sway = s * .2 * Math.sin(b * 5 + j * 1.7), wide = s * .26 * k + .6, cx = x + at * s * k * 1.05, foot = y + s * .1 - Math.abs(at) * s * .22; g.beginPath(); g.moveTo(cx + sway, foot - tall); g.bezierCurveTo(cx + wide * .1, foot - tall * .6, cx + wide * 1.7, foot - tall * .28, cx + wide * .6, foot - wide * .2); g.quadraticCurveTo(cx, foot + wide * .35, cx - wide * .6, foot - wide * .2); g.bezierCurveTo(cx - wide * 1.7, foot - tall * .28, cx - wide * .1, foot - tall * .6, cx + sway, foot - tall); g.fill(); } }
      });
      g.globalCompositeOperation = 'source-over';
      for (const r of rockets) { const [x, y] = o.cam.see(...r.p), v = (2 * (r.to - r.from) * (1 - r.age / r.time)) / r.time, [u, w] = o.cam.see(r.p[0], r.p[1], r.p[2] - v * .06 - .02); g.globalAlpha = .85 * o.on; g.strokeStyle = r.cs[0]; g.lineWidth = o.phone ? 1.5 : 2; g.beginPath(); g.moveTo(x, y); g.lineTo(u, w); g.stroke(); }
      for (const s of sparks) {
        const left = (1 - (s.age / s.life) ** 2) * o.on, [x, y] = o.cam.see(...s.p); g.strokeStyle = s.c;
        // a long faint tail with a short bright head
        for (const [tail, alpha, width] of [[.2, .35, .7], [.05, 1, 1]]) { const [u, v] = o.cam.see(s.p[0] - s.v[0] * tail, s.p[1] - s.v[1] * tail, s.p[2] - s.v[2] * tail); g.globalAlpha = left * alpha; g.lineWidth = s.size * width; g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); }
      }
    },
    lights: () => [...fires.map((f, i): Light => ({ p: [f[0], f[1], f[2] + .5], c: times([1, .42, .1], 1.15 + .2 * Math.sin(beat[i] * 11) + .12 * Math.sin(beat[i] * 17)), r: 1.15 })), ...flashes.map((f): Light => ({ p: f.p, c: times(f.c, 1.5 * (1 - f.age / 1.7) ** 2 * Math.min(1, f.age * 6)), r: 4.6 }))],
  };
}

/** Lanterns leave the towns and drift up. */
function lanterns(kinds: HTMLCanvasElement[], light: string, warm: V3): Act {
  interface Lantern { x: number; y: number; z: number; top: number; age: number; speed: number; size: number; sway: number; kind: HTMLCanvasElement }
  let up: Lantern[] = [], wait = 0; const halo = glow(light), shown = (l: Lantern, o: World) => Math.min(1, l.age / 1.2) * smooth(l.top, l.top - 1.3, l.z) * o.on;
  return {
    step(dt, o) {
      if (o.on && (wait -= dt) <= 0 && up.length < (o.phone ? 34 : 72)) { const s = o.any(true), z = topOf(s, o.t); up.push({ x: s.x, y: s.y, z, top: z + between(3.6, 6.5), age: 0, speed: between(.26, .46), size: between(.34, .64), sway: Math.random() * TAU, kind: pick(kinds) }); wait = between(.05, .28) * (o.phone ? 1.7 : 1); }
      up = up.filter((l) => { l.age += dt; l.z += l.speed * dt; l.x += Math.sin(l.age * .5 + l.sway) * .05 * dt + .035 * dt; return l.z < l.top; });
    },
    draw(g, o) {
      // the far ones first
      for (const l of [...up].sort((a, b) => b.y - a.y)) { const [x, y, u] = o.cam.see(l.x, l.y, l.z), h = l.size * u * (o.phone ? 1.55 : 1), a = shown(l, o) * smooth(34, 96, y), tilt = Math.sin(l.age * .9 + l.sway) * .07; if (a <= 0) continue;
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * (.62 + .08 * Math.sin(l.age * 6 + l.sway)); g.drawImage(halo, x - h * 1.6, y - h * 1.6, h * 3.2, h * 3.2); g.globalCompositeOperation = 'source-over'; g.globalAlpha = a; g.save(); g.translate(x, y); g.rotate(tilt); g.drawImage(l.kind, -h * .353, -h * .45, h * .706, h); g.restore(); }
    },
    // the lowest ones are the ones that light the ground
    lights: (o) => [...up].sort((a, b) => a.z - b.z).slice(0, 22).map((l) => ({ p: [l.x, l.y, l.z], c: times(warm, 1.15 * shown(l, o)), r: 1.05 })),
  };
}

/** A still night: the moon as it is tonight, over the North Sea, and lights in the towns. */
function moonlight(date: Date): Act {
  const { lit, growing } = moonAt(date), halo = glow('#cfdcff'), lamp = glow('#ffc56b'); let clock = 0, homes: { s: Tile; k: number }[] = [];
  return {
    step(dt, o) { clock += dt; if (!homes.length) homes = [...o.tiles].sort((a, b) => b.tall - a.tall).slice(0, 420).filter((_, i) => i % 3 === 0).map((s) => ({ s, k: Math.random() * TAU })); },
    draw(g, o) {
      const x = o.box.x + o.box.w * (o.phone ? .3 : .325), y = Math.max(o.box.y + o.box.h * .17, 118), r = o.phone ? 25 : Math.max(30, o.box.w * .034);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = o.on * (.3 + .45 * lit); g.drawImage(halo, x - r * 4.5, y - r * 4.5, r * 9, r * 9); g.globalCompositeOperation = 'source-over'; g.globalAlpha = o.on;
      g.save(); g.translate(x, y); g.rotate(growing ? .42 : -.42); g.fillStyle = '#17245f'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
      // the lit side is on the right while it grows, as it looks from the north, and the edge of the shadow is half an ellipse
      if (!growing) g.scale(-1, 1); const k = 1 - 2 * Math.max(.025, lit); g.fillStyle = '#f7f3e3'; g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); g.ellipse(0, 0, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, k > 0); g.fill();
      g.clip(); g.fillStyle = '#d9d3bd'; g.globalAlpha = o.on * .55; for (const [u, v, w] of [[.35, -.35, .2], [.62, .1, .13], [.2, .25, .24], [-.35, -.2, .28], [-.45, .4, .16], [.5, .55, .1]]) { g.beginPath(); g.arc(u * r, v * r, w * r, 0, TAU); g.fill(); } g.restore();
      g.globalCompositeOperation = 'lighter'; for (const { s, k } of homes) { const [u, v, n] = o.cam.see(s.x, s.y, topOf(s, o.t)), d = n * (.1 + .16 * s.tall) * (o.phone ? 1.5 : 1); g.globalAlpha = o.on * smooth(.6, 3, clock - k * .3) * (.5 + .22 * Math.sin(clock * .8 + k)); g.drawImage(lamp, u - d, v - d, d * 2, d * 2); }
      g.globalCompositeOperation = 'source-over';
    },
    lights: (o) => [{ p: [-7, 5, 7], c: times([.55, .68, 1], (.25 + .75 * lit) * .55), r: 14 }, ...homes.slice(0, 20).map(({ s, k }): Light => ({ p: [s.x, s.y - .12, topOf(s, o.t) + .16], c: times([1, .6, .22], .5 + .1 * Math.sin(clock * .8 + k)), r: .4 }))],
  };
}

/** Snow falls on the country and stays. The rest falls past it. */
function snowfall(relief: Relief): Act {
  interface Flake { p: V3; land: number; age: number; size: number; sway: number }
  interface Near { x: number; y: number; size: number; sway: number }
  let over: Flake[] = [], past: Near[] = [], clock = 0;
  return {
    step(dt, o) {
      clock += dt; relief.amount = 1.05 * smooth(-9, 24, clock); const breeze = .12 + .1 * Math.sin(clock * .23);
      if (!past.length) past = Array.from({ length: o.phone ? 55 : 130 }, () => ({ x: Math.random(), y: Math.random(), size: between(.9, 3.1), sway: Math.random() * TAU }));
      const most = o.phone ? 130 : 330; while (over.length < most) { const s = pick(o.tiles), land = topOf(s, o.t); over.push({ p: [s.x, s.y, land + between(clock < .1 ? 0 : 3.5, 6)], land, age: 0, size: between(.011, .03), sway: Math.random() * TAU }); }
      over = over.filter((f) => { f.age += dt; f.p[2] -= (.4 + f.size * 11) * dt; f.p[0] += (breeze * .5 + Math.sin(clock * 1.1 + f.sway) * .12) * dt; return f.p[2] > f.land; });
      for (const f of past) { f.y += ((14 + f.size * 17) / o.h) * dt; f.x += ((breeze * 60 + Math.sin(clock * .9 + f.sway) * 9) / o.w) * dt; if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); } if (f.x > 1.02) f.x -= 1.04; }
    },
    draw(g, o) {
      g.fillStyle = '#fff'; for (const f of past) { g.globalAlpha = o.on * (.3 + f.size * .17); g.beginPath(); g.arc(f.x * o.w, f.y * o.h, f.size * (o.phone ? .8 : 1), 0, TAU); g.fill(); }
      for (const f of over) { const [x, y, u] = o.cam.see(...f.p); g.globalAlpha = o.on * Math.min(.95, f.age * 1.5); g.beginPath(); g.arc(x, y, f.size * u * (o.phone ? 1.4 : 1), 0, TAU); g.fill(); }
    },
  };
}

/** Waves run out from Amsterdam and leave the country as another map. `order` is the maps in turn, from look() in tiles.ts. */
function waves(relief: Relief, order: [number, number][]): Act {
  let at = 0, clock = -.8; relief.front = -2;
  return { step(dt) { clock += dt; relief.time += dt; const [map, stay] = order[at % order.length]; relief.is = map; relief.front = -1 + Math.max(0, clock) * 3.4; if (relief.front > 9) { relief.was = map; if (clock > 2.95 + stay) { at++; clock = 0; relief.front = -2; relief.is = order[at % order.length][0]; } } }, draw() {} };
}

/** Which tiles make up the word GIS, written across the country. */
function word(text: string) {
  const w = 460, h = 200, g = stamp(w, h, (g) => { g.font = `800 190px ${getComputedStyle(document.body).fontFamily}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#000'; g.fillText(text, w / 2, 168, w - 20); }).getContext('2d')!, ink = g.getImageData(0, 0, w, h).data, a = (-5.5 * Math.PI) / 180;
  return (s: Tile) => { const x = s.x - .85, y = s.y - .55, u = x * Math.cos(a) - y * Math.sin(a) * -1, v = -x * Math.sin(a) + y * Math.cos(a), i = Math.round(w / 2 + (u / 5.2) * w), j = Math.round(h / 2 - (v / 3.4) * h); return i >= 0 && i < w && j >= 0 && j < h && ink[(j * w + i) * 4 + 3] > 128; };
}

/** Halloween: the country at night under a harvest moon, which now and then turns into a pumpkin with a candle in it. */
const PUMPKIN = stamp(200, 190, (g) => {
  const lobe = (x: number, w: number, c: string) => { const f = g.createRadialGradient(x - w * .2, 84, 4, x, 108, 78); f.addColorStop(0, c); f.addColorStop(1, '#8f2f06'); g.fillStyle = f; g.beginPath(); g.ellipse(x, 110, w, 66, 0, 0, TAU); g.fill(); };
  lobe(48, 38, '#f07a18'); lobe(152, 38, '#f07a18'); lobe(72, 38, '#ff8f24'); lobe(128, 38, '#ff8f24'); lobe(100, 36, '#ffa033'); g.strokeStyle = '#4e7a2c'; g.lineWidth = 13; g.beginPath(); g.moveTo(100, 50); g.quadraticCurveTo(98, 28, 114, 16); g.stroke();
  const face = (c: string, grow: number) => { g.fillStyle = g.strokeStyle = c; g.lineWidth = grow; for (const p of [[58, 98, 88, 94, 74, 68], [142, 98, 112, 94, 126, 68], [92, 114, 108, 114, 100, 100], [40, 118, 62, 128, 68, 140, 80, 132, 100, 136, 112, 148, 122, 133, 138, 128, 160, 118, 146, 146, 126, 158, 116, 150, 104, 162, 82, 158, 76, 150, 56, 146]]) { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); g.stroke(); } };
  face('#7a2404', 7); face('#ffe27a', 1);
});
const GHOST = stamp(150, 200, (g) => {
  const f = g.createLinearGradient(0, 10, 0, 195); f.addColorStop(0, '#f6f4ff'); f.addColorStop(.55, '#cfd2ffcc'); f.addColorStop(1, '#b7b8ff00'); g.fillStyle = f; g.beginPath(); g.moveTo(75, 10); g.bezierCurveTo(118, 10, 126, 52, 128, 92); g.bezierCurveTo(130, 120, 146, 126, 141, 134); g.bezierCurveTo(134, 141, 128, 132, 128, 146); g.lineTo(136, 192); g.quadraticCurveTo(116, 172, 102, 194); g.quadraticCurveTo(88, 172, 74, 194); g.quadraticCurveTo(60, 172, 46, 194); g.quadraticCurveTo(32, 174, 14, 192); g.lineTo(22, 146); g.bezierCurveTo(22, 132, 16, 141, 9, 134); g.bezierCurveTo(4, 126, 20, 120, 22, 92); g.bezierCurveTo(24, 52, 32, 10, 75, 10); g.fill();
  g.fillStyle = '#251a52'; for (const [x, y, w, h] of [[58, 62, 8, 12], [92, 62, 8, 12], [75, 92, 9, 14]]) { g.beginPath(); g.ellipse(x, y, w, h, 0, 0, TAU); g.fill(); }
});
/** Pasha, on a broom. */
const CAT = stamp(300, 190, (g) => {
  g.fillStyle = g.strokeStyle = '#0c0620'; g.lineWidth = 7; g.beginPath(); g.moveTo(40, 150); g.lineTo(290, 122); g.stroke(); g.beginPath(); g.moveTo(78, 138); g.quadraticCurveTo(40, 126, 4, 138); g.lineTo(12, 150); g.lineTo(0, 158); g.lineTo(14, 164); g.lineTo(6, 176); g.quadraticCurveTo(48, 172, 80, 154); g.fill();
  g.beginPath(); g.ellipse(162, 106, 27, 36, .12, 0, TAU); g.fill(); g.beginPath(); g.ellipse(148, 124, 28, 19, 0, 0, TAU); g.fill(); g.lineWidth = 12; g.beginPath(); g.moveTo(178, 106); g.lineTo(194, 132); g.moveTo(170, 112); g.lineTo(180, 134); g.stroke();
  g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.bezierCurveTo(92, 124, 86, 92, 100, 78); g.bezierCurveTo(108, 66, 98, 54, 88, 56); g.stroke();
  g.beginPath(); g.ellipse(180, 66, 25, 22, 0, 0, TAU); g.fill(); for (const x of [158, 188]) { g.beginPath(); g.moveTo(x, 58); g.lineTo(x + 5, 30); g.lineTo(x + 18, 50); g.fill(); }
  g.save(); g.translate(178, 44); g.rotate(-.16); g.beginPath(); g.ellipse(0, 2, 31, 6, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-17, 0); g.quadraticCurveTo(-8, -26, -16, -44); g.quadraticCurveTo(10, -30, 17, 0); g.fill(); g.restore();
  g.fillStyle = '#ffd84a'; for (const x of [178, 194]) { g.beginPath(); g.ellipse(x, 65, 4.2, 5.4, 0, 0, TAU); g.fill(); } g.fillStyle = '#0c0620'; for (const x of [179, 195]) g.fillRect(x - .9, 60, 1.8, 10);
});
/** A pumpkin's face, cut into the country. */
function carved() {
  const k = 60, g = stamp(420, 360, (g) => {
    g.setTransform(k, 0, 0, -k, 2 * k, 3.4 * k); g.fillStyle = '#000'; const cut = (...p: number[]) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
    cut(-.7, 1.45, .8, 1.2, .4, 2.95); cut(1.7, 1.2, 3.2, 1.45, 2.1, 2.95); cut(.88, .35, 1.62, .35, 1.25, 1.1);
    g.beginPath(); g.moveTo(-1.2, .3); g.quadraticCurveTo(1.25, -1.15, 3.45, .3); g.quadraticCurveTo(2.75, -2.15, 1.25, -2.25); g.quadraticCurveTo(-.5, -2.2, -1.2, .3); g.fill();
    // the teeth
    g.globalCompositeOperation = 'destination-out'; cut(.05, .2, .68, .2, .68, -1.05, .05, -.95); cut(1.85, .2, 2.48, .2, 2.48, -.95, 1.85, -1.05); cut(.93, -2.4, 1.6, -2.4, 1.6, -1.45, .93, -1.45);
  }).getContext('2d')!, ink = g.getImageData(0, 0, 420, 360).data;
  return (s: Tile) => { const i = Math.round((s.x + 2) * k), j = Math.round((3.4 - s.y) * k); return i >= 0 && i < 420 && j >= 0 && j < 360 && ink[(j * 420 + i) * 4 + 3] > 128; };
}
function halloween(relief: Relief, homes: V3[]): Act {
  interface Bat { x: number; y: number; w: number; h: number; at: number; speed: number; size: number; beat: number }
  interface Ghost { p: V3; age: number; life: number; size: number; sway: number }
  const halo = glow('#ff8a1f'), pale = glow('#b9b8ff'), haze = glow('#a99be0'), candles = [[.1, 1.75], [2.35, 1.75], [1.25, .6], [-.2, -.75], [1.25, -.95], [2.7, -.75]];
  // near a moon: some circle it, and some stream past
  const bats: Bat[] = Array.from({ length: 30 }, (_, i) => ({ x: between(-.5, .5), y: between(-.85, .1), w: between(.6, i % 3 ? 1.7 : 3), h: between(.12, .5), at: Math.random() * TAU, speed: between(.22, .5) * (Math.random() < .75 ? 1 : -1), size: between(.05, i % 6 ? .12 : .2), beat: between(9, 15) }));
  let ghosts: Ghost[] = [], clock = 0, turn = -3.5, wait = .5, ride = -6, pumpkin = false; relief.front = -2;
  const moon = (o: World) => ({ x: o.box.x + o.box.w * (o.phone ? .62 : .605), y: o.box.y + o.box.h * (o.phone ? .17 : .215), r: o.box.w * (o.phone ? .135 : .128) });
  /** How much of a pumpkin the country is at this spot. */
  const turned = (x: number, y: number) => { const k = smooth(.3, -.3, Math.hypot(x - relief.heart[0], y - relief.heart[1]) - relief.front); return relief.was + (relief.is - relief.was) * k; };
  const bat = (g: Pen, x: number, y: number, s: number, flap: number, lean: number) => {
    const t = -s * .62 * flap, m = -s * .28 * flap - s * .12; g.save(); g.translate(x, y); g.rotate(lean); g.beginPath(); g.moveTo(0, -s * .1);
    for (const d of [1, -1]) { if (d < 0) g.moveTo(0, -s * .1); g.quadraticCurveTo(d * s * .3, m - s * .22, d * s * 1.05, t); g.quadraticCurveTo(d * s * .84, t * .55 + s * .1, d * s * .74, t * .5 + s * .26); g.quadraticCurveTo(d * s * .55, m * .4 + s * .08, d * s * .42, m * .3 + s * .3); g.quadraticCurveTo(d * s * .25, s * .1, 0, s * .32); }
    g.fill(); g.beginPath(); g.ellipse(0, s * .06, s * .13, s * .26, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-s * .13, -s * .1); g.lineTo(-s * .12, -s * .34); g.lineTo(0, -s * .2); g.lineTo(s * .12, -s * .34); g.lineTo(s * .13, -s * .1); g.fill(); g.restore();
  };
  return {
    step(dt, o) {
      clock += dt; relief.time += dt; turn += dt; ride += dt; relief.is = pumpkin ? 1 : 0; relief.was = 1 - relief.is; if (turn < 0) { relief.was = 0; relief.is = 0; }
      // six seconds of night, then eleven of pumpkin, each spreading from Amsterdam
      if (turn >= (pumpkin ? 11 : clock < 8 ? 0 : 7)) { pumpkin = !pumpkin; turn = 0; relief.is = pumpkin ? 1 : 0; relief.was = 1 - relief.is; } relief.front = turn < 0 ? 9 : -1 + turn * 2.9;
      if (ride > 17) ride = 0;
      if (o.on && (wait -= dt) <= 0 && ghosts.length < (o.phone ? 5 : 9)) { const s = o.any(true); ghosts.push({ p: [s.x, s.y, topOf(s, o.t) - .1], age: 0, life: between(6, 9.5), size: between(.5, .85), sway: Math.random() * TAU }); wait = between(.5, 1.3); }
      ghosts = ghosts.filter((f) => { f.age += dt; f.p[2] += .27 * dt; f.p[0] += Math.sin(f.age * .8 + f.sway) * .16 * dt; return f.age < f.life; });
    },
    behind(g, o) {
      const { x, y, r } = moon(o); g.globalCompositeOperation = 'lighter'; g.globalAlpha = o.on * .8; g.drawImage(halo, x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4); g.globalCompositeOperation = 'source-over'; g.globalAlpha = o.on;
      const f = g.createRadialGradient(x - r * .25, y - r * .3, r * .1, x, y, r); f.addColorStop(0, '#fff0c2'); f.addColorStop(.55, '#ffcf7a'); f.addColorStop(1, '#f59a3c'); g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = f; g.fill(); g.clip();
      g.fillStyle = '#d9873a'; for (const [u, v, w, a] of [[-.38, -.32, .27, .34], [-.1, -.5, .17, .28], [.3, -.38, .22, .3], [-.55, .12, .19, .26], [.08, -.08, .13, .22], [.52, .06, .16, .26], [-.12, .32, .24, .24], [.7, -.5, .1, .25], [-.75, -.2, .08, .25]]) { g.globalAlpha = o.on * a; g.beginPath(); g.ellipse(x + u * r, y + v * r, w * r, w * r * .82, u, 0, TAU); g.fill(); } g.restore();
      g.fillStyle = '#12082c'; const n = o.phone ? 16 : 30; for (const b of bats.slice(0, n)) { const a = b.at + clock * b.speed, u = Math.cos(a), s = Math.max(o.phone ? 4 : 7, b.size * r) * (1 + .25 * Math.sin(a)); g.globalAlpha = o.on * .96; bat(g, x + (b.x + u * b.w) * r, y + (b.y + Math.sin(a * 2) * b.h + .05 * Math.sin(clock * 3 + b.at)) * r, s, Math.sin(clock * b.beat + b.at), -Math.sin(a) * .25); }
      // across the moon, right in front of it
      if (ride > 0 && ride < 7) { const k = ride / 7, s = r * .95, u = x + (k - .5) * r * 7.5, v = y - r * .38 + Math.sin(k * 9) * r * .1 - Math.sin(k * Math.PI) * r * .18; g.globalAlpha = o.on * smooth(0, .12, k) * smooth(1, .88, k); g.save(); g.translate(u, v); g.rotate(-.1 + .06 * Math.sin(ride * 2.4)); g.drawImage(CAT, -s / 2, -s * .32, s, s * .633); g.restore(); }
      g.globalAlpha = 1;
    },
    draw(g, o) {
      const spots = homes.map((p, i) => ({ p, i })).sort((a, b) => b.p[1] - a.p[1]);
      for (const { p, i } of spots) { const [x, y, u] = o.cam.see(...p), w = u * (o.phone ? .74 : .54), a = o.on * (1 - turned(p[0], p[1])), f = .85 + .1 * Math.sin(clock * 9 + i * 2) + .06 * Math.sin(clock * 21 + i); if (a <= .01) continue; g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * f * .9; g.drawImage(halo, x - w * 1.7, y - w * 2.1, w * 3.4, w * 3.4); g.globalCompositeOperation = 'source-over'; g.globalAlpha = a; g.drawImage(PUMPKIN, x - w / 2, y - w * .86, w, w * .95); }
      for (const f of [...ghosts].sort((a, b) => b.p[1] - a.p[1])) { const [x, y, u] = o.cam.see(...f.p), h = f.size * u * (o.phone ? 1.35 : 1) * (.8 + .2 * smooth(0, 2, f.age)), a = o.on * smooth(0, 1.4, f.age) * smooth(f.life, f.life - 2, f.age); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * .5; g.drawImage(pale, x - h, y - h, h * 2, h * 2); g.globalCompositeOperation = 'source-over'; g.globalAlpha = a * .86; g.save(); g.translate(x, y); g.transform(1, 0, .16 * Math.sin(f.age * 1.7 + f.sway), 1, 0, 0); g.drawImage(GHOST, -h * .375, -h / 2, h * .75, h); g.restore(); }
      // low mist, drifting from the sea
      for (let i = 0; i < 9; i++) { const k = (i * .618 + clock * .011 * (1 + (i % 3) * .4)) % 1, [x, y, u] = o.cam.see(-5 + k * 11, -4.2 + (i * 2.7) % 6.4, .3); g.globalAlpha = o.on * .3 * Math.sin(k * Math.PI); g.drawImage(haze, x - u * 2.6, y - u * .7, u * 5.2, u * 1.4); }
      g.globalAlpha = 1;
    },
    lights: (o) => [
      ...homes.map((p, i): Light => ({ p: [p[0], p[1] - .22, p[2] + .28], c: times([1, .45, .08], (1.25 + .16 * Math.sin(clock * 9 + i * 2) + .1 * Math.sin(clock * 21 + i)) * (1 - turned(p[0], p[1]))), r: .72 })),
      ...candles.map(([x, y], i): Light => ({ p: [x, y, .82], c: times([1, .62, .14], (2.3 + .2 * Math.sin(clock * 10 + i * 1.7)) * turned(x, y)), r: .5 })),
      ...ghosts.map((f): Light => ({ p: f.p, c: times([.5, .52, 1], .55 * smooth(0, 1.4, f.age) * smooth(f.life, f.life - 2, f.age) * o.on), r: .75 })),
    ],
  };
}

const dot2 = (g: Pen, x: number, y: number, rx: number, ry = rx, turn = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, turn, 0, TAU); g.fill(); };
const both = (a: Act, b: Act): Act => ({ step(dt, o) { a.step(dt, o); b.step(dt, o); }, draw(g, o) { a.draw(g, o); b.draw(g, o); }, lights: (o) => [...(a.lights?.(o) ?? []), ...(b.lights?.(o) ?? [])] });

/** The Pieterpad, the Dutch path of about 500 km from the Wadden Sea to Maastricht: the towns where its 26 stages begin and end, on the model. */
const PATH: [string, number, number][] = [['Pieterburen', 2.59, 4.46], ['Winsum', 2.73, 4.22], ['Groningen', 2.84, 3.82], ['Zuidlaren', 3.09, 3.38], ['Rolde', 3.02, 2.99], ['Schoonloo', 3.14, 2.68], ['Sleen', 3.38, 2.24], ['Coevorden', 3.25, 1.84], ['Hardenberg', 2.99, 1.53], ['Ommen', 2.56, 1.33], ['Hellendoorn', 2.63, .86], ['Holten', 2.57, .48], ['Laren', 2.46, .16], ['Vorden', 2.34, -.16], ['Zelhem', 2.43, -.51], ['Braamt', 2.24, -.8], ['Millingen', 1.76, -1.03], ['Groesbeek', 1.53, -1.34], ['Gennep', 1.61, -1.62], ['Vierlingsbeek', 1.7, -1.98], ['Swolgen', 1.94, -2.33], ['Venlo', 2.06, -2.79], ['Swalmen', 1.76, -3.28], ['Montfort', 1.57, -3.66], ['Sittard', 1.4, -4.12], ['Strabeek', 1.12, -4.57], ['Maastricht', 1, -4.65]];
const FAR = PATH.reduce<number[]>((a, [, x, y], i) => [...a, i ? a[i - 1] + Math.hypot(x - PATH[i - 1][1], y - PATH[i - 1][2]) : 0], []), LONG = FAR[FAR.length - 1];
/** The spot a share of the way along, 0 to 1. */
function spot(k: number): [number, number] { const d = clamp(k) * LONG; let i = 1; while (i < FAR.length - 1 && FAR[i] < d) i++; const p = (d - FAR[i - 1]) / (FAR[i] - FAR[i - 1]), [, a, b] = PATH[i - 1], [, c, e] = PATH[i]; return [a + (c - a) * p, b + (e - b) * p]; }
/** For each tile, the nearest point of the path and how far off it is, in one number, as look() in tiles.ts reads it. */
function beside(s: Tile) {
  let best = 99, along = 0; for (let i = 1; i < PATH.length; i++) { const [, a, b] = PATH[i - 1], [, c, e] = PATH[i], l = Math.hypot(c - a, e - b), p = clamp(((s.x - a) * (c - a) + (s.y - b) * (e - b)) / (l * l)), d = Math.hypot(s.x - a - (c - a) * p, s.y - b - (e - b) * p); if (d < best) { best = d; along = (FAR[i - 1] + l * p) / LONG; } }
  return Math.min(1, along) + 2 * Math.floor(best / .02) + (s.lake ? 1000 : 0);
}
/** James and his dogs, as on the About page: Sam is golden, Jason is black and Spud is the big fluffy one. They walk to the right. */
function person(g: Pen, x: number, y: number, h: number, step: number) {
  const u = h / 100, a = Math.sin(step), leg = (k: number, c: string) => { g.strokeStyle = c; g.lineWidth = 10 * u; g.beginPath(); g.moveTo(x, y - 47 * u); g.quadraticCurveTo(x + 6 * u * k + 2 * u, y - 24 * u, x + 17 * u * k, y - 3 * u - Math.max(0, -Math.cos(step) * k) * 5 * u); g.stroke(); }, arm = (k: number, c: string) => { g.strokeStyle = c; g.lineWidth = 8 * u; g.beginPath(); g.moveTo(x, y - 72 * u); g.quadraticCurveTo(x + 5 * u * k - 2 * u, y - 58 * u, x + 14 * u * k + 2 * u, y - 48 * u); g.stroke(); };
  arm(-a, '#3a2622'); leg(-a, '#17181c'); leg(a, '#24262c'); g.fillStyle = '#5a3a34'; g.beginPath(); g.roundRect(x - 10 * u, y - 80 * u, 20 * u, 37 * u, 8 * u); g.fill(); arm(a, '#4b302b');
  g.fillStyle = '#e8b796'; g.fillRect(x - 3 * u, y - 85 * u, 7 * u, 8 * u); dot2(g, x + 2 * u, y - 92 * u, 9.5 * u, 10.5 * u); g.fillStyle = '#23252b'; g.beginPath(); g.moveTo(x + 11 * u, y - 97 * u); g.quadraticCurveTo(x + 7 * u, y - 108 * u, x - 4 * u, y - 104 * u); g.quadraticCurveTo(x - 11 * u, y - 99 * u, x - 7 * u, y - 87 * u); g.quadraticCurveTo(x - 3 * u, y - 95 * u, x + 1 * u, y - 97 * u); g.fill(); g.beginPath(); g.moveTo(x + 1 * u, y - 88 * u); g.quadraticCurveTo(x + 12 * u, y - 89 * u, x + 10 * u, y - 82 * u); g.quadraticCurveTo(x + 4 * u, y - 78 * u, x + 1 * u, y - 88 * u); g.fill();
}
function dog(g: Pen, x: number, y: number, h: number, step: number, coat: string, dark: string, fluffy = false) {
  const u = h / 100, up = Math.abs(Math.sin(step)) * 2 * u; g.lineCap = 'round'; for (const [i, at] of [-34, 26, -28, 32].entries()) { const k = Math.sin(step + (i === 0 || i === 3 ? 0 : Math.PI)); g.strokeStyle = i < 2 ? dark : coat; g.lineWidth = (fluffy ? 15 : 11) * u; g.beginPath(); g.moveTo(x + at * u, y - 48 * u - up); g.lineTo(x + (at + 15 * k) * u, y - 5 * u); g.stroke(); }
  g.strokeStyle = coat; g.lineWidth = (fluffy ? 15 : 8) * u; g.beginPath(); g.moveTo(x - 42 * u, y - 62 * u - up); g.quadraticCurveTo(x - 62 * u, y - 72 * u, x - (60 + 5 * Math.sin(step * 2)) * u, y - 94 * u); g.stroke();
  g.fillStyle = coat; g.beginPath(); g.ellipse(x, y - 56 * u - up, 46 * u, (fluffy ? 24 : 19) * u, 0, 0, TAU); g.fill(); if (fluffy) for (let i = 0; i < 7; i++) dot2(g, x + (i * 13 - 39) * u, y - (40 + (i % 2) * 5) * u - up, 10 * u, 11 * u);
  g.lineWidth = 21 * u; g.beginPath(); g.moveTo(x + 34 * u, y - 64 * u - up); g.lineTo(x + 50 * u, y - 84 * u - up); g.stroke(); dot2(g, x + 55 * u, y - 90 * u - up, 17 * u, 15 * u); g.beginPath(); g.ellipse(x + 71 * u, y - 85 * u - up, 13 * u, 8 * u, .15, 0, TAU); g.fill(); g.fillStyle = dark; g.beginPath(); g.ellipse(x + 46 * u, y - 86 * u - up, 7 * u, 14 * u, .25, 0, TAU); g.fill(); g.fillStyle = '#15161a'; dot2(g, x + 82 * u, y - 87 * u - up, 4 * u); dot2(g, x + 62 * u, y - 94 * u - up, 2.6 * u);
}
function pieterpad(relief: Relief, tall: (x: number, y: number) => Tile): Act {
  const WALK = 34, STAY = 9; let clock = -1.2, facing = 1, said = 0, name = ''; relief.was = relief.is = 10; relief.front = 99; relief.amount = 0;
  return {
    step(dt) { clock += dt; relief.time += dt; if (clock > WALK + STAY) clock = -1.2; relief.amount = clock <= 0 ? 0 : clock < WALK ? clock / WALK : 1 + (clock - WALK) * .09; },
    draw(g, o) {
      const k = clamp(clock / WALK), going = clock > 0 && clock < WALK, alpha = o.on * smooth(-1.2, -.4, clock) * smooth(WALK + STAY, WALK + STAY - .8, clock), see = (k: number) => { const [x, y] = spot(k), s = tall(x, y); return o.cam.see(x, y, Math.max(.26, topOf(s, o.t) * .5)); };
      const [ax] = see(k - .05), [bx] = see(k + .05); if (Math.abs(bx - ax) > 6) facing = bx > ax ? 1 : -1; const beat = going ? clock * 8.5 : 0, [x, y, u] = see(k), h = u * (o.phone ? 1.05 : .74);
      // the pack is spread along the path, with whoever is further south in front
      g.globalAlpha = alpha; g.lineCap = 'round'; const pack: [number, (x: number, y: number) => void][] = [[-1.12, (a, b) => dog(g, a, b, h * .5, beat * 1.25 + 1, '#e4ddcf', '#bfae92', true)], [-.36, (a, b) => person(g, a, b, h, beat)], [.42, (a, b) => dog(g, a, b, h * .42, beat * 1.4, '#c8752c', '#9a5219')], [1.22, (a, b) => dog(g, a, b, h * .42, beat * 1.4 + 2, '#26272d', '#121317')]];
      for (const [at] of pack) { g.fillStyle = '#0b2a1a'; g.globalAlpha = alpha * .22; g.beginPath(); g.ellipse(x + facing * at * h * .72, y, h * .24, h * .06, 0, 0, TAU); g.fill(); }
      g.globalAlpha = alpha; g.save(); g.translate(x, y); g.scale(facing, 1); for (const [at, draw] of pack) draw(at * h * .72, 0); g.restore();
      // the town they are passing
      const d = k * LONG; let i = 0; while (i < FAR.length - 1 && FAR[i + 1] <= d + .02) i++; const here = k >= 1 ? 'Maastricht, about 500 km later' : PATH[i][0]; if (here !== name) { name = here; said = clock; }
      g.font = `600 ${o.phone ? 12.5 : 15}px ${getComputedStyle(document.body).fontFamily}`; g.textAlign = 'left'; g.textBaseline = 'middle'; const w = g.measureText(name).width, pad = 9, high = o.phone ? 22 : 27, cx = Math.min(o.w - w / 2 - pad - 8, Math.max(w / 2 + pad + 8, x)), top = y - h * 1.18 - high; g.globalAlpha = alpha * (.45 + .55 * smooth(0, .25, clock - said)); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(cx - w / 2 - pad, top, w + pad * 2, high, 7); g.fill(); g.fillStyle = '#16181d'; g.fillText(name, cx - w / 2, top + high / 2 + 1); g.globalAlpha = 1;
    },
  };
}

const WARM = [['#ffffff', '#ffcf3a'], ['#ff7aa2', '#ffffff'], ['#89fffd', '#c9e4fb'], ['#ffcf3a', '#ff7aa2'], ['#9df0b8', '#ffffff']], RED = [['#ff3b3b', '#ffffff'], ['#ffffff', '#ffffff'], ['#ff3b3b', '#ff6a5e'], ['#ffffff', '#ff3b3b']], POWDER = [['#ffb13a', '#ffe08a'], ['#ff7a2a', '#ffcf3a'], ['#ffffff', '#ffd9a0'], ['#ff5a4a', '#ffb13a'], ['#9df0b8', '#ffe08a']];

export interface Stage { panel: HTMLElement; model: HTMLCanvasElement; date: Date; still: boolean; /** Keep every effect, however slow the graphics are. */ all: boolean; /** Where the picture on show is in the move, or below 0 before there is one. */ at(): number; /** How far the reader has scrolled through it, which the panel's colour follows. */ scrolled(): number; /** Called as night falls, 0 to 1. */ dusk(k: number): void }
export async function celebrate(scene: Scene, { panel, model, date, still, all, at, scrolled, dusk }: Stage) {
  const { list: tiles, r } = await loadTiles(), look = LOOKS[scene], over = scene === 'snow' ? 'snow' : ['canada', 'gis', 'earth', 'walk'].includes(scene) ? 'map' : scene === 'halloween' ? 'haunt' : 'light';
  if (scene === 'gis') await document.fonts.ready;
  const back = layer(panel, 'behind-model', true), middle = layer(panel, `on-model ${over}-tiles`), front = layer(panel, 'before-model'), relief = new Relief(middle, over, tiles, r, scene === 'gis' ? word('GIS') : scene === 'earth' ? (s) => s.lake : scene === 'halloween' ? carved() : scene === 'walk' ? beside : undefined);
  const near = (x: number, y: number) => tiles.reduce((a, b) => (Math.hypot(a.x - x, a.y - y) < Math.hypot(b.x - x, b.y - y) ? a : b)), foot = (x: number, y: number): V3 => { const s = near(x, y); return [s.x, s.y, .12]; };
  const act = scene === 'newyear' ? fireworks(WARM) : scene === 'canada' ? both(waves(relief, [[7, 1e9]]), fireworks(RED)) : scene === 'bonfire' ? fireworks(POWDER, [foot(-.35, -.75), foot(2.2, 1.9), foot(.55, -2.1)])
    : scene === 'lunar' ? lanterns([paper('#ff3b2f', '#b3101a'), paper('#ff4a36', '#c2141c'), paper('#ffb52e', '#e0741a')], '#ff7a3a', [1, .4, .14]) : scene === 'eid' ? lanterns([fanous('#ffc64a', '#c4731a'), fanous('#4fe0c8', '#0d7f86'), fanous('#ff8fb0', '#b0386a')], '#ffcf6a', [1, .66, .26])
    : scene === 'halloween' ? halloween(relief, [[-1.35, -.3], [-.1, .35], [1.3, 1.5], [2.9, .35], [.7, -1.75], [2.6, 3], [-2.9, -2.2], [2.2, -3.6]].map(([x, y]) => foot(x, y)))
    : scene === 'ramadan' ? moonlight(date) : scene === 'snow' ? snowfall(relief) : scene === 'walk' ? pieterpad(relief, near)
    : waves(relief, scene === 'gis' ? [[1, 2.4], [3, 4], [2, 2.4], [0, 1.5]] : [[4, 14], [0, .6]]);
  // a town is chosen by how many places it has, so most of it happens over Amsterdam, Rotterdam and The Hague
  const chooser = (power: number) => { const sum: number[] = []; let total = 0; for (const s of tiles) sum.push((total += s.tall ** power)); return () => { const x = Math.random() * total; let a = 0, b = sum.length - 1; while (a < b) { const m = (a + b) >> 1; if (sum[m] < x) a = m + 1; else b = m; } return tiles[a]; }; };
  const big = chooser(2.6), most = chooser(1.5), any = (even?: boolean) => (even ? most() : big());
  const o: World = { tiles, cam: new Camera(0, { x: 0, y: 0, w: 1, h: 1 }), t: 0, phone: false, box: { x: 0, y: 0, w: 1, h: 1 }, w: 0, h: 0, on: 0, any }, pens = [back, front].map((c) => c.getContext('2d')!), stars = Array.from({ length: look.stars }, () => ({ x: Math.random(), y: Math.random(), r: between(.4, 1.25), k: Math.random() * TAU }));
  const begin = scene === 'lunar' || scene === 'eid'; // a few lanterns are already up
  if (scene === 'halloween') panel.style.setProperty('--greeting', '#ff9f38');
  let clock = 0, last = 0, frame = 0, seen = false, fell = still ? 1 : 0, odd = 0, begun = false, spent = 0, frames = 0, slow = false;

  const size = () => {
    const d = Math.min(innerWidth <= 760 ? 1.5 : 2, devicePixelRatio), p = panel.getBoundingClientRect(), b = model.getBoundingClientRect(); o.w = p.width; o.h = p.height; o.phone = o.w <= 760; o.box = { x: b.left - p.left, y: b.top - p.top, w: b.width, h: b.height };
    [back, front].forEach((c, i) => { c.width = o.w * d; c.height = o.h * d; pens[i].setTransform(d, 0, 0, d, 0, 0); pens[i].lineCap = 'round'; });
    const m = Math.min(d, 1.5); middle.width = b.width * m; middle.height = b.height * m; Object.assign(middle.style, { left: `${o.box.x}px`, top: `${o.box.y}px`, width: `${b.width}px`, height: `${b.height}px` });
  };
  const paint = () => {
    const t = at(), s = scrolled(), dark = fell * (1 - Math.max(smooth(.4, .5, t), smooth(.36, .48, s))); o.t = Math.max(0, t); o.cam = new Camera(o.t, o.box);
    // the scene belongs to the country, and goes as its tiles leave
    o.on = t < 0 ? 0 : 1 - Math.max(smooth(.33, .43, t), smooth(.22, .4, s)); model.style.filter = look.dim < 1 && dark > .004 ? `brightness(${(1 - (1 - look.dim) * dark).toFixed(3)})` : '';
    const [b, g] = pens; b.clearRect(0, 0, o.w, o.h); b.fillStyle = '#fff'; for (const s of stars) { b.globalAlpha = dark * (.45 + .3 * Math.sin(clock * 1.1 + s.k)); b.beginPath(); b.arc(s.x * o.w, s.y * o.h, s.r, 0, TAU); b.fill(); }
    act.behind?.(b, o); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, o.w, o.h); act.draw(g, o); g.globalAlpha = 1; relief.sky = look.sky;
    if (still || odd++ % (slow ? 5 : o.phone ? 2 : 1) === 0) relief.draw(o.cam, o.on * (over === 'light' || over === 'haunt' ? fell : 1), act.lights?.(o));
  };
  const gone = () => scrolled() > .5, forward = (dt: number) => { clock += dt; act.step(dt, o); };
  const tick = (now: number) => {
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    // where the graphics can't keep up, the tiles are drawn less often
    if (!slow && !all && ++frames > 15) { spent += dt; if (frames === 60) { slow = spent / 45 > .045; frames = 0; spent = 0; } }
    if (fell < 1) dusk((fell = Math.min(1, fell + dt / 1.3))); if (at() >= 0) { if (!begun && begin) for (let i = 0; i < 100; i++) forward(.04); begun = true; forward(dt); } paint(); frame = seen && !gone() ? requestAnimationFrame(tick) : 0;
  };
  /** For someone who has asked for less movement, the scene is played ahead unseen and shown once, still. */
  const once = () => { if (at() < 0) return void setTimeout(once, 200); paint(); if (!begun) { begun = true; for (let i = 0; i < 360; i++) forward(.04); } paint(); };
  const wake = () => { if (still) return once(); if (!frame && seen) { if (gone()) return paint(); last = performance.now(); frame = requestAnimationFrame(tick); } };
  size(); new ResizeObserver(() => { size(); if (still) once(); }).observe(panel); addEventListener('scroll', () => still || wake(), { passive: true });
  // still or not, the scene has to keep to whichever picture is on show
  if (still) { let was = -1; setInterval(() => { const now = at() + scrolled() * 9; if (seen && now !== was) { was = now; once(); } }, 120); }
  if (still) dusk(1); new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }).observe(panel);
}
