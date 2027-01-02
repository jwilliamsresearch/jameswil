// The model on the table: Nottingham's buildings in 3D, with a projector above them and maps landing on top, drawn with WebGL.
// Maps change the way they do in PARM-X: an edge of light sweeps across and the next map is behind it.
import earcut from './earcut.js';
const W = 3500, H = 2750, TALL = 1.55, LAMP = 2050, BASE = new URL('.', import.meta.url).href;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- Just enough matrices. Columns first, as WebGL wants them.
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const lens = (fov, shape, near, far) => { const f = 1 / Math.tan(fov / 2), d = near - far; return [f / shape, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / d, -1, 0, 0, 2 * far * near / d, 0]; };
const orbit = (yaw, pitch, far, up) => { const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)]; return [cy, -sy * sp, sy * cp, 0, 0, cp, sp, 0, -sy, -cy * sp, cy * cp, 0, 0, -up * cp, -up * sp - far, 1]; };

const VERT = `attribute vec3 p; attribute vec3 n; uniform mat4 m; varying vec3 P, N; void main() { P = p; N = n; gl_Position = m * vec4(p, 1.); }`;
const LIGHT = `precision highp float; varying vec3 P, N; uniform float room, lamp; vec3 plain(vec3 c) { float s = .58 + .42 * max(dot(N, normalize(vec3(-.45, .85, .5))), 0.); return c * s * mix(vec3(.085, .09, .15), vec3(1.), room); }`;
const CITY = LIGHT + `uniform sampler2D a, b; uniform float k, edge; uniform vec3 slab;
void main() {
  if (P.y < -.5) { gl_FragColor = vec4(plain(slab) + lamp * (1. - room) * slab * .1, 1.); return; }
  vec2 u = vec2(P.x / 3500. + .5, P.z / 2750. + .5); float flat_ = step(.5, N.y), low = mix(.72, 1., smoothstep(0., 16., P.y)), side = flat_ > .5 ? 1. : low * (.58 + .3 * max(dot(N, normalize(vec3(-.6, 0., .75))), 0.));
  float at = u.x + (.5 - u.y) * .1, s = k * 1.16 - .08, d = at - s; vec3 map = mix(texture2D(a, u).rgb, texture2D(b, u).rgb, smoothstep(.0012, -.0012, d)); if (flat_ > .5 && P.y > 1.) map = mix(map, vec3(1.), .05 * room);
  vec3 white = plain(vec3(.985, .98, .965)) * (flat_ > .5 ? (P.y > 1. ? 1. : .93) : low), lit = map * side * mix(1.1, 1., room);
  vec3 c = mix(white, lit + white * .1 * (1. - room), lamp * .96); float g = edge * lamp * (exp(-pow(d * 30., 2.)) * .55 + exp(-pow(d * 260., 2.)));
  gl_FragColor = vec4(mix(c, vec3(1., .95, .8), min(g, 1.)), 1.);
}`;
const SOLID = LIGHT + `uniform vec3 tint; uniform float glow; void main() { gl_FragColor = vec4(mix(plain(tint), tint, glow), 1.); }`;
const SOFT = `precision highp float; varying vec3 P, N; uniform float room, lamp, kind; void main() {
  if (kind < .5) { vec2 q = abs(P.xz - vec2(130., 150.)) - vec2(1700., 1330.); float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.); gl_FragColor = vec4(0., 0., 0., (1. - smoothstep(-260., 520., d)) * mix(.5, .24, room)); return; }
  float f = 1. - P.y / ${LAMP}.; gl_FragColor = vec4(vec3(1., .96, .84), 1.) * lamp * mix(.16, .2, room) * (1. - .72 * f); }`;

function shape() { const p = [], n = []; return { p, n, tri(a, b, c, m) { p.push(...a, ...b, ...c); n.push(...m, ...m, ...m); }, quad(a, b, c, d, m) { this.tri(a, b, c, m); this.tri(a, c, d, m); },
  box(x, y, z, w, h, d) { const [X, Y, Z] = [x + w, y + h, z + d]; this.quad([x, Y, z], [x, Y, Z], [X, Y, Z], [X, Y, z], [0, 1, 0]); this.quad([x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z], [0, 0, 1]); this.quad([X, y, Z], [X, y, z], [X, Y, z], [X, Y, Z], [1, 0, 0]); this.quad([X, y, z], [x, y, z], [x, Y, z], [X, Y, z], [0, 0, -1]); this.quad([x, y, z], [x, y, Z], [x, Y, Z], [x, Y, z], [-1, 0, 0]); this.quad([x, y, z], [X, y, z], [X, y, Z], [x, y, Z], [0, -1, 0]); } }; }

/** The buildings, from city.bin. See scripts/build-parmx-model.py for how it's laid out. */
function build(buf) {
  const n = new DataView(buf).getUint32(0, true), many = new Uint8Array(buf, 4, n), tall = new Uint8Array(buf, 4 + n, n), xy = new Uint16Array(buf, 4 + 2 * n), corners = xy.length / 2, pos = new Float32Array(corners * 9 * 3 + 200), nor = new Int8Array(corners * 9 * 4 + 300); let o = 0, q = 0;
  const put = (x, y, z, a, b, c) => { pos[o++] = x; pos[o++] = y; pos[o++] = z; nor[q++] = a * 127; nor[q++] = b * 127; nor[q++] = c * 127; q++; };
  for (let i = 0, at = 0; i < n; i++) {
    const c = many[i], h = tall[i] * TALL, p = []; for (let k = 0; k < c; k++, at += 2) p.push(xy[at] / 16 - W / 2, xy[at + 1] / 16 - H / 2);
    for (const k of earcut(p)) put(p[k * 2], h, p[k * 2 + 1], 0, 1, 0);
    let turn = 0; for (let k = 0; k < c; k++) { const j = (k + 1) % c; turn += p[k * 2] * p[j * 2 + 1] - p[j * 2] * p[k * 2 + 1]; } const s = Math.sign(turn) || 1;
    for (let k = 0; k < c; k++) { const j = (k + 1) % c, x = p[k * 2], z = p[k * 2 + 1], X = p[j * 2], Z = p[j * 2 + 1], l = Math.hypot(X - x, Z - z) || 1, a = s * (Z - z) / l, b = -s * (X - x) / l; put(x, 0, z, a, 0, b); put(X, 0, Z, a, 0, b); put(X, h, Z, a, 0, b); put(x, 0, z, a, 0, b); put(X, h, Z, a, 0, b); put(x, h, z, a, 0, b); }
  }
  return { pos: pos.subarray(0, o), nor: nor.subarray(0, q), n: o / 3 };
}

export class Scene {
  /** `view` is where the camera starts: turn and tilt in degrees, zoom, and how far across and up the model sits in the picture. */
  constructor(canvas, view) {
    const g = this.g = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true }); if (!g) throw Error('no WebGL');
    Object.assign(this, { canvas, now: { ...view }, to: { ...view }, room: 1, roomTo: 1, lamp: 0, lampTo: 0, k: 1, hand: null, spin: [0, 0], maps: new Map(), a: null, b: null, buses: [], showBuses: false, seen: true, dirty: true });
    const make = (f) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, f]]) { const q = g.createShader(t); g.shaderSource(q, s); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(q)); g.attachShader(p, q); } g.bindAttribLocation(p, 0, 'p'); g.bindAttribLocation(p, 1, 'n'); g.linkProgram(p); const u = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const { name } = g.getActiveUniform(p, i); u[name] = g.getUniformLocation(p, name); } return { p, u }; };
    this.city = make(CITY); this.solid = make(SOLID); this.soft = make(SOFT); g.enableVertexAttribArray(0); g.enableVertexAttribArray(1);
    const s = shape(); s.quad([-W / 2, 0, -H / 2], [-W / 2, 0, H / 2], [W / 2, 0, H / 2], [W / 2, 0, -H / 2], [0, 1, 0]); s.box(-W / 2 - 26, -190, -H / 2 - 26, W + 52, 189, H + 52); this.slab = this.load(s);
    const f = shape(); f.quad([-3400, -192, -3000], [-3400, -192, 3000], [3400, -192, 3000], [3400, -192, -3000], [0, 1, 0]); this.floor = this.load(f);
    const c = [[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]], beam = shape(); c.forEach(([x, z], i) => { const [X, Z] = c[(i + 1) % 4]; beam.tri([0, LAMP, 0], [x, 2, z], [X, 2, Z], [0, 0, 1]); }); this.beam = this.load(beam);
    const body = shape(); body.box(-330, LAMP + 70, -270, 660, 190, 540); this.body = this.load(body); const nose = shape(); for (let i = 0; i < 20; i++) { const [a, b] = [i, i + 1].map((v) => v / 20 * 6.2832), [x, z, X, Z] = [Math.cos(a) * 120, Math.sin(a) * 120, Math.cos(b) * 120, Math.sin(b) * 120]; nose.quad([x, LAMP - 20, z], [X, LAMP - 20, Z], [X, LAMP + 70, Z], [x, LAMP + 70, z], [Math.cos(a), 0, Math.sin(a)]); nose.tri([0, LAMP - 20, 0], [x, LAMP - 20, z], [X, LAMP - 20, Z], [0, -1, 0]); } this.nose = this.load(nose);
    const bits = shape(); for (let i = 0; i < 5; i++) bits.box(-250 + i * 46, LAMP + 120, 269, 22, 90, 4); this.bits = this.load(bits); const dot = shape(); dot.box(329, LAMP + 140, 110, 4, 44, 44); this.dot = this.load(dot); this.fleet = { p: g.createBuffer(), n: g.createBuffer() };
    this.blank = this.picture(new Uint8Array([250, 249, 245, 255])); this.a = this.b = this.blank;
    this.ready = fetch(BASE + 'city.bin').then((r) => { if (!r.ok) throw Error('no model'); return r.arrayBuffer(); }).then((b) => { const m = build(b); this.town = { p: this.fill(m.pos), n: this.fill(m.nor), count: m.n, type: g.BYTE, step: 4 }; this.dirty = true; });
    new ResizeObserver(() => this.size()).observe(canvas); this.size(); new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; }).observe(canvas); this.drag();
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.dead = true; document.documentElement.classList.add('flat'); });
    const loop = (t) => { if (this.dead) return; requestAnimationFrame(loop); if (this.seen && !document.hidden) this.frame(t); }; requestAnimationFrame(loop);
  }
  fill(d) { const g = this.g, b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, d, g.STATIC_DRAW); return b; }
  load(s) { return { p: this.fill(new Float32Array(s.p)), n: this.fill(new Float32Array(s.n)), count: s.p.length / 3, type: this.g.FLOAT, step: 0 }; }
  picture(d) { const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); if (d instanceof Uint8Array) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, d);
    else { const c = document.createElement('canvas'); c.width = c.height = 2048; c.getContext('2d').drawImage(d, 0, 0, 2048, 2048); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, c); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); const x = g.getExtension('EXT_texture_filter_anisotropic'); if (x) g.texParameterf(g.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
    for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); return t; }
  get(name) { if (!this.maps.has(name)) { const i = new Image(); i.src = `${BASE}img/${name}.webp`; this.maps.set(name, i.decode().then(() => this.picture(i))); this.maps.get(name).catch(() => this.maps.delete(name)); } return this.maps.get(name); }
  size() { const r = this.canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); this.canvas.width = Math.max(1, Math.round(r.width * d)); this.canvas.height = Math.max(1, Math.round(r.height * d)); this.dirty = true; }

  /** Sweep to another map. */
  async show(name) {
    if (this.name === name && this.hand == null) return; this.name = name; const t = await this.get(name).catch(() => null); if (!t || this.name !== name) return;
    if (this.k > .5) this.a = this.b; this.b = t; this.hand = null; this.k = calm ? 1 : 0; this.began = null; this.showBuses = name === 'buses'; if (this.showBuses) this.drive(); this.dirty = true;
  }
  /** Two maps with the edge where you put it. */
  async split(a, b, k) { const key = `${a}|${b}`; if (this.name !== key) { this.name = key; const two = await Promise.all([this.get(a), this.get(b)]).catch(() => null); if (!two || this.name !== key) return; [this.a, this.b] = two; this.showBuses = false; this.hand ??= k; } else this.hand = k; this.dirty = true; }
  look(v) { Object.assign(this.to, v); this.spin = [0, 0]; if (calm) Object.assign(this.now, this.to); this.dirty = true; }
  light(on) { this.roomTo = on ? 1 : 0; this.dirty = true; }
  on() { this.lampTo = 1; if (calm) this.lamp = 1; this.dirty = true; }
  drag() {
    const c = this.canvas; c.addEventListener('pointerdown', (e) => { if (e.button) return; let [x, y] = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); c.classList.add('held');
      const go = (m) => { this.spin[0] += (m.clientX - x) * .25; this.spin[1] = Math.max(-26, Math.min(48, this.spin[1] + (m.clientY - y) * .2)); [x, y] = [m.clientX, m.clientY]; this.dirty = true; }, stop = () => { c.removeEventListener('pointermove', go); c.classList.remove('held'); };
      c.addEventListener('pointermove', go); c.addEventListener('pointerup', stop, { once: true }); c.addEventListener('pointercancel', stop, { once: true }); });
  }
  async drive() { if (this.buses.length) return; const all = await fetch(BASE + 'buses.json').then((r) => r.json()).catch(() => []); const out = []; for (const [kind, ...p] of all) { const d = [0]; for (let i = 2; i < p.length; i += 2) d.push(d.at(-1) + Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1])); const long = d.at(-1); for (let s = 0; s < long * 2; s += kind ? 1100 : 760) out.push({ kind, p, d, long, s }); } this.buses = out; }
  moving(t) { const s = shape(), trams = shape(); for (const b of this.buses) { const v = (b.s + t * .055) % (b.long * 2), back = v > b.long, at = back ? 2 * b.long - v : v; let i = 1; while (i < b.d.length - 1 && b.d[i] < at) i++; const f = (at - b.d[i - 1]) / (b.d[i] - b.d[i - 1] || 1), q = i * 2, dx = b.p[q] - b.p[q - 2], dz = b.p[q + 1] - b.p[q - 1], l = Math.hypot(dx, dz) || 1, [cx, cz] = [dx / l, dz / l], x = b.p[q - 2] + dx * f - W / 2 - cz * 9 * (back ? 1 : -1), z = b.p[q - 1] + dz * f - H / 2 + cx * 9 * (back ? 1 : -1), o = b.kind ? trams : s, L = b.kind ? 46 : 25, w = 10, h = 24, P = (a, y, c) => [x + cx * a - cz * c, y, z + cz * a + cx * c];
      o.quad(P(-L, h, -w), P(-L, h, w), P(L, h, w), P(L, h, -w), [0, 1, 0]); o.quad(P(-L, 2, w), P(L, 2, w), P(L, h, w), P(-L, h, w), [-cz, 0, cx]); o.quad(P(L, 2, -w), P(-L, 2, -w), P(-L, h, -w), P(L, h, -w), [cz, 0, -cx]); o.quad(P(L, 2, w), P(L, 2, -w), P(L, h, -w), P(L, h, w), [cx, 0, cz]); o.quad(P(-L, 2, -w), P(-L, 2, w), P(-L, h, w), P(-L, h, -w), [-cx, 0, -cz]); } return [s, trams]; }

  frame(t) {
    const dt = Math.min(60, t - (this.last || t)); this.last = t; const ease = (a, b, by) => Math.abs(b - a) < .0005 ? b : a + (b - a) * (1 - Math.exp(-dt / by)), n = this.now, was = JSON.stringify(n);
    for (const k in this.to) n[k] = ease(n[k], this.to[k] + (k === 'turn' ? this.spin[0] : k === 'tilt' ? this.spin[1] : 0), 260); const [r, l] = [this.room, this.lamp]; this.room = calm ? this.roomTo : ease(r, this.roomTo, 320); this.lamp = ease(l, this.lampTo, 420);
    const sweeping = this.hand == null && this.k < 1; if (sweeping) { this.began ??= t; const f = Math.min(1, (t - this.began) / 1700); this.k = f < .5 ? 4 * f ** 3 : 1 - (2 - 2 * f) ** 3 / 2; } else if (this.hand != null) this.k = this.hand;
    const busy = this.showBuses && this.buses.length && !calm; if (!this.dirty && !sweeping && !busy && r === this.room && l === this.lamp && was === JSON.stringify(n)) return; this.dirty = false; this.draw(t);
  }
  draw(t) {
    const { g, now: n, canvas: c } = this, shape_ = c.width / c.height, narrow = Math.max(1, 1.28 / shape_ * (n.wide ?? 1)), view = mul(lens(.46, shape_, 900, 30000), orbit(n.turn * Math.PI / 180, Math.max(6, Math.min(89, n.tilt)) * Math.PI / 180, 9600 * narrow / n.zoom, 620)); for (let i = 0; i < 4; i++) { view[i * 4] += n.x * view[i * 4 + 3]; view[i * 4 + 1] += n.y * view[i * 4 + 3]; }
    g.viewport(0, 0, c.width, c.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.enable(g.DEPTH_TEST);
    const use = ({ p, u }) => { g.useProgram(p); g.uniformMatrix4fv(u.m, false, view); g.uniform1f(u.room, this.room); g.uniform1f(u.lamp, this.lamp); return u; }, paint = (b) => { g.bindBuffer(g.ARRAY_BUFFER, b.p); g.vertexAttribPointer(0, 3, g.FLOAT, false, 0, 0); g.bindBuffer(g.ARRAY_BUFFER, b.n); g.vertexAttribPointer(1, 3, b.type, b.type !== g.FLOAT, b.step, 0); g.drawArrays(g.TRIANGLES, 0, b.count); };
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.depthMask(false); let u = use(this.soft); g.uniform1f(u.kind, 0); paint(this.floor); g.depthMask(true); g.disable(g.BLEND);
    u = use(this.city); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.a); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, this.b); g.uniform1i(u.a, 0); g.uniform1i(u.b, 1); g.uniform1f(u.k, this.k); g.uniform1f(u.edge, this.k > 0 && this.k < 1 ? Math.min(1, this.k * 20, (1 - this.k) * 20) : 0); g.uniform3f(u.slab, 1, .985, .95); paint(this.slab); if (this.town) paint(this.town);
    u = use(this.solid); const tint = (r, gr, b, glow = 0) => { g.uniform3f(u.tint, r, gr, b); g.uniform1f(u.glow, glow); }; tint(1, 1, 1); paint(this.body); tint(.42, .44, .5); paint(this.nose); paint(this.bits); tint(1, .42, .24, .9); paint(this.dot);
    if (this.showBuses && this.k > .55 && this.buses.length) this.moving(calm ? 0 : t).forEach((s, i) => { for (const k of ['p', 'n']) { g.bindBuffer(g.ARRAY_BUFFER, this.fleet[k]); g.bufferData(g.ARRAY_BUFFER, new Float32Array(s[k]), g.DYNAMIC_DRAW); } i ? tint(0, .55, .34, .55) : tint(.09, .1, .13, .6); paint({ ...this.fleet, count: s.p.length / 3, type: g.FLOAT, step: 0 }); });
    g.enable(g.BLEND); g.depthMask(false); u = use(this.soft); g.uniform1f(u.kind, 1); paint(this.beam); g.depthMask(true);
  }
}
