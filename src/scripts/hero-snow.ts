/**
 * Snow that gathers on the hero, for visitors to play in.
 *
 * Falling flakes from snow.ts settle on the name, the copy, the link chips
 * and the ground. A mouse brushes the snow off again.
 *
 * Dragging along the ground rolls a snowball, and three of them stack into a
 * snowman. Clicking anywhere else throws a snowball at that spot. A snowman
 * who gets hit falls apart, rebuilds in a new hat, and throws one back.
 * Finished snowmen are kept in localStorage, so they are there next time.
 *
 * With reduced motion the scene is drawn once, settled, and left still.
 */

import { isDark, setLander } from './snow';

/** A ledge that holds snow, sampled every `step` pixels from `x`. */
interface Surface {
  kind: 'letter' | 'copy' | 'chip' | 'ground';
  x: number;
  step: number;
  /** Height of the bare ledge. */
  base: Float32Array;
  /** Deepest the snow may get, tapered at the ends. */
  cap: Float32Array;
  depth: Float32Array;
}

interface Powder {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
}

interface Snowball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  left: number;
  total: number;
  /** Radius on leaving the hand, and on arrival. */
  near: number;
  far: number;
  /** Undefined when the visitor threw it. */
  from?: Snowman;
}

/** What a snowball leaves behind, fading as it melts. */
interface Splat {
  life: number;
  blobs: { x: number; y: number; r: number }[];
}

/** One loose piece of a snowman, as an offset from where it belongs. */
interface Part {
  homeY: number;
  radius: number;
  dx: number;
  dy: number;
  rot: number;
  vx: number;
  vy: number;
  /** Below 1 while a ball is still growing to full size. */
  scale: number;
}

type Hat = 'top' | 'toque' | 'hard';
const HATS: Hat[] = ['top', 'toque', 'hard'];

interface Snowman {
  /** Position across the hero, 0 to 1, so it survives a resize. */
  t: number;
  /** How many of the three balls are in place. */
  pieces: number;
  /** Set when a visitor hits it, cleared when it throws one back. */
  owes: boolean;
  /** Delay between pieces as they come together. */
  stagger: number;
  x: number;
  y: number;
  /** Height in pixels. Everything about the figure scales from it. */
  s: number;
  state: 'standing' | 'fallen' | 'building';
  since: number;
  /** Base, torso, head, hat. */
  parts: Part[];
  hat: Hat;
  hover: boolean;
  throwing: number;
  /** The arm that throws: -1 is the left, 1 the right. */
  side: number;
  blink: number;
  lookX: number;
  lookY: number;
  button: HTMLButtonElement;
}

const GRAVITY = 1500;
const BALL_GRAVITY = 1000;
const BRUSH_RADIUS = 16;
const RADII = [0.235, 0.175, 0.13];
const SMALLEST = 56;
const STORE = 'snowmen';

const between = (min: number, max: number) => min + Math.random() * (max - min);
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

const hero = document.querySelector<HTMLElement>('.hero');
const nameEl = hero?.querySelector<HTMLElement>('[data-name]');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

if (hero && nameEl) {
  const canvas = document.createElement('canvas');
  canvas.className = 'hero-snow';
  canvas.setAttribute('aria-hidden', 'true');
  hero.append(canvas);
  const ctx = canvas.getContext('2d');
  if (ctx) run(hero, nameEl, canvas, ctx);
}

function run(
  hero: HTMLElement,
  nameEl: HTMLElement,
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
) {
  let width = 0;
  let height = 0;
  let ratio = 1;
  let surfaces: Surface[] = [];
  let powder: Powder[] = [];
  let balls: Snowball[] = [];
  let splats: Splat[] = [];
  let snowmen: Snowman[] = [];
  /** The ball under the visitor's hand. */
  let roll: { x: number; r: number; rot: number; goal: number } | undefined;
  let copy: { left: number; right: number; bottom: number }[] = [];
  const pointer = { x: 0, y: 0, active: false };
  const seed = Math.random() * 100;

  /** Slow, repeatable unevenness between 0 and 1. */
  const lumps = (x: number) =>
    0.5 + 0.25 * Math.sin(x * 0.045 + seed) + 0.25 * Math.sin(x * 0.017 + seed * 2.3);

  /* ----------------------------------------------------------- measuring -- */

  function surface(
    kind: Surface['kind'],
    x: number,
    step: number,
    base: number[],
    cap: (i: number) => number,
  ): Surface {
    return {
      kind,
      x,
      step,
      base: Float32Array.from(base),
      cap: Float32Array.from(base, (_, i) => cap(i)),
      depth: new Float32Array(base.length),
    };
  }

  /** Draws a glyph off screen and reads back its upper outline, so snow sits
      on the real letterform: the foot of an L, the shoulders of an S. The rect
      is the glyph's own box, with the font centred on its height. */
  function glyphSurfaces(
    kind: 'letter' | 'copy',
    text: string,
    style: CSSStyleDeclaration,
    rect: DOMRect,
    origin: DOMRect,
  ): Surface[] {
    const fontSize = parseFloat(style.fontSize);
    const scratch = document.createElement('canvas');
    const pad = Math.ceil(fontSize * 0.1);
    scratch.width = Math.ceil(rect.width + fontSize * 0.2) + pad * 2;
    scratch.height = Math.ceil(fontSize * 1.5);
    const pen = scratch.getContext('2d', { willReadFrequently: true });
    if (!pen || !fontSize) return [];

    pen.font = `${style.fontWeight} ${fontSize}px ${style.fontFamily}`;
    const glyph = style.textTransform === 'uppercase' ? text.toUpperCase() : text;
    const metrics = pen.measureText(glyph);
    // Rounded, because that is what layout does with them.
    const ascent = Math.round(metrics.fontBoundingBoxAscent);
    const descent = Math.round(metrics.fontBoundingBoxDescent);
    const baseline = rect.top - origin.top + (rect.height - ascent - descent) / 2 + ascent;
    const inkLine = Math.round(fontSize * 1.1);
    pen.fillText(glyph, pad, inkLine);

    const { data, width: w, height: h } = pen.getImageData(0, 0, scratch.width, scratch.height);
    const step = kind === 'letter' ? 2 : 1;
    const tops: number[] = [];
    for (let x = 0; x < w; x += step) {
      // The photograph in a big letter stops at the edge of its box, which
      // tight tracking makes narrower than the glyph. No ink, no snow.
      if (kind === 'letter' && (x < pad || x > pad + rect.width)) {
        tops.push(Infinity);
        continue;
      }
      let y = 0;
      while (y < h && data[(y * w + x) * 4 + 3] < 128) y++;
      tops.push(y < h ? y : Infinity);
    }

    const deepest = kind === 'letter' ? clamp(fontSize * 0.085, 4, 17) : clamp(fontSize * 0.12, 1.6, 3);
    const left = rect.left - origin.left - pad;
    const found: Surface[] = [];
    // Small text only catches snow along the top. Filling the bowl of a u or
    // the foot of an L at that size costs more legibility than it is worth.
    const lowest = kind === 'copy' ? Math.min(...tops) + fontSize * 0.22 : Infinity;
    let begin = 0;
    while (begin < tops.length) {
      if (tops[begin] === Infinity) {
        begin++;
        continue;
      }
      // Walk along until the outline ends or turns too steep to hold snow.
      let end = begin;
      while (end + 1 < tops.length && Math.abs(tops[end + 1] - tops[end]) <= step * 1.1) end++;
      const count = end - begin + 1;
      const wideEnough = count * step >= (kind === 'letter' ? Math.max(8, fontSize * 0.07) : 3);
      if (wideEnough && tops[begin] <= lowest) {
        const run = tops.slice(begin, end + 1);
        const from = begin;
        // Against a taller stroke the drift piles up instead of tapering.
        const wallLeft = (tops[begin - 1] ?? Infinity) < tops[begin];
        const wallRight = (tops[end + 1] ?? Infinity) < tops[end];
        found.push(
          surface(kind, left + from * step, step, run.map((y) => baseline + y - inkLine), (i) => {
            const toLeft = wallLeft ? Infinity : i * step;
            const toRight = wallRight ? Infinity : (count - 1 - i) * step;
            const taper = Math.sqrt(clamp(Math.min(toLeft, toRight) / (deepest * 1.1), 0, 1));
            const slope =
              Math.abs(run[Math.min(count - 1, i + 3)] - run[Math.max(0, i - 3)]) / (6 * step);
            const hold = clamp(1.15 - slope * 1.2, 0, 1);
            return deepest * taper * hold * (0.68 + 0.32 * lumps(left + (from + i) * step));
          }),
        );
      }
      begin = end + 1;
    }
    return found;
  }

  /** Running text, one character at a time so wrapping and tracking are the
      browser's own. */
  function copySurfaces(node: HTMLElement, origin: DOMRect): Surface[] {
    const style = getComputedStyle(node);
    const range = document.createRange();
    const found: Surface[] = [];
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const text = walker.currentNode as Text;
      for (let i = 0; i < text.data.length; i++) {
        if (!text.data[i].trim()) continue;
        range.setStart(text, i);
        range.setEnd(text, i + 1);
        found.push(...glyphSurfaces('copy', text.data[i], style, range.getBoundingClientRect(), origin));
      }
    }
    return found;
  }

  function chipSurface(chip: HTMLElement, origin: DOMRect): Surface {
    const rect = chip.getBoundingClientRect();
    const step = 2;
    const count = Math.max(2, Math.floor(rect.width / step) + 1);
    const x = rect.left - origin.left;
    const y = rect.top - origin.top + 0.5;
    return surface('chip', x, step, new Array(count).fill(y), (i) => {
      const edge = Math.min(i, count - 1 - i) * step;
      return 6 * Math.sqrt(clamp(edge / 8, 0, 1)) * (0.6 + 0.4 * lumps((x + i * step) * 2));
    });
  }

  function groundSurface(): Surface {
    const step = 4;
    const count = Math.ceil(width / step) + 1;
    // Never deeper than the hero's own bottom padding, so no text is buried.
    const room = Math.max(16, parseFloat(getComputedStyle(hero).paddingBottom) - 4);
    return surface('ground', 0, step, new Array(count).fill(height), (i) => {
      const t = (i * step) / width;
      const banks = Math.abs(t - 0.5) * 2;
      return room * (0.55 + 0.2 * lumps(i * step * 0.45)) + banks ** 2 * 14;
    });
  }

  const fullness: Record<Surface['kind'], number> = { letter: 0.18, copy: 0.1, chip: 0.1, ground: 0.45 };

  function measure() {
    // Carry on from however much had already settled.
    for (const kind of ['letter', 'copy', 'chip', 'ground'] as const) {
      let depth = 0;
      let cap = 0;
      for (const s of surfaces) {
        if (s.kind !== kind) continue;
        for (let i = 0; i < s.cap.length; i++) {
          depth += s.depth[i];
          cap += s.cap[i];
        }
      }
      if (cap > 0) fullness[kind] = depth / cap;
    }

    width = hero.clientWidth;
    height = hero.clientHeight;
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);

    const origin = hero.getBoundingClientRect();
    surfaces = [
      ...[...nameEl.querySelectorAll<HTMLElement>('.ltr')].flatMap((l) =>
        glyphSurfaces('letter', l.textContent ?? '', getComputedStyle(l), l.getBoundingClientRect(), origin),
      ),
      ...[...hero.querySelectorAll<HTMLElement>('.lead, .roles li')].flatMap((c) => copySurfaces(c, origin)),
      ...[...hero.querySelectorAll<HTMLElement>('.chip')].map((c) => chipSurface(c, origin)),
      groundSurface(),
    ];
    for (const s of surfaces) {
      const full = reduced.matches ? 0.9 : fullness[s.kind];
      for (let i = 0; i < s.cap.length; i++) s.depth[i] = s.cap[i] * full;
    }
    copy = [...hero.querySelectorAll<HTMLElement>('.roles, .lead, .inline-links, .name')].map((node) => {
      const rect = node.getBoundingClientRect();
      return {
        left: rect.left - origin.left,
        right: rect.right - origin.left,
        bottom: rect.bottom - origin.top,
      };
    });
    roll = undefined;
    snowmen.forEach(place);
    guide();
    draw(performance.now());
  }

  /* ------------------------------------------------------------- snowmen -- */

  const tallest = () => (width > 832 ? 158 : 122);
  const floor = () => height - 9;

  /** How tall a snowman can stand here without its hat reaching the copy. */
  function sizeAt(x: number): number {
    const half = tallest() * 0.42;
    let ceiling = 0;
    for (const c of copy) if (c.left < x + half && c.right > x - half) ceiling = Math.max(ceiling, c.bottom);
    return Math.min(tallest(), (floor() - ceiling - 14) / 1.1);
  }

  /** The closest place to x with headroom, and elbow room if there is any. */
  function spotNear(x: number): number | undefined {
    const margin = tallest() * 0.4;
    for (const gap of [tallest() * 0.55, 0]) {
      for (let d = 0; d < width; d += 10) {
        for (const at of [x - d, x + d]) {
          if (at < margin || at > width - margin || sizeAt(at) < SMALLEST) continue;
          // The scroll cue stands in the middle on wide screens. Leave it room.
          if (width > 832 && Math.abs(at - width / 2) < tallest() * 0.28 + 24) continue;
          if (snowmen.every((m) => Math.abs(m.x - at) >= gap)) return at;
        }
      }
    }
    return undefined;
  }

  const makeParts = (s: number): Part[] =>
    [
      [0.215, RADII[0]],
      [0.545, RADII[1]],
      [0.795, RADII[2]],
      [0.9, 0.07],
    ].map(([up, r]) => ({
      homeY: -up * s, radius: r * s, dx: 0, dy: 0, rot: 0, vx: 0, vy: 0, scale: 1,
    }));

  function makeSnowman(t: number, hat: Hat, pieces: number): Snowman {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'snowman';
    button.setAttribute('aria-label', 'Throw a snowball at the snowman');
    hero.append(button);
    const man: Snowman = {
      t, hat, pieces, button,
      x: 0, y: 0, s: 0,
      state: 'standing', since: 0, stagger: 0, owes: false,
      parts: makeParts(0),
      side: t < 0.5 ? 1 : -1,
      hover: false, throwing: 0, blink: between(1, 4), lookX: 0, lookY: 0,
    };
    button.addEventListener('pointerenter', () => (man.hover = true));
    button.addEventListener('pointerleave', () => (man.hover = false));
    button.addEventListener('focus', () => (man.hover = button.matches(':focus-visible')));
    button.addEventListener('blur', () => (man.hover = false));
    button.addEventListener('click', () => throwFromHere(man.x, man.y - man.s * 0.55));
    place(man);
    return man;
  }

  /** Stands a snowman at its spot, all in one piece. */
  function place(man: Snowman) {
    man.x = man.t * width;
    man.y = floor();
    const s = sizeAt(man.x);
    const fits = s >= SMALLEST;
    man.s = fits ? s : 0;
    man.state = 'standing';
    man.parts = makeParts(man.s);
    man.button.hidden = !fits || reduced.matches;
    Object.assign(man.button.style, {
      left: `${man.x - s * 0.28}px`,
      top: `${man.y - s * 1.08}px`,
      width: `${s * 0.56}px`,
      height: `${s * 1.08}px`,
    });
  }

  function save() {
    try {
      const done = snowmen.filter((m) => m.pieces === 3).map(({ t, hat }) => ({ t, hat }));
      localStorage.setItem(STORE, JSON.stringify(done));
    } catch {
      /* Private mode, not worth handling. */
    }
  }

  function restore() {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(STORE) ?? '[]');
      if (!Array.isArray(saved)) return;
      for (const { t, hat } of saved.slice(-6)) {
        if (typeof t === 'number' && t > 0 && t < 1 && HATS.includes(hat)) {
          snowmen.push(makeSnowman(t, hat, 3));
        }
      }
    } catch {
      /* Nothing worth keeping. */
    }
  }

  /* ------------------------------------------------------------ building -- */

  // A real button along the ground, so building works from a keyboard too.
  const ground = document.createElement('button');
  ground.type = 'button';
  ground.className = 'snow-ground';
  const hint = document.createElement('p');
  hint.className = 'snow-hint label';
  hero.append(ground, hint);

  const unfinished = () => snowmen.find((m) => m.pieces < 3);

  /** Keeps the hint and the button label on the next thing to do. */
  function guide() {
    const possible = !reduced.matches && spotNear(width / 2) !== undefined;
    ground.hidden = !possible;
    const stage = unfinished()?.pieces ?? 0;
    ground.setAttribute('aria-label', ['Build a snowman', 'Add the middle', 'Add the head'][stage]);
    const tap = window.matchMedia('(hover: hover)').matches ? 'Click' : 'Tap';
    hint.textContent = [
      `Drag the snow to build a snowman. ${tap} anywhere to throw a snowball.`,
      'Now roll the middle.',
      'Now roll the head.',
    ][stage];
    hint.toggleAttribute('data-show', possible && (stage > 0 || snowmen.length === 0));
  }

  function startRoll(x: number) {
    const man = unfinished();
    if (reduced.matches || man?.state === 'fallen') return;
    const size = man ? man.s : Math.max(SMALLEST, sizeAt(spotNear(x) ?? x));
    roll = { x, r: 7, rot: 0, goal: RADII[man?.pieces ?? 0] * size };
  }

  function moveRoll(x: number) {
    if (!roll) return;
    const to = clamp(x, roll.r, width - roll.r);
    const moved = to - roll.x;
    roll.x = to;
    roll.rot += moved / roll.r;
    roll.r = Math.min(roll.goal, roll.r + Math.abs(moved) * 0.13);
    // The snow has to come from somewhere, so the ball leaves a track.
    const bed = surfaces.find((s) => s.kind === 'ground');
    if (!bed) return;
    const reach = Math.ceil((Math.abs(moved) + roll.r * 0.6) / bed.step);
    const mid = Math.round((to - moved / 2) / bed.step);
    for (let i = Math.max(0, mid - reach); i <= Math.min(bed.depth.length - 1, mid + reach); i++) {
      bed.depth[i] = Math.max(bed.cap[i] * 0.3, bed.depth[i] - Math.abs(moved) * 0.035);
    }
    if (Math.abs(moved) > 5) puff(to, floor() - 4, 2, 50);
  }

  /** Lets go: the ball becomes the next piece and hops into place. */
  function endRoll() {
    if (!roll) return;
    const ball = roll;
    roll = undefined;
    let man = unfinished();
    if (!man) {
      const x = spotNear(ball.x);
      if (x === undefined) return;
      if (snowmen.length >= (width > 832 ? 6 : 3)) {
        // Full house. The oldest goes back to being snow.
        const [oldest] = snowmen.splice(0, 1);
        if (oldest.s) puff(oldest.x, oldest.y - oldest.s * 0.5, 60, 200);
        oldest.button.remove();
      }
      const last = snowmen.at(-1);
      const hat = HATS[last ? (HATS.indexOf(last.hat) + 1) % HATS.length : 0];
      man = makeSnowman(x / width, hat, 0);
      snowmen.push(man);
    }
    if (!man.s) return;
    const index = man.pieces;
    const part = man.parts[index];
    part.dx = ball.x - man.x;
    part.dy = -ball.r - part.homeY;
    part.scale = ball.r / part.radius;
    part.rot = Math.atan2(Math.sin(ball.rot), Math.cos(ball.rot));
    part.vx = 0;
    part.vy = -240 * index;
    man.pieces++;
    man.state = 'building';
    man.since = 0;
    man.stagger = 0;
    if (man.pieces === 3) {
      // The hat drops in last.
      Object.assign(man.parts[3], { dx: 0, dy: -man.s * 1.1, vx: 0, vy: 0, rot: 0.5 * man.side });
      man.stagger = 0.16;
      save();
    }
    guide();
  }

  const localX = (event: PointerEvent) => event.clientX - canvas.getBoundingClientRect().left;
  ground.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    ground.setPointerCapture(event.pointerId);
    startRoll(localX(event));
  });
  ground.addEventListener('pointermove', (event) => moveRoll(localX(event)));
  ground.addEventListener('pointerup', endRoll);
  ground.addEventListener('pointercancel', () => (roll = undefined));
  ground.addEventListener('click', (event) => {
    // Pointers are handled above. No detail means a key or assistive tech.
    if (event.detail !== 0) return;
    startRoll(unfinished()?.x ?? width * between(0.12, 0.88));
    endRoll();
  });

  /* ------------------------------------------------------------ behaving -- */

  function topple(man: Snowman, direction: number) {
    if (man.state === 'fallen' || !man.s || reduced.matches) return;
    man.state = 'fallen';
    man.since = 0;
    const force = man.s / 130;
    man.parts.forEach((part, i) => {
      part.vx = direction * between(50, 110) * (0.4 + i * 0.75) * force;
      part.vy = -between(70, 150) * (0.3 + i * 0.75) * force;
    });
    puff(man.x, man.y - man.s * 0.2 * man.pieces, 34, 190);
  }

  function updateSnowman(man: Snowman, dt: number) {
    man.since += dt;
    man.throwing = Math.max(0, man.throwing - dt);
    man.blink -= dt;
    if (man.blink < -0.12) man.blink = between(2, 6);

    const headY = man.y - man.s * 0.8;
    const reach = Math.hypot(pointer.x - man.x, pointer.y - headY) || 1;
    const wantX = pointer.active ? (pointer.x - man.x) / Math.max(reach, 60) : man.side * 0.5;
    const wantY = pointer.active ? (pointer.y - headY) / Math.max(reach, 60) : 0;
    const ease = 1 - Math.exp(-dt * 8);
    man.lookX += (wantX - man.lookX) * ease;
    man.lookY += (wantY - man.lookY) * ease;

    if (man.state === 'fallen') {
      for (const part of man.parts) {
        part.scale = 1;
        part.vy += GRAVITY * dt;
        part.dx += part.vx * dt;
        part.dy += part.vy * dt;
        part.rot += (part.vx / part.radius) * dt;
        const rest = -part.radius - part.homeY;
        if (part.dy > rest) {
          part.dy = rest;
          if (part.vy > 160) puff(man.x + part.dx, man.y - 6, 5, 80);
          part.vy *= -0.34;
          part.vx *= Math.exp(-dt * 5);
        }
        // Stay on stage.
        const edge = man.x + part.dx;
        if (edge < part.radius || edge > width - part.radius) {
          part.dx = clamp(edge, part.radius, width - part.radius) - man.x;
          part.vx *= -0.5;
        }
      }
      if (man.since > 2.1) {
        man.state = 'building';
        man.since = 0;
        man.stagger = 0.24;
        man.hat = HATS[(HATS.indexOf(man.hat) + 1) % HATS.length];
        save();
        // Unwind whole turns so nothing spins like a top on the way back.
        for (const part of man.parts) {
          part.rot = Math.atan2(Math.sin(part.rot), Math.cos(part.rot));
          part.vx = part.vy = 0;
        }
      }
    } else if (man.state === 'building') {
      // Bottom up: base, torso, head, hat, each on a soft spring.
      man.parts.forEach((part, i) => {
        part.scale += (1 - part.scale) * (1 - Math.exp(-dt * 5));
        if (man.since < i * man.stagger) return;
        part.vx += (-part.dx * 120 - part.vx * 15) * dt;
        part.vy += (-part.dy * 120 - part.vy * 15) * dt;
        part.dx += part.vx * dt;
        part.dy += part.vy * dt;
        part.rot *= Math.exp(-dt * 7);
      });
      if (man.since > 2.4) {
        man.state = 'standing';
        for (const part of man.parts) {
          part.dx = part.dy = part.rot = part.vx = part.vy = 0;
          part.scale = 1;
        }
        if (man.owes && man.pieces === 3) {
          man.owes = false;
          // At the visitor, unless they are still standing right on top of it.
          const clearShot = pointer.active && Math.abs(pointer.x - man.x) > man.s * 0.5;
          if (clearShot) throwBack(man, pointer.x, pointer.y);
          else throwBack(man, width * between(0.35, 0.65), height * between(0.3, 0.6));
        }
      }
    }
  }

  /* ------------------------------------------------- powder and snowballs -- */

  function puff(x: number, y: number, count: number, speed: number) {
    if (powder.length > 500) return;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const v = Math.sqrt(Math.random()) * speed;
      powder.push({
        x, y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v - speed * 0.35,
        size: between(0.8, 2.6),
        life: between(0.5, 1.2),
      });
    }
  }

  /** Knocks settled snow loose around a point. */
  function clear(x: number, y: number, radius: number, strength: number, push: number) {
    for (const s of surfaces) {
      if (s.kind === 'ground') continue;
      const first = Math.max(0, Math.floor((x - radius - s.x) / s.step));
      const last = Math.min(s.depth.length - 1, Math.ceil((x + radius - s.x) / s.step));
      for (let i = first; i <= last; i++) {
        const sx = s.x + i * s.step;
        const top = s.base[i] - s.depth[i];
        const dy = y < top ? top - y : Math.max(0, y - s.base[i]);
        const near = 1 - Math.hypot(sx - x, dy) / radius;
        if (near <= 0 || s.depth[i] < 0.4) continue;
        const lost = s.depth[i] * Math.min(1, near * strength);
        s.depth[i] -= lost;
        if (powder.length < 500 && Math.random() < lost * 0.35) {
          powder.push({
            x: sx, y: top,
            vx: push * between(0.2, 0.7) + between(-30, 30),
            vy: -between(10, 90),
            size: between(0.9, 2.6),
            life: between(0.6, 1.4),
          });
        }
      }
    }
  }

  function launch(
    x: number, y: number, toX: number, toY: number,
    time: number, near: number, far: number, from?: Snowman,
  ) {
    balls.push({
      x, y,
      vx: (toX - x) / time,
      vy: (toY - y) / time - (BALL_GRAVITY * time) / 2,
      left: time, total: time, near, far, from,
    });
  }

  /** The visitor's throw: in from this side of the glass, shrinking away. */
  function throwFromHere(x: number, y: number) {
    if (reduced.matches || balls.length > 12) return;
    launch(width / 2 + (x - width / 2) * 0.45, height + 40, x, y, 0.42, 34, 9);
  }

  function throwBack(man: Snowman, x: number, y: number) {
    man.side = x < man.x ? -1 : 1;
    man.throwing = 0.45;
    const fromX = man.x + man.side * man.s * 0.36;
    const fromY = man.y - man.s * 0.78;
    const time = 0.45 + Math.hypot(x - fromX, y - fromY) / 1700;
    launch(fromX, fromY, x, y, time, man.s * 0.055, 14, man);
  }

  function updateBalls(dt: number) {
    balls = balls.filter((ball) => {
      const step = Math.min(dt, ball.left);
      ball.x += ball.vx * step;
      ball.y += ball.vy * step + (BALL_GRAVITY * step * step) / 2;
      ball.vy += BALL_GRAVITY * step;
      ball.left -= dt;
      if (ball.left > 0) return true;

      const hit = snowmen.find(
        (m) =>
          m !== ball.from && m.s && m.pieces > 0 && m.state !== 'fallen' &&
          Math.abs(ball.x - m.x) < m.s * 0.26 && ball.y > m.y - m.s * 1.05 && ball.y < m.y + 10,
      );
      if (hit) {
        hit.owes = !ball.from;
        topple(hit, Math.abs(ball.vx) > 60 ? Math.sign(ball.vx) : Math.random() < 0.5 ? -1 : 1);
      } else {
        splats.push({
          life: 1,
          blobs: Array.from({ length: 11 }, (_, i) => {
            const angle = Math.random() * Math.PI * 2;
            const away = i === 0 ? 0 : between(5, 21);
            return {
              x: ball.x + Math.cos(angle) * away,
              y: ball.y + Math.sin(angle) * away,
              r: i === 0 ? 10 : between(1.5, 7.5) * (1.25 - away / 28),
            };
          }),
        });
      }
      puff(ball.x, ball.y, 26, 170);
      clear(ball.x, ball.y, 48, 1.7, ball.vx * 0.3);
      return false;
    });
    for (const splat of splats) {
      splat.life -= dt / 2.6;
      // Heavier blobs slide further as they melt.
      for (const blob of splat.blobs) blob.y += blob.r * dt * 1.1;
    }
    splats = splats.filter((splat) => splat.life > 0);
  }

  function updatePowder(dt: number) {
    for (const p of powder) {
      p.vy += 420 * dt;
      p.vx *= Math.exp(-dt * 1.6);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    }
    powder = powder.filter((p) => p.life > 0 && p.y < height);
  }

  /* ------------------------------------------------------------- settling -- */

  function settle(dt: number) {
    for (const s of surfaces) {
      const { depth, cap } = s;
      for (let i = 0; i < depth.length; i++) {
        // Fine snow too small to see, so a small screen still fills in.
        depth[i] += Math.max(0, cap[i] - depth[i]) * 0.014 * dt;
      }
      // Steep little peaks slump into their neighbours.
      for (let i = 1; i < depth.length; i++) {
        const slip = (depth[i] - depth[i - 1]) * Math.min(0.2, dt * 2);
        if (Math.abs(depth[i] - depth[i - 1]) > 0.35) {
          depth[i] -= slip;
          depth[i - 1] = Math.min(cap[i - 1], depth[i - 1] + slip);
          depth[i] = Math.min(cap[i], depth[i]);
        }
      }
    }
  }

  let top = 0;
  let left = 0;

  function land(vx: number, vy: number, size: number): boolean {
    const x = vx - left;
    const y = vy - top;
    if (y < 0 || y > height + 12) return false;
    for (const s of surfaces) {
      const i = Math.round((x - s.x) / s.step);
      if (i < 0 || i >= s.depth.length || s.cap[i] < 1) continue;
      if (y < s.base[i] - s.depth[i] || y > s.base[i] + 8) continue;
      const reach = Math.ceil(9 / s.step);
      for (let j = -reach; j <= reach; j++) {
        const k = i + j;
        if (k < 0 || k >= s.depth.length) continue;
        const bump = size * 0.22 * Math.exp(-((j / reach) ** 2) * 2.5);
        s.depth[k] = Math.min(s.cap[k], s.depth[k] + bump);
      }
      return true;
    }
    return false;
  }

  /* -------------------------------------------------------------- drawing -- */

  const palette = () =>
    isDark()
      ? { snow: '#f3f7fb', shade: '#b3c2d3', edge: '#f3f7fb', ink: '#14181d', wood: '#8b7a69', trim: '#5b6673' }
      : { snow: '#f7fafd', shade: '#c5d3e2', edge: '#8ea3ba', ink: '#14181d', wood: '#6b5a4a', trim: '#5b6673' };
  type Palette = ReturnType<typeof palette>;

  function drawSurface(s: Surface, p: Palette) {
    // Overlap a big letter slightly to hide the seam, but never small text.
    const tuck = s.kind === 'copy' ? 0 : 1;
    const last = s.depth.length - 1;
    const trace = (lift: number) => {
      ctx.beginPath();
      ctx.moveTo(s.x, s.base[0] + tuck);
      for (let i = 0; i <= last; i++) {
        ctx.lineTo(s.x + i * s.step, s.base[i] - s.depth[i] - Math.min(lift, s.depth[i] * 0.4));
      }
      for (let i = last; i >= 0; i--) ctx.lineTo(s.x + i * s.step, s.base[i] + Math.min(tuck, s.depth[i]));
      ctx.closePath();
    };
    // A hairline behind the snow gives it an edge on a white page.
    trace(s.kind === 'copy' ? 0.8 : 1.2);
    ctx.fillStyle = p.edge;
    ctx.fill();
    trace(0);
    if (s.kind === 'ground') {
      const fade = ctx.createLinearGradient(0, height - 44, 0, height);
      fade.addColorStop(0, p.snow);
      fade.addColorStop(1, p.shade);
      ctx.fillStyle = fade;
    } else {
      ctx.fillStyle = p.snow;
    }
    ctx.fill();
  }

  function disc(x: number, y: number, r: number) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function snowball(r: number, p: Palette) {
    const light = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.15, 0, 0, r);
    light.addColorStop(0, '#ffffff');
    light.addColorStop(0.55, p.snow);
    light.addColorStop(1, p.shade);
    ctx.fillStyle = light;
    disc(0, 0, r);
    ctx.strokeStyle = p.edge;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function stick(points: number[][], thick: number, p: Palette) {
    ctx.strokeStyle = p.wood;
    ctx.lineWidth = thick;
    ctx.lineCap = 'round';
    ctx.beginPath();
    points.forEach(([x, y], i) => (i % 2 ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  }

  function drawArm(man: Snowman, side: number, now: number, p: Palette) {
    const s = man.s;
    let lift = -0.45;
    if (man.state === 'standing') {
      if (man.throwing > 0 && side === man.side) {
        lift = -1.5 + (1 - man.throwing / 0.45) * 1.9;
      } else if (man.hover && side === -man.side) {
        lift = -0.95 + Math.sin(now / 90) * 0.35;
      }
    }
    ctx.save();
    ctx.translate(side * s * 0.15, -s * 0.03);
    ctx.scale(side, 1);
    ctx.rotate(lift);
    const l = s * 0.24;
    stick([[0, 0], [l, 0], [l * 0.7, 0], [l * 0.95, -l * 0.26], [l * 0.7, 0], [l * 0.98, l * 0.22]], Math.max(1.5, s * 0.018), p);
    ctx.restore();
  }

  function drawFace(man: Snowman, r: number, p: Palette) {
    const lx = clamp(man.lookX, -1, 1) * r * 0.24;
    const ly = clamp(man.lookY, -1, 1) * r * 0.16;
    ctx.fillStyle = p.ink;
    ctx.strokeStyle = p.ink;
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      const x = side * r * 0.33 + lx;
      const y = -r * 0.2 + ly;
      const e = r * 0.115;
      if (man.state === 'fallen') {
        ctx.lineWidth = r * 0.09;
        ctx.beginPath();
        ctx.moveTo(x - e, y - e);
        ctx.lineTo(x + e, y + e);
        ctx.moveTo(x + e, y - e);
        ctx.lineTo(x - e, y + e);
        ctx.stroke();
      } else if (man.blink < 0) {
        ctx.fillRect(x - e, y - r * 0.02, e * 2, r * 0.05);
      } else {
        disc(x, y, e);
      }
    }
    for (let i = -2; i <= 2; i++) {
      const a = i * 0.36;
      disc(lx * 0.8 + Math.sin(a) * r * 0.52, ly * 0.8 + r * 0.02 + Math.cos(a) * r * 0.5, r * 0.052);
    }
    // The carrot swings round to point at whatever has its attention.
    ctx.fillStyle = '#e8792b';
    const tipX = lx * 1.2 + (man.lookX < 0 ? -1 : 1) * r * (0.2 + Math.abs(man.lookX) * 0.55);
    const tipY = r * 0.12 + ly * 1.7;
    ctx.beginPath();
    ctx.moveTo(lx, -r * 0.03 + ly);
    ctx.lineTo(tipX, tipY);
    ctx.lineTo(lx, r * 0.19 + ly);
    ctx.closePath();
    ctx.fill();
  }

  function drawHat(hat: Hat, s: number, p: Palette) {
    const r = s * 0.13;
    ctx.lineWidth = 1;
    ctx.strokeStyle = isDark() ? '#6d7885' : p.ink;
    ctx.fillStyle = p.ink;
    if (hat === 'top') {
      ctx.beginPath();
      ctx.roundRect(-r * 1.15, 0, r * 2.3, r * 0.2, r * 0.1);
      ctx.roundRect(-r * 0.72, -r * 1.15, r * 1.44, r * 1.2, r * 0.08);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = p.trim;
      ctx.fillRect(-r * 0.72, -r * 0.3, r * 1.44, r * 0.26);
    } else if (hat === 'toque') {
      ctx.fillStyle = p.trim;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.1, r * 0.92, r * 0.95, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = p.ink;
      ctx.beginPath();
      ctx.roundRect(-r * 1.02, -r * 0.12, r * 2.04, r * 0.38, r * 0.16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = p.snow;
      disc(0, -r * 0.95, r * 0.26);
      ctx.strokeStyle = p.edge;
      ctx.stroke();
    } else {
      // Hard hat, for the site visit.
      ctx.fillStyle = '#dfe5ec';
      ctx.strokeStyle = p.trim;
      ctx.beginPath();
      ctx.ellipse(0, r * 0.12, r * 0.98, r * 0.92, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-r * 1.2, r * 0.02, r * 2.4, r * 0.2, r * 0.1);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-r * 0.15, -r * 0.92, r * 0.3, r * 0.94, r * 0.1);
      ctx.fill();
      ctx.stroke();
    }
  }

  function drawSnowman(man: Snowman, now: number, p: Palette) {
    if (!man.s) return;
    const s = man.s;
    const sway = man.state === 'standing' && !reduced.matches ? Math.sin(now / 1100 + man.x) * 0.012 : 0;
    const whole = man.pieces === 3;
    const at = (index: number, paint: (part: Part) => void) => {
      if (index >= man.pieces && !whole) return;
      const part = man.parts[index];
      ctx.save();
      ctx.translate(man.x + part.dx - part.homeY * sway, man.y + part.homeY + part.dy);
      ctx.rotate(part.rot + sway);
      ctx.scale(part.scale, part.scale);
      paint(part);
      ctx.restore();
    };
    at(0, (part) => snowball(part.radius, p));
    at(1, (part) => {
      if (whole) {
        drawArm(man, -1, now, p);
        drawArm(man, 1, now, p);
      }
      snowball(part.radius, p);
      if (!whole) return;
      ctx.fillStyle = p.ink;
      for (const y of [-0.12, 0.28, 0.66]) disc(man.lookX * part.radius * 0.12, y * part.radius, s * 0.013);
    });
    at(2, (part) => {
      snowball(part.radius, p);
      drawFace(man, part.radius, p);
    });
    if (!whole) return;
    // Scarf goes over the join, and travels with the torso.
    at(1, (part) => {
      const r = part.radius;
      ctx.fillStyle = p.trim;
      ctx.beginPath();
      ctx.roundRect(-r * 0.68, -r * 0.93, r * 1.36, r * 0.3, r * 0.15);
      ctx.roundRect(-man.side * r * 0.42 - r * 0.14, -r * 0.8, r * 0.28, r * 0.85, r * 0.08);
      ctx.fill();
    });
    at(3, () => drawHat(man.hat, s, p));
  }

  function draw(now: number) {
    const p = palette();
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    for (const s of surfaces) if (s.kind !== 'ground') drawSurface(s, p);
    for (const man of snowmen) drawSnowman(man, now, p);
    if (roll) {
      ctx.save();
      ctx.translate(roll.x, floor() - roll.r);
      ctx.rotate(roll.rot);
      snowball(roll.r, p);
      ctx.restore();
    }
    for (const s of surfaces) if (s.kind === 'ground') drawSurface(s, p);

    for (const splat of splats) {
      ctx.globalAlpha = Math.min(1, splat.life * 1.6);
      ctx.fillStyle = p.edge;
      for (const b of splat.blobs) disc(b.x, b.y, b.r + 1);
      ctx.fillStyle = p.snow;
      for (const b of splat.blobs) disc(b.x, b.y, b.r);
    }
    ctx.fillStyle = isDark() ? '#ffffff' : '#8ea3ba';
    for (const grain of powder) {
      ctx.globalAlpha = Math.min(1, grain.life * 2);
      disc(grain.x, grain.y, grain.size);
    }
    ctx.globalAlpha = 1;
    for (const ball of balls) {
      ctx.save();
      ctx.translate(ball.x, ball.y);
      snowball(ball.far + (ball.near - ball.far) * (Math.max(0, ball.left) / ball.total), p);
      ctx.restore();
    }
  }

  /* ----------------------------------------------------------------- loop -- */

  let frame = 0;
  let previous = 0;
  let visible = true;

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const dt = Math.min((now - previous) / 1000, 0.05);
    previous = now;
    const rect = canvas.getBoundingClientRect();
    top = rect.top;
    left = rect.left;
    settle(dt);
    for (const man of snowmen) updateSnowman(man, dt);
    updateBalls(dt);
    updatePowder(dt);
    draw(now);
  };

  /** Runs only while the hero is on screen and motion is welcome. */
  function sync() {
    cancelAnimationFrame(frame);
    const moving = visible && !reduced.matches;
    setLander(moving ? land : undefined);
    if (!moving) return;
    previous = performance.now();
    frame = requestAnimationFrame(tick);
  }

  hero.addEventListener(
    'pointermove',
    (event) => {
      if (reduced.matches) return;
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (event.pointerType === 'mouse' && pointer.active) {
        const moved = Math.hypot(x - pointer.x, y - pointer.y);
        // Sampled along the path, so a fast swipe leaves no gaps.
        const steps = Math.min(24, Math.ceil(moved / 8));
        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          clear(
            pointer.x + (x - pointer.x) * t,
            pointer.y + (y - pointer.y) * t,
            BRUSH_RADIUS,
            0.9,
            clamp((x - pointer.x) * 9, -260, 260),
          );
        }
      }
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
    },
    { passive: true },
  );
  hero.addEventListener('pointerleave', () => (pointer.active = false));

  hero.addEventListener('click', (event) => {
    if (reduced.matches) return;
    if ((event.target as Element).closest('a, button')) return;
    // Selecting the tagline is not a request for a snowball.
    if (!(window.getSelection()?.isCollapsed ?? true)) return;
    const rect = canvas.getBoundingClientRect();
    // A tap has no hover, so it is also where a snowman should aim back.
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.active = true;
    throwFromHere(pointer.x, pointer.y);
  });

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(hero);

  // The name is refitted on resize and once fonts load, and the copy slides in
  // on load, so the ledges are measured again whenever any of that settles.
  let pending = 0;
  const remeasure = () => {
    window.clearTimeout(pending);
    pending = window.setTimeout(measure, 160);
  };
  const sizes = new ResizeObserver(remeasure);
  sizes.observe(hero);
  sizes.observe(nameEl);
  hero.addEventListener('animationend', (event) => {
    if ((event.target as Element).matches('.reveal')) remeasure();
  });
  void document.fonts?.ready.then(remeasure);

  reduced.addEventListener('change', () => {
    measure();
    sync();
  });
  const repaint = () => {
    if (reduced.matches) draw(performance.now());
  };
  new MutationObserver(repaint).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', repaint);

  measure();
  restore();
  guide();
  draw(performance.now());
  sync();
}
