/** Snowfall over the whole page. Runs on every page.
    One fixed canvas under the sticky header, never in the way of a click.
    Skipped entirely for visitors who ask for reduced motion. */

interface Flake {
  x: number;
  y: number;
  /** 0 is far away, 1 is right against the glass. Drives size, speed, alpha. */
  depth: number;
  size: number;
  fall: number;
  sway: number;
  swayRate: number;
  phase: number;
  spin: number;
  angle: number;
  alpha: number;
  crystal: boolean;
  /** Some flakes can settle on a surface, the rest drift past in front. */
  lands: boolean;
  /** Sideways and vertical push from the pointer, decays on its own. */
  px: number;
  py: number;
}

const AREA_PER_FLAKE = 3000;
const MIN_FLAKES = 110;
const MAX_FLAKES = 700;
const SPRITE = 64;
const POINTER_RADIUS = 130;

const root = document.documentElement;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const darkScheme = window.matchMedia('(prefers-color-scheme: dark)');

const between = (min: number, max: number) => min + Math.random() * (max - min);

/** Takes a flake's viewport position and size. True means it has settled. */
export type Lander = (x: number, y: number, size: number) => boolean;
let lander: Lander | undefined;

/** Lets a page offer somewhere for the snow to gather. See hero-snow.ts. */
export function setLander(next: Lander | undefined) {
  lander = next;
}

export function isDark(): boolean {
  const theme = root.dataset.theme;
  return theme === 'dark' || (theme !== 'light' && darkScheme.matches);
}

/** White snow vanishes on the white theme, so light mode gets a cold slate. */
function flakeColour(): string {
  return isDark() ? '255, 255, 255' : '112, 137, 166';
}

/** Flakes are stamped from two pre-drawn sprites, which keeps a frame cheap. */
function sprite(draw: (ctx: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SPRITE;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.translate(SPRITE / 2, SPRITE / 2);
    draw(ctx);
  }
  return canvas;
}

function dotSprite(rgb: string) {
  return sprite((ctx) => {
    const r = SPRITE / 2;
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    glow.addColorStop(0, `rgba(${rgb}, 1)`);
    glow.addColorStop(0.45, `rgba(${rgb}, 0.9)`);
    glow.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(-r, -r, SPRITE, SPRITE);
  });
}

function crystalSprite(rgb: string) {
  return sprite((ctx) => {
    ctx.strokeStyle = `rgb(${rgb})`;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let arm = 0; arm < 6; arm++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -28);
      ctx.moveTo(-8, -25);
      ctx.lineTo(0, -17);
      ctx.lineTo(8, -25);
      ctx.stroke();
      ctx.rotate(Math.PI / 3);
    }
  });
}

function makeFlake(width: number, height: number): Flake {
  // Squared, so most flakes sit in the distance and only a few come close.
  const depth = Math.random() ** 2;
  const crystal = depth > 0.45 && Math.random() < 0.6;
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    depth,
    size: crystal ? 9 + depth * 9 : 2.5 + depth * 7,
    fall: 26 + depth * 80 + between(0, 14),
    sway: between(6, 16) + depth * 16,
    swayRate: between(0.4, 1.2),
    phase: between(0, Math.PI * 2),
    spin: between(-0.7, 0.7),
    angle: between(0, Math.PI * 2),
    alpha: 0.45 + depth * 0.4,
    crystal,
    lands: Math.random() < 0.65,
    px: 0,
    py: 0,
  };
}

function start(): () => void {
  const canvas = document.createElement('canvas');
  canvas.className = 'snow';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  document.body.append(canvas);

  const cleanup = new AbortController();
  const { signal } = cleanup;

  let width = 0;
  let height = 0;
  let ratio = 1;
  let flakes: Flake[] = [];
  let dot = dotSprite(flakeColour());
  let crystal = crystalSprite(flakeColour());

  const resize = () => {
    const oldWidth = width;
    const oldHeight = height;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);

    // Stretch the existing fall to the new size rather than restarting it.
    if (oldWidth && oldHeight) {
      for (const f of flakes) {
        f.x *= width / oldWidth;
        f.y *= height / oldHeight;
      }
    }
    const wanted = Math.round((width * height) / AREA_PER_FLAKE);
    const count = Math.min(MAX_FLAKES, Math.max(MIN_FLAKES, wanted));
    flakes.length = Math.min(flakes.length, count);
    while (flakes.length < count) flakes.push(makeFlake(width, height));
  };

  const recolour = () => {
    const rgb = flakeColour();
    dot = dotSprite(rgb);
    crystal = crystalSprite(rgb);
  };

  resize();
  window.addEventListener('resize', resize, { signal });
  darkScheme.addEventListener('change', recolour, { signal });
  const themeWatch = new MutationObserver(recolour);
  themeWatch.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  // A mouse stirs the flakes around it. Touch is left alone, it is scrolling.
  const pointer = { x: -9999, y: -9999, vx: 0, vy: 0 };
  window.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse') return;
      if (pointer.x > -9999) {
        pointer.vx += event.clientX - pointer.x;
        pointer.vy += event.clientY - pointer.y;
      }
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    },
    { signal, passive: true },
  );
  root.addEventListener(
    'pointerleave',
    () => {
      pointer.x = pointer.y = -9999;
    },
    { signal },
  );

  let scrollY = window.scrollY;
  let previous = performance.now();
  let frame = 0;

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    // Clamped, so coming back to a background tab does not jump the scene.
    const dt = Math.min((now - previous) / 1000, 0.05);
    previous = now;
    const t = now / 1000;

    // Two slow waves out of step read as gusts rather than a metronome.
    const wind = Math.sin(t * 0.13) * 22 + Math.sin(t * 0.37 + 1.3) * 12;

    // Near flakes shift further on scroll, which gives the layers parallax.
    const scrolled = window.scrollY - scrollY;
    scrollY = window.scrollY;

    const settle = Math.exp(-dt * 2.4);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);

    for (const f of flakes) {
      const dx = f.x - pointer.x;
      const dy = f.y - pointer.y;
      const distance = Math.hypot(dx, dy);
      if (distance < POINTER_RADIUS) {
        const pull = (1 - distance / POINTER_RADIUS) * (0.4 + f.depth);
        f.px += pointer.vx * pull * 1.6;
        f.py += pointer.vy * pull * 1.6;
      }
      f.px = Math.max(-420, Math.min(420, f.px * settle));
      f.py = Math.max(-420, Math.min(420, f.py * settle));

      const sway = Math.cos(t * f.swayRate + f.phase) * f.sway;
      f.x += (sway + wind * (0.4 + f.depth) + f.px) * dt;
      f.y += (f.fall + f.py) * dt - scrolled * (0.08 + f.depth * 0.3);
      f.angle += f.spin * dt;

      if (f.lands && lander?.(f.x, f.y, f.size)) {
        f.x = Math.random() * width;
        f.y = -f.size;
      }

      // Wrap on every edge, with a margin so nothing pops in or out of view.
      const spanX = width + f.size * 2;
      const spanY = height + f.size * 2;
      f.x = ((((f.x + f.size) % spanX) + spanX) % spanX) - f.size;
      f.y = ((((f.y + f.size) % spanY) + spanY) % spanY) - f.size;

      ctx.globalAlpha = f.alpha;
      if (f.crystal) {
        const cos = Math.cos(f.angle) * ratio;
        const sin = Math.sin(f.angle) * ratio;
        ctx.setTransform(cos, sin, -sin, cos, f.x * ratio, f.y * ratio);
        ctx.drawImage(crystal, -f.size / 2, -f.size / 2, f.size, f.size);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      } else {
        ctx.drawImage(dot, f.x - f.size / 2, f.y - f.size / 2, f.size, f.size);
      }
    }
    ctx.globalAlpha = 1;
    pointer.vx = pointer.vy = 0;
  };
  frame = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(frame);
    cleanup.abort();
    themeWatch.disconnect();
    canvas.remove();
  };
}

let stop = reduced.matches ? undefined : start();
reduced.addEventListener('change', () => {
  stop?.();
  stop = reduced.matches ? undefined : start();
});
