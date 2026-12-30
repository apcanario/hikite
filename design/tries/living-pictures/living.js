// Plays a living picture in a canvas. The canvas has the class lp and takes its colours from colour.css.
//   const p = play(canvas, { picture: 'wave', palette: 'stone', fast: false, thick: false, dense: false, grain: false, accent: true });
//   p.set({ palette: 'indigo' }); p.stop();
// A person who asks for less motion gets the first frame, and it stands.
import { SCENES, STILL } from '../../../kit/scenes/index.js';
export { STILL };
export const NAMES = ['paper', 'plane', 'mass', 'line', 'loud'];
export const EFFECTS = { fast: 2, thick: 1.8, dense: 1.6 };
const clamp = x => Math.min(.1, Math.max(0, x)), MOVE = .68; // the slide of hikite: an edge goes over the old picture

// the five colours, as colour.css gives them to this element
export const colours = el => { const s = getComputedStyle(el); return Object.fromEntries(NAMES.map(n => [n, s.getPropertyValue('--lp-' + n).trim()])); };
// what a scene needs to know, from what a person chose: each effect is said here once, for all pictures. The four steps of tone are plane, mass, mass again and line
export const frame = (o, C, size, t) => ({ ...size, t, thick: o.thick ? EFFECTS.thick : 1, dense: o.dense ? EFFECTS.dense : 1, big: C.paper, T: [C.plane, C.mass, C.mass, C.line], sun: o.accent === false ? C.plane : C.loud });

// grain: the paper shows through the planes in fine specks, as in a print rubbed by hand. It is still, and drawn once
let grains = new Map();
function grain(w, h, ratio, colour) {
  const key = [w, h, ratio, colour].join(); if (grains.has(key)) return grains.get(key);
  if (grains.size > 2) grains = new Map();
  const c = document.createElement('canvas'); c.width = w * ratio; c.height = h * ratio; const g = c.getContext('2d'); g.scale(ratio, ratio); g.fillStyle = colour;
  let a = 7; const next = () => (a = a * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < w * h / 48; i++) { const x = next() * w, y = next() * h, l = .5 + 1.1 * next() ** 3; g.fillRect(x, y, l * (1 + next()), l); }
  grains.set(key, c); return c;
}
// part: the part of the picture that is seen (../scenes/index.js); without it all of it
export function paint(g, o, C, size, t, ratio, part) {
  SCENES[o.picture](g, { ...frame(o, C, size, t), part }); if (!o.grain) return;
  const p = part ?? { x: 0, y: 0, ...size }; g.save(); g.beginPath(); g.rect(p.x, p.y, p.w, p.h); g.clip(); g.drawImage(grain(size.w, size.h, ratio, C.paper), 0, 0, size.w, size.h); g.restore();
}
export function play(canvas, first) {
  const g = canvas.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)'), dark = matchMedia('(prefers-color-scheme: dark)');
  let o = { accent: true, ...first }, C, old = null, since = 0, t = STILL, last = 0, pace = o.fast ? EFFECTS.fast : 1, seen = true, id = 0, size = { w: 0, h: 0 }, ratio = 1;
  const look = () => { canvas.dataset.palette = o.palette; C = colours(canvas); };
  // a device that is too slow for all its dots gets fewer: 2, then 1.5, then 1 for each px. The way of the lines stays the same
  let most = 2, count = 0, spent = 0;
  const watch = ms => { spent += ms; if (++count < 24) return; if (spent / count > 40 && Math.min(most, devicePixelRatio || 1) > 1) { most -= .5; fit(); } count = spent = 0; };
  const fit = () => { ratio = Math.min(most, devicePixelRatio || 1); size = { w: canvas.clientWidth, h: canvas.clientHeight }; canvas.width = Math.round(size.w * ratio); canvas.height = Math.round(size.h * ratio); };
  const draw = now => {
    if (!size.w || !size.h) return; g.setTransform(ratio, 0, 0, ratio, 0, 0);
    const k = old ? Math.min(1, (now - since) / 1000 / MOVE) : 1, edge = Math.round(size.w * ratio * (1 - (1 - k) ** 3)) / ratio, left = { x: 0, y: 0, w: edge, h: size.h }, right = { ...left, x: edge, w: size.w - edge }; // the new picture lies left of the edge, the old one right of it
    if (k >= 1) old = null; else if (right.w > 0) old.snap ? g.drawImage(old.snap, 0, 0, size.w, size.h) : paint(g, old.o, old.C, size, t, ratio, right);
    if (edge > 0) paint(g, o, C, size, t, ratio, old ? left : undefined);
  };
  const step = now => { const dt = clamp((now - last) / 1000); if (now - last < 500) watch(now - last); last = now; pace += ((o.fast ? EFFECTS.fast : 1) - pace) * Math.min(1, dt * 2); t += dt * pace; draw(now); id = requestAnimationFrame(step); };
  const go = () => { cancelAnimationFrame(id); id = 0; if (calm.matches) { old = null; t = STILL; draw(0); } else if (seen) { last = performance.now(); id = requestAnimationFrame(step); } };
  // a press in the middle of a slide: what one sees now is the old picture, and the new edge goes over it
  const copy = () => { const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height; c.getContext('2d').drawImage(canvas, 0, 0); return c; };
  const again = () => { look(); go(); };
  const sizes = new ResizeObserver(() => { fit(); draw(performance.now()); }), sight = new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; go(); });
  look(); fit(); draw(0); sizes.observe(canvas); sight.observe(canvas); calm.addEventListener('change', go); dark.addEventListener('change', again); go();
  return {
    set(next = {}) { const was = { o, C }; o = { ...o, ...next }; look(); if (Object.keys(next).some(k => k !== 'fast') || !Object.keys(next).length) { old = calm.matches ? null : old ? { snap: copy() } : was; since = performance.now(); } go(); },
    stop() { cancelAnimationFrame(id); sizes.disconnect(); sight.disconnect(); calm.removeEventListener('change', go); dark.removeEventListener('change', again); },
    get state() { return { ...o, t, ratio, moves: !!id }; },
  };
}
