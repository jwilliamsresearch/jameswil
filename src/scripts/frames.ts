/** What the connection has carried so far, over every set on the page, to tell a slow one from a fast one. */
let bytes = 0, slow = false;
const net = (navigator as { connection?: { saveData?: boolean; effectiveType?: string; downlink?: number } }).connection, frugal = !!net?.saveData;
if (net && (frugal || /2g|3g/.test(net.effectiveType ?? '') || (net.downlink ?? 10) < 3)) slow = true;
/** Whether this browser can read AVIF. Nearly all have since 2023. The rest get the small set, which is also kept as WebP. */
const TINY = 'AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADrbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAAAAAAAOcGl0bQAAAAAAAQAAAB5pbG9jAAAAAEQAAAEAAQAAAAEAAAETAAAAIAAAAChpaW5mAAAAAAABAAAAGmluZmUCAAAAAAEAAGF2MDFDb2xvcgAAAABqaXBycAAAAEtpcGNvAAAAFGlzcGUAAAAAAAAAAQAAAAEAAAAQcGl4aQAAAAADCAgIAAAADGF2MUOBAAwAAAAAE2NvbHJuY2x4AAEADQAGgAAAABdpcG1hAAAAAAAAAAEAAQQBAoMEAAAAKG1kYXQSAAoIGAAGiAhoNCAyEh7Hh4VZ3///4sAAAJA1jjx+rQ==';
export const avif = new Promise<boolean>((done) => { const i = new Image(); i.onload = () => done(i.width > 0); i.onerror = () => done(false); i.src = `data:image/avif;base64,${TINY}`; });
/** Where picture number k is. */
export async function fileOf(folder: string, k: number) { return `${folder}/${String(k).padStart(3, '0')}.${(await avif) ? 'avif' : 'webp'}`; }
/** A small picture is filed just after its number, so the full one is preferred wherever both have arrived. */
const SMALL = .25;
/**
 * Plays a folder of numbered pictures on a canvas, at whatever point it is told to (0 to 1).
 * With `small`, the folder has a set at half the size in /s. Phones use only that. Elsewhere it gives the first rough movement;
 * a fast connection then gets every picture in full, a fair one gets every other, and a slow one keeps the small set and gets the full picture wherever the movement stops. A phone on a slow connection gets half the small set.
 * With `fit`, the small set has every picture, and is all that is fetched where the screen could show no more than that. A sharper screen gets the full pictures only once the reader has stopped to look.
 */
export class Frames {
  private files = new Map<number, Blob>(); private got = new Map<number, ImageBitmap>(); private busy = new Set<number>();
  private g: CanvasRenderingContext2D; private shown = -1; private now = 0; private goal = 0; private live = false; private rate = .16; private begun = false; private seen = true;
  private phone = false; private lean = false; private every = false; private crisp = -1; private rest = 0;
  still = matchMedia('(prefers-reduced-motion: reduce)');
  constructor(private cv: HTMLCanvasElement, private folder: string, private list: number[], private last: number, private onmove?: (t: number) => void, private speed = .16, private small = false, private fit = false) {
    this.g = cv.getContext('2d')!;
    if (small && matchMedia('(max-width: 760px)').matches) { this.phone = this.lean = true; cv.width /= 2; cv.height /= 2; }
    else if (small && fit && cv.clientWidth * devicePixelRatio <= cv.width * .56) { this.phone = this.lean = this.every = true; cv.width /= 2; cv.height /= 2; }
    // out of sight, the unpacked pictures are let go
    new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; if (this.seen) this.wake(); else { for (const b of this.got.values()) b.close(); this.got.clear(); this.shown = this.crisp = -1; } }, { rootMargin: '60% 0px' }).observe(cv);
    new IntersectionObserver((e, o) => { if (e.some((x) => x.isIntersecting)) { o.disconnect(); this.fetch(); } }, { rootMargin: '120% 0px' }).observe(cv);
  }
  /** rate slows the movement for this one journey. */
  to(t: number, rate = this.speed) { this.goal = Math.min(1, Math.max(0, t)); this.rate = rate; this.wake(); }
  /** Where it has got to, 0 to 1. */
  get at() { return this.now; }
  /** Where the picture on show belongs, 0 to 1, or -1 before there is one. */
  get showing() { return this.shown < 0 ? -1 : Math.floor(this.shown) / this.last; }
  /** Stop here for now. */
  hold() { this.goal = this.now; }
  /** Go straight there, for when nobody can see it. */
  jump(t: number) { this.now = this.goal = Math.min(1, Math.max(0, t)); this.wake(); }
  /** Called each time the movement comes to rest. */
  onrest?: () => void;
  private wake() { if (!this.live) { this.live = true; requestAnimationFrame(() => this.tick()); } }
  private tick() {
    const d = this.goal - this.now; this.now = this.still.matches || Math.abs(d) < .0008 ? this.goal : this.now + d * this.rate; this.draw();
    if (this.now !== this.goal) requestAnimationFrame(() => this.tick()); else { this.live = false; this.sharpen(); this.onrest?.(); }
  }
  private paint(b: ImageBitmap) { this.g.clearRect(0, 0, this.cv.width, this.cv.height); this.g.drawImage(b, 0, 0, this.cv.width, this.cv.height); }
  private draw() {
    const f = this.now * this.last, by = (m: Map<number, unknown>) => [...m.keys()].sort((a, b) => Math.abs(a - f) - Math.abs(b - f));
    // only the pictures near this point are kept unpacked, or memory would run to a gigabyte
    if (this.seen) for (const k of by(this.files).slice(0, 10)) if (!this.got.has(k) && !this.busy.has(k)) { this.busy.add(k); createImageBitmap(this.files.get(k)!).then((b) => { this.busy.delete(k); if (!this.seen || !this.files.has(k)) return b.close(); this.got.set(k, b); this.wake(); }, () => this.busy.delete(k)); }
    const near = by(this.got); for (const k of near.slice(18)) { this.got.get(k)!.close(); this.got.delete(k); }
    if (near.length && near[0] !== this.shown) { this.paint(this.got.get(this.shown = near[0])!); this.crisp = -1; }
    this.onmove?.(this.now);
  }
  /** On a slow connection, once the movement has stopped, the picture it stopped on is fetched in full. */
  private sharpen() {
    clearTimeout(this.rest); if (!this.lean || this.phone || frugal || this.shown < 0) return;
    const at = this.shown, k = Math.floor(at); if (this.crisp === k) return;
    this.rest = window.setTimeout(async () => { const r = await this.one(k, this.folder); if (!r) return; const b = await createImageBitmap(r); if (!this.live && this.seen && this.shown === at) { this.paint(b); this.crisp = k; } b.close(); }, 350);
  }
  private async one(k: number, folder: string) { try { const r = await fetch(await fileOf(folder, k)); if (!r.ok) return; const b = await r.blob(); bytes += b.size; return b; } catch {} }
  private async load(list: number[], small: boolean) {
    let at = 0; const add = small ? SMALL : 0, want = list.filter((k) => !this.files.has(k + add));
    const pull = async () => { while (at < want.length) { const k = want[at++], b = await this.one(k, this.folder + (small ? '/s' : '')); if (b) { this.files.set(k + add, b); this.wake(); } } };
    await Promise.all(Array.from({ length: 6 }, pull));
  }
  /** Forget the pictures of one size. */
  private drop(small: boolean) { for (const k of [...this.files.keys()]) if ((k % 1 > 0) === small) { this.files.delete(k); this.got.get(k)?.close(); this.got.delete(k); if (this.shown === k) this.shown = -1; } this.wake(); }
  /** Waits until someone has had it in view for half a second, so that scrolling straight past costs little. */
  private lingers() {
    return new Promise<void>((done) => { let t = 0; const o = new IntersectionObserver((e) => { clearTimeout(t); if (e[e.length - 1].isIntersecting) t = window.setTimeout(() => { o.disconnect(); done(); }, 500); }, { threshold: .25 }); o.observe(this.cv); });
  }
  private async fetch() {
    if (this.begun || !this.list.length) return; this.begun = true;
    if (this.small && !(await avif)) { this.phone = this.lean = true; this.every = false; }
    // a rough pass first, then the pictures in between, so it moves before everything has arrived
    const pass = (s: number) => this.list.filter((_, i) => i % s === 0 || i === this.list.length - 1), half = (l: number[]) => this.every ? l : l.filter((n) => n % 2 === 0 || n === this.last);
    if (this.small) await this.load(half(pass(this.fit && !this.lean ? 4 : 8)), true);
    if (this.fit) await this.lingers();
    if (slow && this.small) this.lean = true;
    if (!this.lean) for (const s of [8, 4, 2, 1]) {
      const t = performance.now(), b = bytes; await this.load(pass(s), false); if (s === 8) this.drop(true);
      const mbps = ((bytes - b) * 8) / 1000 / (performance.now() - t); if (bytes - b < 3e5) continue;     // too little to judge by
      if (this.small && mbps < 6) { slow = this.lean = true; break; }
      if (mbps < 20 && s === 2) break;
    }
    if (!this.lean) return;
    for (const s of [8, 4, 2, 1]) {
      const t = performance.now(), b = bytes; await this.load(half(pass(s)), true); if (s === 8) this.drop(false);
      // a phone on a slow connection stops at half the pictures, to spare its data
      if (s === (this.every ? 2 : 4) && this.phone && (slow || (bytes - b > 1e5 && ((bytes - b) * 8) / 1000 / (performance.now() - t) < 6))) { slow = true; break; }
    }
    this.wake();
  }
}
/** How far an element has travelled through the window: 0 when its middle is at `from` of the height, 1 at `to`. */
export function travel(el: Element, from = .72, to = .34) { const b = el.getBoundingClientRect(), y = (b.top + b.height / 2) / innerHeight; return (from - y) / (from - to); }
