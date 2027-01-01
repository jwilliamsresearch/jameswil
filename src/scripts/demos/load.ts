/** The demonstrations' data is kept compressed in public/demos. Some servers unpack it on the way, so look before unpacking. */
export async function load(name: string) {
  const r = await fetch(`${import.meta.env.BASE_URL.replace(/\/$/, '')}/demos/${name}`); if (!r.ok) throw new Error(`${name}: ${r.status}`);
  const b = await r.arrayBuffer(), h = new Uint8Array(b, 0, 2);
  return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b;
}
export const loadJson = async (name: string) => JSON.parse(new TextDecoder().decode(await load(name)));
/** Runs once, when the element is nearly in view. */
export function near(el: Element, go: () => Promise<void>) {
  new IntersectionObserver((e, o) => { if (!e.some((x) => x.isIntersecting)) return; o.disconnect(); go().catch((err) => { console.error(err); const s = el.querySelector('[data-status]'); if (s) s.textContent = 'This demonstration couldn’t load. Try reloading the page.'; }); }, { rootMargin: '400px 0px' }).observe(el);
}
/** A canvas that keeps its size right. Calls draw in CSS pixels whenever that changes. */
export function sharp(cv: HTMLCanvasElement, draw: () => void) {
  const g = cv.getContext('2d')!;
  const fit = () => { const d = Math.min(2, devicePixelRatio), w = cv.clientWidth, h = cv.clientHeight; if (!w || (cv.width === Math.round(w * d) && cv.height === Math.round(h * d))) return; cv.width = Math.round(w * d); cv.height = Math.round(h * d); g.setTransform(d, 0, 0, d, 0, 0); draw(); };
  new ResizeObserver(fit).observe(cv); return { g, fit };
}
export const num = (n: number) => Math.round(n).toLocaleString('en-CA');
export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
