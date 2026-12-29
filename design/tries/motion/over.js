// Blocks over blocks, for any screen. The picture of before stays as a plane below; the blocks of now slide over it. Going back, the old blocks slide off and now lies below.
// The clock, the curve and the times are those of slide.js.
import { move, still, TIME, STEP } from './slide.js';
export const floor = document.querySelector('.floor');
const below = new Set(); let round = 0;
const WALLS = '.house, .doors, .apps, .stage, .lanes, .clips, .punch, .side, .side > div, .stagebox';
const shut = '.doors, .stagebox, header, .lanes, .clips, .paper, .stage'; // what cuts off a block that comes from outside

const ground = el => { for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (!/^rgba\(.*, 0\)$/.test(c)) return c; } return ''; };
function clear() { for (const g of below) g.remove(); below.clear(); for (const e of floor.querySelectorAll('[data-moves]')) { for (const p of ['transform', 'clipPath', 'zIndex', 'backgroundColor', 'width', 'height', 'position', 'justifySelf', 'alignSelf']) e.style[p] = ''; e.style.removeProperty('--cut'); e.removeAttribute('data-moves'); } for (const e of floor.querySelectorAll('.off')) e.classList.remove('off'); for (const e of floor.children) delete e.dataset.nav; }
export function picture(house, above) { // the picture of before
  const g = house.cloneNode(true); g.inert = true; g.setAttribute('aria-hidden', 'true'); g.classList.add('ghost'); g.style.zIndex = above ? 5 : 0;
  for (const e of g.querySelectorAll('[id]')) e.removeAttribute('id');
  const from = house.querySelectorAll('input'), to = g.querySelectorAll('input'); from.forEach((e, i) => { to[i].value = e.value; });
  floor.append(g); const a = [...house.querySelectorAll('*')], b = [...g.querySelectorAll('*')]; a.forEach((e, i) => { if (e.scrollLeft || e.scrollTop) { b[i].scrollLeft = e.scrollLeft; b[i].scrollTop = e.scrollTop; } });
  below.add(g); return g;
}
const hold = (el, z) => { el.dataset.moves = ''; if (!el.dataset.ground) el.dataset.ground = ground(el); el.style.backgroundColor = el.dataset.ground; delete el.dataset.ground; if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; el.style.zIndex = z; };
const way = (el, from, inside) => { const r = el.getBoundingClientRect(), c = (inside ? el : el.parentElement.closest(shut) ?? floor).getBoundingClientRect(); return from === 'left' ? [c.left - r.right, 0] : from === 'right' ? [c.right - r.left, 0] : from === 'top' ? [0, c.top - r.bottom] : from === 'bottom' ? [0, c.bottom - r.top] : [0, 0]; };
const own = (r, x, y) => `inset(${Math.max(0, -y)}px ${Math.max(0, x)}px ${Math.max(0, y)}px ${Math.max(0, -x)}px)`;

// jobs: { el, from: side } slides in; { el, from, plate: true } the same, but only inside its own place; { el, at: [x, y, w, h] } comes from another place; { el, out: side } slides off; { step: fn, a, b } anything else that moves with it
export function run(jobs, end) {
  const mine = ++round; let left = jobs.length; const done = () => { if (--left === 0 && mine === round) { clear(); end?.(); } }; if (!left) { clear(); end?.(); return; }
  const plans = jobs.map(j => { if (j.step) return j; const r = j.el.getBoundingClientRect(); return { ...j, r, d: j.out ? way(j.el, j.out) : j.from ? way(j.el, j.from, j.plate) : null }; }); // measure all, then touch
  for (const j of plans) {
    const o = { delay: j.wait ?? 0, time: j.time ?? TIME, line: j.line, end: done };
    if (j.step) { move(j.key ?? {}, [j.a], [j.b], ([v]) => j.step(v), { ...o, end: () => { j.end?.(); done(); } }); continue; }
    hold(j.el, j.z ?? 2);
    if (j.at) { const { r } = j, [x, y, w, h] = j.at; move(j.el, [x - r.x, y - r.y, w, h], [0, 0, r.width, r.height], ([a, b, c, e]) => { j.el.style.transform = `translate(${a}px, ${b}px)`; if (j.size) { j.el.style.width = `${c}px`; j.el.style.height = `${e}px`; } else { j.el.style.clipPath = `inset(0 ${Math.max(0, r.width - c)}px ${Math.max(0, r.height - e)}px 0)`; j.el.style.setProperty('--cut', `${Math.max(0, r.width - c)}px`); } j.with?.(a + r.x, b + r.y, c, e); }, o); if (j.size) { j.el.style.justifySelf = 'start'; j.el.style.alignSelf = 'start'; } continue; }
    const go = ([x, y]) => { j.el.style.transform = `translate(${x}px, ${y}px)`; if (j.plate) j.el.style.clipPath = own(j.r, x, y); };
    move(j.el, j.out ? [0, 0] : j.d, j.out ? j.d : [0, 0], go, o);
  }
}
export const walls = house => { for (const e of [house, ...house.querySelectorAll(WALLS)]) e.classList.add('off'); };
const seen = el => el.checkVisibility() && el.getBoundingClientRect().width > 0;
export const lay = (house, list) => list.flatMap(([css, from, o = {}]) => [...house.querySelectorAll(css)].filter(seen).map((el, i, all) => ({ el, from: typeof from === 'function' ? from(i, all.length) : from, wait: (o.wait ?? 0) + STEP * (o.step ?? .7) * i, z: o.z ?? 2, plate: o.plate })));
const colours = jobs => { for (const j of jobs) if (j.el) j.el.dataset.ground = ground(j.el); };

// from one screen to another
export function screen(old, next, list, back, change = () => {}, end) {
  if (still.matches) { old.hidden = true; next.hidden = false; change(); clear(); end?.(); return; }
  const g = picture(old, back); old.hidden = true; next.hidden = false; change(); next.style.zIndex = 1; g.dataset.nav = next.dataset.nav = '';
  if (back) { const jobs = lay(g, list).map(j => ({ ...j, out: j.from, from: null, plate: false })); colours(jobs); walls(g); run(jobs, end); } else { const jobs = lay(next, list); colours(jobs); walls(next); run(jobs, end); }
}
// a change inside one screen; `pick` gives the jobs after the change, with the places of before
export function within(house, change, pick, end) {
  if (still.matches) { change(); pick(new Map(), null).forEach(j => j.step?.(j.b)); clear(); end?.(); return; }
  const g = picture(house), was = new Map(); for (const e of house.querySelectorAll('.panel, .lane, .cr, .punch button')) { const r = e.getBoundingClientRect(); was.set(e, [r.x, r.y, r.width, r.height]); }
  change(); house.style.zIndex = 1; const jobs = pick(was, g); colours(jobs); walls(house); run(jobs, end);
}
// only sizes change, the content is the same: no picture below is needed. What grows goes over and first, what shrinks waits under it
export function sizes(els, change, more = []) {
  const was = els.map(e => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }); for (const e of els) for (const p of ['transform', 'width', 'height']) e.style[p] = ''; change(); if (still.matches) { more.forEach(j => j.step(j.b)); return; }
  const jobs = els.map((el, i) => { const r = el.getBoundingClientRect(), more = r.width * r.height - was[i][2] * was[i][3]; return { el, at: was[i], size: true, z: more > 1 ? 4 : more < -1 ? 2 : 3, wait: more > 1 ? 0 : more < -1 ? 90 : 50 }; }); colours(jobs); run([...jobs, ...more]);
}
export { STEP, TIME };
