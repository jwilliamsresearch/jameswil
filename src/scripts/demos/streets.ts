/** Central Toronto's streets, as corners and the stretches between them. Used by the walking demonstration and by the lesson. */
import { loadJson } from './load';
interface Data { w: number; h: number; names: string[]; edges: number[]; geom: number[]; parks: number[][] }
export async function streets() {
  const D: Data = await loadJson('walk.json.gz'), C = 9, S = 4, n = D.edges.length / C, from = new Int32Array(n), to = new Int32Array(n), len = new Float32Array(n), name = new Int32Array(n), at = new Int32Array(n + 1), raw = Array.from({ length: S }, () => new Float32Array(n)); let nodes = 0;
  for (let i = 0, g = 0; i < n; i++) { const o = i * C; from[i] = D.edges[o]; to[i] = D.edges[o + 1]; len[i] = Math.max(1, D.edges[o + 2]); name[i] = D.edges[o + 3]; for (let k = 0; k < S; k++) raw[k][i] = D.edges[o + 4 + k]; at[i] = g; g += D.edges[o + 8] * 2; at[i + 1] = g; nodes = Math.max(nodes, from[i] + 1, to[i] + 1); }
  const nx = new Float32Array(nodes), ny = new Float32Array(nodes), head = new Int32Array(nodes + 1), link = new Int32Array(n * 2);
  for (let i = 0; i < n; i++) { nx[from[i]] = D.geom[at[i]]; ny[from[i]] = D.geom[at[i] + 1]; nx[to[i]] = D.geom[at[i + 1] - 2]; ny[to[i]] = D.geom[at[i + 1] - 1]; head[from[i] + 1]++; head[to[i] + 1]++; }
  for (let i = 0; i < nodes; i++) head[i + 1] += head[i]; const fill = head.slice(); for (let i = 0; i < n; i++) { link[fill[from[i]]++] = i; link[fill[to[i]]++] = i; }
  const nearest = (x: number, y: number) => { let b = 0, m = Infinity; for (let i = 0; i < nodes; i++) { const q = (nx[i] - x) ** 2 + (ny[i] - y) ** 2; if (q < m) { m = q; b = i; } } return b; };
  return { D, n, S, from, to, len, name, at, raw, nodes, nx, ny, head, link, nearest };
}
