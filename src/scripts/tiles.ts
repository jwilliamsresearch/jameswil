/**
 * The Netherlands' 12,290 hexagons, in the same places and seen by the same camera as in the pictures in /morph,
 * so that light, snow and colour can be laid over the pictures and land on the right tiles.
 */
export type V3 = [number, number, number];
export interface Box { x: number; y: number; w: number; h: number }
export interface Light { p: V3; c: V3; r: number }
export interface Tile { x: number; y: number; tall: number; wave: number; lake: boolean }

const clamp = (x: number) => Math.min(1, Math.max(0, x)), ease = (x: number) => { const y = clamp(x); return y * y * y * (y * (6 * y - 15) + 10); };
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** A 54 mm lens on a 36 mm sensor, on a picture 1.6 times as wide as it is high. */
const LENS = 3, RATIO = 1.6;

/** The camera at a point in the move, 0 to 1. The numbers are from render/morph.py. */
export class Camera {
  at: V3 = [0, 0, 0]; ahead: V3 = [0, 1, 0]; right: V3 = [1, 0, 0]; up: V3 = [0, 0, 1];
  constructor(public t: number, public box: Box) {
    const d = ease((t - .36) / .3), turn = ((-99 + 14 * t + 10 * d) * Math.PI) / 180, high = ((41 + d) * Math.PI) / 180, far = 21.6 - 5.9 * d;
    const look: V3 = [-.1 + .2 * d, -.45 + .15 * d, .3 - .15 * d], out: V3 = [Math.cos(turn) * Math.cos(high), Math.sin(turn) * Math.cos(high), Math.sin(high)];
    this.at = [look[0] + far * out[0], look[1] + far * out[1], look[2] + far * out[2]]; this.ahead = [-out[0], -out[1], -out[2]];
    const r = cross(this.ahead, [0, 0, 1]), l = Math.hypot(...r); this.right = [r[0] / l, r[1] / l, 0]; this.up = cross(this.right, this.ahead);
  }
  /** Where a point is on the panel, and how many pixels one unit is there. */
  see(x: number, y: number, z: number): V3 {
    const v: V3 = [x - this.at[0], y - this.at[1], z - this.at[2]], far = dot(v, this.ahead), b = this.box;
    return [b.x + (1 + (LENS * dot(v, this.right)) / far) * b.w / 2, b.y + (1 - (LENS * RATIO * dot(v, this.up)) / far) * b.h / 2, (LENS / far) * b.w / 2];
  }
  matrix() {
    const n = 5, f = 45, m = new Float32Array(16), row = (k: number, a: V3, s: number, w = 0) => { for (let i = 0; i < 3; i++) m[i * 4 + k] = a[i] * s; m[12 + k] = -dot(a, this.at) * s + w; };
    row(0, this.right, LENS); row(1, this.up, LENS * RATIO); row(2, this.ahead, (f + n) / (f - n), (-2 * f * n) / (f - n)); row(3, this.ahead, 1); return m;
  }
}

/** How far a tile has risen, and the height of its top. */
export const risen = (wave: number, t: number) => ease((t - .02 - .1 * wave) / (.14 + .02 * wave)) * (1 - ease((t - .32 - .05 * wave) / .12));
export const topOf = (s: Tile, t: number) => .09 + 3 * s.tall * risen(s.wave, t);

/** The file is a grid of bytes: 0 where there is no tile, 1 on the IJsselmeer and Markermeer, and from 2 up the height. */
export async function loadTiles() {
  const b = await (await fetch('/holidays/netherlands.bin')).arrayBuffer(), [w, h, odd] = new Int16Array(b, 0, 4), [r, x0, y0] = new Float32Array(b, 8, 4), g = new Uint8Array(b, 24), list: Tile[] = [];
  for (let j = h - 1; j >= 0; j--) for (let i = 0; i < w; i++) { const v = g[j * w + i]; if (v) list.push({ x: x0 + (2 * i + ((j + odd) % 2)) * (Math.sqrt(3) / 2) * r, y: y0 + j * 1.5 * r, tall: Math.max(0, v - 2) / 253, wave: 0, lake: v === 1 }); }
  let most = 0; for (const s of list) most = Math.max(most, (s.wave = Math.hypot(s.x + 1.2, s.y - .6))); for (const s of list) s.wave /= most;
  return { list, r: r * .954 };
}

const LIGHTS = 24;
const VERTEX = `#version 300 es
precision highp float;
layout(location=0) in vec4 shape; layout(location=1) in vec3 facing; layout(location=2) in vec4 tile; layout(location=3) in vec2 more;
uniform mat4 view; uniform float t, size, front, amount, time; uniform vec2 heart; uniform int mode, was, is, lights; uniform vec4 lamp[${LIGHTS}]; uniform vec3 hue[${LIGHTS}], sky;
out vec4 colour;
float ease(float x) { x = clamp(x, 0., 1.); return x*x*x*(x*(6.*x-15.)+10.); }
vec3 ramp(float x, int k) {
  vec3 a[5] = vec3[5](vec3(.267,.005,.329), vec3(.231,.322,.546), vec3(.128,.567,.551), vec3(.369,.789,.383), vec3(.993,.906,.144)), b[5] = vec3[5](vec3(.05,.03,.53), vec3(.494,.012,.658), vec3(.798,.28,.47), vec3(.973,.585,.252), vec3(.94,.975,.131));
  float p = clamp(x, 0., .999) * 4.; int i = int(p); return k == 1 ? mix(a[i], a[i+1], fract(p)) : mix(b[i], b[i+1], fract(p));
}
// how much of the picture underneath is covered
float cover = 1.;
// what a tile looks like on each of the maps: its colour, and how far it stands up. 0 is the model as it was
vec4 look(int k) {
  float tall = tile.z, seed = more.x, marked = more.y;
  if (k == 1 || k == 2) return vec4(ramp(pow(tall, .55) * 1.25, k), 0.);
  if (k == 3) return marked > .5 ? vec4(1., .81, .23, max(0., .85 - 3. * tall)) : vec4(.36, .5, .95, 0.);
  if (k == 4) {
    if (marked > .5) return vec4(vec3(.33,.68,.97) + .05 * sin(time * 1.6 + tile.x * 5. + tile.y * 9.), 0.);
    // Earth Day: quiet places green over and grow trees, and only the tallest towns keep their colour
    float wild = 1. - smoothstep(.1, .3, tall), tree = step(.72, seed) * wild; vec3 leaf = mix(vec3(.36,.72,.36), vec3(.62,.86,.42), fract(seed * 7.)), wood = mix(vec3(.07,.40,.24), vec3(.16,.55,.30), fract(seed * 13.));
    return vec4(mix(mix(vec3(.97,.96,.93), vec3(1.,.55,.65), clamp(tall*1.5,0.,1.)), mix(leaf, wood, tree), wild), tree * (.13 + .15 * fract(seed * 31.) + .015 * sin(time * 1.4 + tile.x * 2. + tile.y)));
  }
  if (k == 7) {
    // Canada Day: ribbons of red and white in a wind. Not laid out as the flag and with no maple leaf, as both are protected
    float roll = (tile.x * .8 + tile.y * .6) * 2.3 + .75 * sin((tile.y * .8 - tile.x * .6) * 1.1 + time * .5) - time * 1.3, red = smoothstep(-.12, .12, sin(roll));
    return vec4(mix(vec3(.98,.98,.97), vec3(.90,.09,.12), red) * (.88 + .14 * cos(roll * 2.)), max(0., .5 + .2 * sin(roll) - 3. * tall));
  }
  if (k == 10) {
    // the walk: how far along the path the nearest part of it is, and how far away. The land turns green once the walkers have passed
    bool lake = marked > 999.; float v = lake ? marked - 1000. : marked, off = floor(v / 2.) * .02, along = v - 2. * floor(v / 2.), since = amount - along, reach = since * 5.5 + .1 * sin(tile.x * 9.) * sin(tile.y * 7.), edge = reach - off;
    if (since > 0. && off < .05) return vec4(vec3(1., .20, .45), max(0., .17 - 3. * tall * .3));
    cover = since > 0. ? smoothstep(-.12, .05, edge) : 0.; float wave = since > 0. ? exp(-pow(edge / .16, 2.)) * .22 : 0.;
    if (lake) return vec4(vec3(.33,.68,.97) + .05 * sin(time * 1.6 + tile.x * 5. + tile.y * 9.), wave);
    float wild = 1. - smoothstep(.1, .3, tall), tree = step(.74, seed) * wild * smoothstep(0., .5, edge) * smoothstep(.09, .16, off); vec3 leaf = mix(vec3(.42,.76,.38), vec3(.66,.88,.46), fract(seed * 7.)), wood = mix(vec3(.09,.44,.26), vec3(.18,.58,.32), fract(seed * 13.));
    return vec4(mix(mix(vec3(.97,.96,.93), vec3(1.,.55,.65), clamp(tall * 1.5, 0., 1.)), mix(leaf, wood, min(1., tree * 2.)), wild), wave + tree * (.12 + .14 * fract(seed * 31.)));
  }
  return vec4(mix(vec3(.96,.955,.94), vec3(1.,.18,.43), clamp(tall * 1.5, 0., 1.)), 0.);
}
// what the lamps give to a point
vec3 lamplight(vec3 p) {
  vec3 sum = vec3(0.);
  for (int i = 0; i < lights; i++) { vec3 v = lamp[i].xyz - p; float d = length(v), k = d / lamp[i].w; sum += hue[i] * max(0., dot(facing, v / d) * .8 + .2) / (1. + 6. * k * k) * smoothstep(3., 1.5, k); }
  return sum;
}
void main() {
  float w = tile.w, up = ease((t-.02-.1*w)/(.14+.02*w)) * (1.-ease((t-.32-.05*w)/.12)), z = .09 + 3.*tile.z*up, low = 0.; colour = vec4(0.);
  if (mode == 1) {
    float d = distance(tile.xy, heart), near = exp(-pow((d - front) / .32, 2.)), done = smoothstep(.12, -.12, d - front); vec4 a = look(was), b = look(is), c = mix(a, b, done);
    z += (c.a + .55 * near) * up; float shade = facing.z > .5 ? 1. : .72 + .2 * dot(facing.xy, vec2(-.85, -.2)); colour = vec4(mix(c.rgb, vec3(1.), near * .45) * shade, 1.);
    // the pictures show through wherever this map is the model as it was
    float bare = mix(was == 0 ? 1. : 0., is == 0 ? 1. : 0., done); colour *= clamp((1. - bare + near * 1.6) , 0., 1.) * cover;
    // at night there is only a little light, and whatever the fireworks give
    if (sky.b > 0.) { vec3 q = vec3(tile.xy + shape.xy * size, mix(0., z, shape.z)); colour.rgb *= sky + lamplight(q); }
  } else if (mode == 2) {
    float s = smoothstep(more.x * .75, more.x * .75 + .25, amount); low = z; z += .055 * s; colour = vec4(vec3(facing.z > .5 ? 1. : .84, facing.z > .5 ? 1. : .89, facing.z > .5 ? 1. : .98), 1.) * s * .94;
  }
  // Halloween. done is how far this tile has turned from the country at night into a pumpkin
  float done = 0., near = 0., skin = 0., rib = 0., cut = more.y;
  if (mode == 3) {
    float d = distance(tile.xy, heart); near = exp(-pow((d - front) / .3, 2.)); done = smoothstep(.12, -.12, d - front); done = mix(float(was), float(is), done);
    vec2 q = (tile.xy - vec2(1.1, .55)) / vec2(4.5, 4.5); float e = length(q), round = sqrt(max(0., 1. - e * e)); skin = smoothstep(1., .95, e);
    rib = abs(cos(q.x / max(.25, sqrt(max(0., 1. - q.y * q.y * .85))) * 7.2)); rib = 1. - pow(1. - rib, 2.2);
    float flesh = .34 + .6 * round + .13 * rib * round; flesh = max(z, cut > .5 ? flesh - .34 : flesh); z += ((flesh - z) * skin * done + .5 * near) * up;
  }
  vec3 p = vec3(tile.xy + shape.xy * size, mix(low, z, shape.z));
  if (mode == 3) {
    float topside = facing.z, side = .5 + .28 * dot(facing.xy, vec2(.75, -.4)), tall = tile.z, flick = 1. + .07 * sin(time * 9.) + .05 * sin(time * 23.);
    // sides are darker towards the ground, where less light gets in
    float shade = topside > .5 ? 1. : side * mix(.35, 1., shape.z);
    vec3 night = mix(vec3(.21,.16,.40), vec3(.30,.20,.46), fract(more.x * 7.)) * shade + vec3(1., .42, .06) * smoothstep(.07, .5, tall) * (.3 + .7 * shape.z) * 1.15;
    vec3 peel = mix(vec3(.60,.17,.02), vec3(1.,.50,.07), rib * .8 + .2 * fract(more.x * 5.)), vine = mix(vec3(.16,.36,.14), vec3(.34,.56,.18), fract(more.x * 9.));
    vec3 day = mix(vine, peel, skin) * shade * .95 + vec3(1., .4, .05) * smoothstep(.1, .5, tall) * .55 * (1. - cut), fire = mix(vec3(1.,.62,.10), vec3(1.,.90,.42), fract(more.x * 3.) * .6 + .2) * flick * (topside > .5 ? 1. : .8);
    day = mix(day, fire, cut * skin); vec3 glow = lamplight(p);
    vec3 c = mix(night, day, done) + glow * mix(vec3(.75, .6, .8), vec3(1., .55, .25), done) * (1. - cut * skin * done);
    colour = vec4(mix(c, vec3(1., .72, .3), near * .6), 1.);
  }
  if (mode == 0) {
    vec3 sum = sky * (facing.z > .5 ? 1. : .55);
    sum += lamplight(p);
    // the towns are lit at night, the bigger the brighter
    sum += vec3(1., .5, .16) * smoothstep(.06, .6, tile.z) * (.35 + .65 * shape.z) * up;
    colour = vec4(sum * mix(vec3(1.), vec3(1.,.5,.6), clamp(tile.z * 1.5, 0., 1.) * shape.z), 1.);
  }
  gl_Position = view * vec4(p, 1.);
}`;
const FRAGMENT = `#version 300 es
precision mediump float; in vec4 colour; uniform float fade; out vec4 o; void main() { o = colour * fade; }`;

/** Draws the tiles again on top of the pictures: 'light' adds light to them, 'map' recolours and lifts them, 'snow' caps them, and 'haunt' is Halloween. */
export class Relief {
  private g: WebGL2RenderingContext | null; private u: Record<string, WebGLUniformLocation | null> = {}; private count = 0; private n = 0;
  front = 0; was = 0; is = 0; amount = 0; time = 0; sky: V3 = [0, 0, 0]; heart = [-.779, .767];
  constructor(public cv: HTMLCanvasElement, private mode: 'light' | 'map' | 'snow' | 'haunt', tiles: Tile[], private size: number, marked?: (s: Tile) => boolean | number) {
    const g = this.g = cv.getContext('webgl2', { antialias: true, premultipliedAlpha: true }); if (!g) return;
    const p = g.createProgram()!; for (const [kind, text] of [[g.VERTEX_SHADER, VERTEX], [g.FRAGMENT_SHADER, FRAGMENT]] as const) { const s = g.createShader(kind)!; g.shaderSource(s, text); g.compileShader(s); g.attachShader(p, s); }
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) { console.warn(g.getProgramInfoLog(p), ...(g.getAttachedShaders(p) ?? []).map((s) => g.getShaderInfoLog(s))); this.g = null; return; } g.useProgram(p);
    for (const k of ['view', 't', 'size', 'front', 'amount', 'time', 'heart', 'mode', 'was', 'is', 'lights', 'lamp', 'hue', 'sky', 'fade']) this.u[k] = g.getUniformLocation(p, k);
    // one hexagon: its top, and the four sides this camera can ever see
    const v: number[] = [], c = (k: number) => [Math.cos(((60 * k + 30) * Math.PI) / 180), Math.sin(((60 * k + 30) * Math.PI) / 180)], put = (k: number, z: number, f: number[]) => v.push(...c(k), z, 0, ...f);
    for (let k = 1; k < 5; k++) for (const i of [0, k, k + 1]) put(i, 1, [0, 0, 1]);
    for (const k of [2, 3, 4, 5]) { const a = ((60 * k + 60) * Math.PI) / 180, f = [Math.cos(a), Math.sin(a), 0]; for (const [i, z] of [[k, 0], [k + 1, 0], [k + 1, 1], [k, 0], [k + 1, 1], [k, 1]]) put(i, z, f); }
    this.count = v.length / 7; this.n = tiles.length;
    const buffer = (d: Float32Array) => { g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, d, g.STATIC_DRAW); }, attr = (i: number, n: number, stride: number, off: number, each = 0) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, stride * 4, off * 4); g.vertexAttribDivisor(i, each); };
    buffer(new Float32Array(v)); attr(0, 4, 7, 0); attr(1, 3, 7, 4);
    buffer(new Float32Array(tiles.flatMap((s) => [s.x, s.y, s.tall, s.wave, Math.random(), Number(marked?.(s) ?? 0)]))); attr(2, 4, 6, 0, 1); attr(3, 2, 6, 4, 1);
    g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  }
  draw(cam: Camera, fade: number, lights: Light[] = []) {
    const { g, u } = this; if (!g) return; g.viewport(0, 0, this.cv.width, this.cv.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); if (fade <= 0) return;
    const l = lights.slice(0, LIGHTS); g.uniformMatrix4fv(u.view, false, cam.matrix()); g.uniform1f(u.t, cam.t); g.uniform1f(u.size, this.size); g.uniform1f(u.front, this.front); g.uniform1f(u.amount, this.amount); g.uniform1f(u.time, this.time); g.uniform1f(u.fade, fade);
    g.uniform2f(u.heart, this.heart[0], this.heart[1]); g.uniform1i(u.was, this.was); g.uniform1i(u.is, this.is); g.uniform3fv(u.sky, this.sky); g.uniform1i(u.lights, l.length);
    if (l.length) { g.uniform4fv(u.lamp, l.flatMap((s) => [...s.p, s.r])); g.uniform3fv(u.hue, l.flatMap((s) => s.c)); }
    const pass = (m: number) => { g.uniform1i(u.mode, m); g.drawArraysInstanced(g.TRIANGLES, 0, this.count, this.n); };
    // snow is hidden by whatever stands in front of it, so the tiles are first drawn unseen
    if (this.mode === 'snow') { g.colorMask(false, false, false, false); pass(0); g.colorMask(true, true, true, true); pass(2); } else pass(this.mode === 'map' ? 1 : this.mode === 'haunt' ? 3 : 0);
  }
}
