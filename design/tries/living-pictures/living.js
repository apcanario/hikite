// Plays a living picture in a canvas. The canvas has the class lp and takes its colours from colour.css.
//   const p = play(canvas, { picture: 'wave', palette: 'stone', fast: false, thick: false, dense: false, grain: false, accent: true });
//   p.set({ palette: 'indigo' }); p.stop();
// A person who asks for less motion gets the first frame, and it stands.
import { PICTURES, STILL } from './pictures.js';
export { PICTURES, STILL };
export const NAMES = ['paper', 'plane', 'mass', 'line', 'loud'];
export const EFFECTS = { fast: 2, thick: 1.8, dense: 1.6 };
const MOVE = .68; // the slide of hikite: an edge goes over the old picture

// the five colours, as colour.css gives them to this element
export const colours = el => { const s = getComputedStyle(el); return Object.fromEntries(NAMES.map(n => [n, s.getPropertyValue('--lp-' + n).trim()])); };
// what a picture needs to know, from what a person chose: each effect is said here once, for all pictures
export const frame = (o, C, size, t) => ({ ...size, t, thick: o.thick ? EFFECTS.thick : 1, dense: o.dense ? EFFECTS.dense : 1, C: o.accent === false ? { ...C, loud: C.plane } : C });

// grain: the paper shows through the planes in fine specks, as in a print rubbed by hand. It is still, and drawn once
let grains = new Map();
function grain(w, h, ratio, colour) {
  const key = [w, h, ratio, colour].join(); if (grains.has(key)) return grains.get(key);
  if (grains.size > 2) grains = new Map();
  const c = document.createElement('canvas'); c.width = w * ratio; c.height = h * ratio; const g = c.getContext('2d'); g.scale(ratio, ratio); g.fillStyle = colour;
  let a = 7; const next = () => (a = a * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < w * h / 26; i++) { const x = next() * w, y = next() * h, l = .6 + 1.5 * next() ** 3; g.fillRect(x, y, l * (1 + next()), l); }
  grains.set(key, c); return c;
}
export function paint(g, o, C, size, t, ratio) {
  g.fillStyle = C.paper; g.fillRect(0, 0, size.w, size.h); PICTURES[o.picture](g, frame(o, C, size, t));
  if (o.grain) g.drawImage(grain(size.w, size.h, ratio, C.paper), 0, 0, size.w, size.h);
}
export function play(canvas, first) {
  const g = canvas.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)'), dark = matchMedia('(prefers-color-scheme: dark)');
  let o = { accent: true, ...first }, C, old = null, since = 0, t = STILL, last = 0, pace = o.fast ? EFFECTS.fast : 1, seen = true, id = 0, size = { w: 0, h: 0 }, ratio = 1;
  const look = () => { canvas.dataset.palette = o.palette; C = colours(canvas); };
  const fit = () => { ratio = Math.min(2, devicePixelRatio || 1); size = { w: canvas.clientWidth, h: canvas.clientHeight }; canvas.width = Math.round(size.w * ratio); canvas.height = Math.round(size.h * ratio); };
  const draw = now => {
    if (!size.w || !size.h) return; g.setTransform(ratio, 0, 0, ratio, 0, 0);
    const k = old ? Math.min(1, (now - since) / 1000 / MOVE) : 1;
    if (k < 1) paint(g, old.o, old.C, size, t, ratio); else old = null;
    if (k > 0) { g.save(); if (k < 1) { g.beginPath(); g.rect(0, 0, size.w * (1 - (1 - k) ** 3), size.h); g.clip(); } paint(g, o, C, size, t, ratio); g.restore(); }
  };
  const step = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; pace += ((o.fast ? EFFECTS.fast : 1) - pace) * Math.min(1, dt * 2); t += dt * pace; draw(now); id = requestAnimationFrame(step); };
  const go = () => { cancelAnimationFrame(id); id = 0; if (calm.matches) { old = null; t = STILL; draw(0); } else if (seen) { last = performance.now(); id = requestAnimationFrame(step); } };
  const again = () => { look(); go(); };
  const sizes = new ResizeObserver(() => { fit(); draw(performance.now()); }), sight = new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; go(); });
  look(); fit(); draw(0); sizes.observe(canvas); sight.observe(canvas); calm.addEventListener('change', go); dark.addEventListener('change', again); go();
  return {
    set(next = {}) { const was = { o, C }; o = { ...o, ...next }; look(); if (Object.keys(next).some(k => k !== 'fast') || !Object.keys(next).length) { old = calm.matches ? null : was; since = performance.now(); } go(); },
    stop() { cancelAnimationFrame(id); sizes.disconnect(); sight.disconnect(); calm.removeEventListener('change', go); dark.removeEventListener('change', again); },
    get state() { return { ...o, t, moves: !!id }; },
  };
}
