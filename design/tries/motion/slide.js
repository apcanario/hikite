// The sliding door as movement: blocks on rails. Nothing fades, grows out of nothing or casts a shadow; only edges move.
// A block that takes room slides over its neighbours, at once. One that gives room stays under it and pulls back a moment later. One that only changes place goes between them.
export const TIME = 680, STEP = 60;
const curve = t => t < .4 ? 1.6 * (t / .4) ** 2.6 * .25 : 1 - .6 * ((1 - t) / .6) ** 3; // a push, a run, a flat stop: wood on a rail, no bounce
export const still = matchMedia('(prefers-reduced-motion: reduce)');
const running = new Map(); let frame = 0;
function tick(now) {
  for (const [key, m] of running) {
    const t = Math.min(1, Math.max(0, (now - m.start) / m.time));
    m.value = m.from.map((a, i) => a + (m.to[i] - a) * m.curve(t)); m.draw(m.value);
    if (t === 1) { running.delete(key); m.end?.(); }
  }
  frame = running.size ? requestAnimationFrame(tick) : 0;
}
// move numbers from where they are to where they must be; a new call takes over in the middle of an old one
export function move(key, from, to, draw, { delay = 0, time = TIME, line = false, end } = {}) {
  const old = running.get(key); if (old) from = old.value;
  if (still.matches) { running.delete(key); draw(to); end?.(); return; }
  running.set(key, { from, to, value: from, draw, end, time, curve: line ? t => t : curve, start: performance.now() + delay }); draw(from);
  frame ||= requestAnimationFrame(tick);
}
export const stop = key => running.delete(key);
export const busy = () => running.size;

// `wall` marks a block that stands behind the door already: it does not come in, the others uncover it.
// blocks: id -> element. A scene gives each block its place [x, y, w, h]; `from` names the edge where a block comes in and goes out.
export class Rails {
  constructor(box) { this.box = box; this.at = new Map(); this.depth = 0; }
  draw = (el, [x, y, w, h]) => { el.style.transform = `translate(${x}px, ${y}px)`; el.style.width = `${w}px`; el.style.height = `${h}px`; el.toggleAttribute('data-end', x + w > this.box.clientWidth - 1); };
  out([x, y, w, h], from) { const W = this.box.clientWidth, H = this.box.clientHeight; return from === 'left' ? [-w, y, w, h] : from === 'right' ? [W, y, w, h] : from === 'top' ? [x, -h, w, h] : [x, H, w, h]; }
  go(scene, depth, now = false) {
    const back = depth < this.depth; this.depth = depth; let n = 0;
    const put = (id, el, from, to, z, delay, end) => { el.style.zIndex = z; el.hidden = false; if (now) { stop(id); this.draw(el, to); end?.(); } else move(id, from, to, v => this.draw(el, v), { delay, end }); this.at.set(id, to); };
    const plan = [];
    for (const el of this.box.querySelectorAll(':scope > [data-block]')) {
      const id = el.dataset.block, to = scene[id], was = this.at.get(id), high = +el.dataset.high || 0;
      if (to && was) {
        const more = to.at[2] * to.at[3] - was[2] * was[3];
        plan.push({ el, id, from: was, to: to.at, z: high + (more > 1 ? 30 : more < -1 ? 10 : 20), rank: more > 1 ? 0 : more < -1 ? 2 : 1, on: to.on });
      } else if (to) {
        el.dataset.from = to.from ?? 'bottom';
        if (back || to.wall) { stop(id); el.hidden = false; el.style.zIndex = high; el.dataset.from = to.from ?? 'right'; this.draw(el, to.at); this.at.set(id, to.at); } else plan.push({ el, id, from: to.start ?? this.out(to.at, to.from), to: to.at, z: high + 40, rank: to.rank ?? 1, on: to.on });
      } else if (was) {
        this.at.delete(id); const gone = () => { if (!this.at.has(id)) el.hidden = true; };
        if (back || high) plan.push({ el, id, from: was, to: this.out(was, el.dataset.from), z: high + (back ? 40 : 0), rank: 0, gone }); else { el.style.zIndex = high; if (now) gone(); else move(id + ' waits', [0], [1], () => {}, { time: TIME + STEP * 6, end: gone }); }
      }
    }
    plan.sort((a, b) => a.rank - b.rank);
    const wait = {}; // a block that rides `on` another one leaves with it
    for (const p of plan) { const same = p.from.every((v, i) => Math.abs(v - p.to[i]) < .5); wait[p.id] = same ? 0 : p.rank * 60 + STEP * n++ * .5; }
    for (const p of plan) { put(p.id, p.el, p.from, p.to, p.z, wait[p.on] ?? wait[p.id], p.gone); if (p.gone) { this.at.delete(p.id); if (now) p.el.hidden = true; } }
  }
}
// a plate over a plate: the new words slide over the old ones, from the side given
export function plate(el, html, from = 'bottom') {
  const last = el.lastElementChild; if (last?.dataset.is === html) return;
  const p = document.createElement('div'); p.className = 'plate'; p.dataset.is = html; p.innerHTML = html;
  el.append(p); if (!last || still.matches) { last?.remove(); return; }
  const [x, y] = { bottom: [0, 1], top: [0, -1], left: [-1, 0], right: [1, 0] }[from];
  move(p, [1], [0], ([v]) => { p.style.transform = `translate(${x * v * 100}%, ${y * v * 100}%)`; }, { time: 520, end: () => { while (el.firstElementChild !== p && el.contains(p)) el.firstElementChild.remove(); } });
}
