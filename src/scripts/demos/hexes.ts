/** Toronto counted in hexagons of four sizes. Each cell: its place in the grid, street trees, big ones, shops and services, places to eat. */
import { loadJson } from './load';
export interface Cell { x: number; y: number; v: [number, number, number, number] }
export interface Grid { across: number; r: number; cells: Cell[] }
let got: Promise<{ w: number; h: number; grids: Grid[] }> | undefined;
export const hexes = () => (got ??= loadJson('toronto-hexes.json.gz').then((D: { w: number; h: number; grids: { across: number; cells: number[] }[] }) => ({ w: D.w, h: D.h, grids: D.grids.map(({ across, cells: c }) => { const r = across / Math.sqrt(3), cells: Cell[] = []; for (let i = 0; i < c.length; i += 6) cells.push({ x: across * (c[i] + c[i + 1] / 2), y: 1.5 * r * c[i + 1], v: [c[i + 2], c[i + 3], c[i + 4], c[i + 5]] }); return { across, r, cells }; }) })));
/** A pointy-topped hexagon's corners, for a radius of one. */
export const CORNERS = Array.from({ length: 6 }, (_, i) => [Math.sin((i * Math.PI) / 3), -Math.cos((i * Math.PI) / 3)] as const);
