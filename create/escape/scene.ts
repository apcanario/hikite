// The scenes behind the handpan: which colours, which part is seen, and the edge of a new scene that goes up over the old one. The drawings: kit/scenes/. The canvas, the frames and the clock are those of esc.
import { NAMES, SCENES, STILL } from '../../kit/scenes/index.js';

type RGB = number[];
export type Look = { id: string; big: string; T: string[]; sun: string };
export type Palette = { name: string; c: string[]; b: string[] };
type Frame = { name: string; w: number; h: number; t: number; size: number; notes: { n: number; t: number }[]; drift: boolean };

/** A new scene slides over the old one so long, in ms. */
const WIPE = 900;
/** The ground and the strong colour of each palette of esc; Night has lines of its own, for those of esc are too dark on it. */
const GROUND: Record<string, [string, string, string[]?]> = {
  lagoon: ['#0b3558', '#6df0b8'], sunset: ['#34124a', '#ffb04a'], reef: ['#12305f', '#ff9e80'], aurora: ['#0c3b40', '#b796ff'], dusk: ['#2a2552', '#f29a7e'], deep: ['#0a2247', '#3fc4d4'],
  forest: ['#12382a', '#b5dc72'], sand: ['#4a3524', '#a9cfa4'], night: ['#131a2b', '#8fa3cf', ['#3a4664', '#2f5260', '#39504a']],
};
/** Panic has its own, whatever is chosen: aqua and blue, with no black, yellow or red. */
const AQUA: [string, string, string[]] = ['#083a52', '#8ff0ee', ['#1b6fa8', '#19a3b8', '#4fcbea']];
const FIVE = ['wave', 'aurora', 'mountain', 'river', 'whirl'] as const;
/** The five scenes that hikite has beside the six of esc. */
export const MORE = Object.fromEntries(FIVE.map(id => [id, NAMES[id]]));

const hex = (h: string): RGB => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a: RGB, b: RGB, k: number): RGB => a.map((x, i) => x + (b[i]! - x) * k);
const css = (c: RGB) => `rgb(${c.map(Math.round).join(' ')})`;
/** A name of the look as numbers, in the light or the dark of now. */
function probe(name: string): RGB {
  const e = document.body.appendChild(document.createElement('i'));
  e.style.cssText = `position:absolute;forced-color-adjust:none;color:var(${name})`;
  const c = getComputedStyle(e).color;
  e.remove();
  return c.match(/[\d.]+/g)!.slice(0, 3).map(Number);
}
const parts = (id: string, palettes: Record<string, Palette>) => { const [ground, strong, own] = GROUND[id]!; return [ground, strong, own ?? palettes[id]!.c.slice(0, 3)] as const; };
/** The colours of the small picture of a palette in the settings. */
export const strip = (id: string, palettes: Record<string, Palette>) => { const [ground, strong, c] = parts(id, palettes); return [ground, ...c, strong]; };

/** The look of hikite itself, stone or graphite with yellow-orange: for the scene "hikite" and for the small pictures of the sounds. */
export function plain(): Look {
  const big = probe('--big'), ink = probe('--ink');
  return { id: 'hikite', big: css(big), T: (big[0]! > 128 ? [.07, .2, .42, .68] : [.1, .22, .42, .7]).map(k => css(mix(big, ink, k))), sun: css(probe('--sun')) };
}
export function lookOf(id: string, panic: boolean, palettes: Record<string, Palette>): Look {
  if (id === 'hikite' && !panic) return plain();
  const [ground, strong, list] = panic ? AQUA : parts(id, palettes), G = hex(ground), c = list.map(hex), white = [255, 255, 255];
  return { id: panic ? 'panic' : id, big: css(G), T: [css(mix(G, c[0]!, .3)), css(mix(G, mix(c[0]!, white, .12), .62)), css(mix(G, mix(c[1]!, white, .1), .8)), css(mix(c[1]!, white, .42))], sun: strong };
}

/** The drawings for the canvas of esc. `look`: the colours now. `seen`: the part of the canvas that is not covered. `again`: one more frame. */
export function drawings(look: () => Look, seen: (w: number) => { x: number; w: number }, again: () => void) {
  type One = { name: string; look: Look };
  let now: One | null = null, old: One | null = null, since = 0, last = -1e9;
  const key = (o: One) => o.name + JSON.stringify(o.look);
  const one = (g: CanvasRenderingContext2D, f: Frame, o: One, y: number, to: number) => {
    const { x, w } = seen(f.w);
    if (to - y <= 0) return;
    g.save(); g.beginPath(); g.rect(x, y, w, to - y); g.clip();
    // less motion: the picture stands still, and only the breath of the ring goes on
    SCENES[o.name as keyof typeof SCENES](g, { w: f.w, h: f.h, t: STILL + (f.drift ? f.t : 0), size: f.drift ? f.size : .5, notes: f.drift ? f.notes.slice(-10).map(n => ({ n: n.n, t: STILL + n.t })) : [], part: { x, y, w, h: to - y }, ...o.look });
    g.restore();
  };
  const draw = (g: CanvasRenderingContext2D, f: Frame) => {
    const at = performance.now(), next = { name: f.name, look: look() };
    if (!now || key(now) !== key(next)) { old = now && f.drift && at - last < 1000 ? now : null; now = next; since = at; }
    last = at;
    const k = old ? Math.min(1, (at - since) / WIPE) : 1, edge = Math.round(f.h * (1 - (k < .4 ? .4 * (k / .4) ** 2.6 : 1 - .6 * ((1 - k) / .6) ** 3)));
    if (old && k < 1) { one(g, f, old, 0, edge); g.fillStyle = now.look.T[3]!; g.fillRect(0, edge, f.w, 1); again(); } else old = null;
    one(g, f, now, old ? edge + 1 : 0, f.h);
  };
  return Object.fromEntries(Object.keys(SCENES).map(id => [id, draw]));
}
