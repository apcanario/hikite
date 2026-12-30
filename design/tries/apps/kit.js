// What the four drawings share: elements, the signs, the rows. A row is a choice or a slider of front/, by its markup.
import '../../../lib/choice.js';
import '../../../lib/slider.js';
export const still = matchMedia('(prefers-reduced-motion: reduce)'), wide = matchMedia('(min-width: 900px)');
export const el = (tag, set = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(set)) if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'html') e.innerHTML = v; else if (v !== undefined && v !== null && v !== false) e.setAttribute(k, v === true ? '' : v); e.append(...kids.filter(k => k !== null && k !== undefined)); return e; };
const LINES = { back: 'M15 5l-7 7 7 7', bars: 'M3 6h18M3 12h18M3 18h18', undo: 'M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10H9', keep: 'M6 3h12v18l-6-5-6 5z', save: 'M12 3v12M7 10.500l5 5 5-5M4 20h16', eye: 'M1.5 12C4 7.7 7.700 5.500 12 5.500s8 2.200 10.500 6.500C20 16.300 16.300 18.500 12 18.500S4 16.300 1.500 12z', shuffle: 'M3 7h4l9 10h5M3 17h4l2.700-3M13.300 10L16 7h5M18 4l3 3-3 3M18 14l3 3-3 3', play: 'M7 4v16l13-8z', pause: 'M8 4v16M16 4v16', dice: 'M4 4h16v16H4zM7.500 8.500h2M14.500 8.500h2M7.500 15.500h2M14.500 15.500h2M11 12h2', next: 'M4 5v14l11-7zM19 5v14', stop: 'M5 5h14v14H5z', lock: 'M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3', layout: 'M4 3h16v18H4zM4 9h16M12 9v12', colour: 'M12 3l5.500 8a6.500 6.500 0 1 1-11 0z', graphic: 'M3 15a6 6 0 1 0 12 0a6 6 0 1 0-12 0M11 3h10v10h-6.300', type: 'M4 7V4h16v3M12 4v16M8.500 20h7', radar: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M7.500 12a4.500 4.500 0 1 0 9 0a4.500 4.500 0 1 0-9 0', pad: 'M3 5h18M3 12h18M3 19h18', bloom: 'M3 12h6c5 0 5-8 12-8M9 12h12M9 12c5 0 5 8 12 8' };
// the one filled part of a sign, as in design/icons/line/
const FULL = { layout: 'M4 3h16v6H4z', colour: 'M5 15a7 7 0 0 0 14 0z', graphic: 'M11 3h10v10h-6.300a6 6 0 0 0-3.700-3.900z', next: 'M4 5v14l11-7z', stop: 'M5 5h14v14H5z', play: 'M7 4v16l13-8z', radar: 'M10 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0', pad: 'M9 9.500h7v5H9z', bloom: 'M6.500 9.500h5v5h-5z', lock: 'M5 11h14v9H5z' };
export const sign = name => `<svg class="sign" viewBox="0 0 24 24" aria-hidden="true"><path d="${LINES[name]}"/>${FULL[name] ? `<path d="${FULL[name]}" fill="currentColor" stroke="none"/>` : ''}${name === 'eye' ? '<circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/>' : ''}</svg>`;
/** a tile of the row under the work: a sign and its word, and a fact below when there is one */
Object.assign(LINES, { go: 'M4 12h15M13 6l6 6-6 6', glitch: 'M4 5h11v5H4zM9 10h11v5H9zM4 15h11v5H4z', zoom: 'M3 10a7 7 0 1 0 14 0a7 7 0 1 0-14 0M15 15l6 6M7 10h6M10 7v6', invert: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0', freeze: 'M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9', loop: 'M4 12a8 8 0 0 1 14-5.300M20 12a8 8 0 0 1-14 5.300M18 2.500v4.500h-4.500M6 21.500V17h4.500', done: 'M4 12.500l5.500 5.500L20 7' }); Object.assign(FULL, { glitch: 'M9 10h11v5H9z', invert: 'M12 3a9 9 0 0 1 0 18z' });
export const face = (name, word, fact) => `<span class="pic">${sign(name)}<span>${word}</span></span>${fact ? `<small>${fact}</small>` : ''}`;
export const button = (word, set = {}) => el('button', { type: 'button', 'data-part': 'button', ...set, html: word });
/** items: { id, html, on, press }. off: not in this drawing yet. many: each one is on or off by itself; acts: none is ever on. */
export function row(name, items, { many = false, acts = false, cols, tall } = {}) {
  const box = el('div', { class: 'row', 'data-part': 'choice', 'data-many': many || acts, 'aria-label': name, 'data-tall': tall, style: cols ? `--cols:${cols}` : undefined });
  for (const i of items) box.append(el('button', { type: 'button', 'data-el': 'item', value: i.id, disabled: i.off, 'data-num': i.num || /^(\d|JPEG$|PNG$|WebP$)/.test(i.html), 'aria-label': i.label, [many || acts ? 'aria-pressed' : 'aria-checked']: acts ? undefined : String(!!i.on), html: i.html }));
  box.addEventListener('partchange', e => { if (acts) e.preventDefault(); const i = items.find(i => String(i.id) === e.detail.value); if (i) queueMicrotask(() => i.press(e.detail.on)); });
  return lane(box);
}
/** A row that scrolls to the side says so with a square and an arrow at its right end; when it has moved, one stands at its left end too. A press goes on by most of what one sees. */
function lane(box) {
  const go = d => box.scrollBy({ left: d * Math.max(90, box.clientWidth - 150), behavior: still.matches ? 'instant' : 'smooth' }), key = d => el('button', { type: 'button', class: 'more', 'data-to': d < 0 ? 'left' : 'right', tabindex: '-1', 'aria-hidden': 'true', html: sign('go'), onclick: () => go(d) });
  const all = el('div', { class: 'lane' }, box, key(-1), key(1)), look = () => { all.toggleAttribute('data-left', box.scrollLeft > 2); all.toggleAttribute('data-right', box.scrollLeft + box.clientWidth < box.scrollWidth - 2); };
  box.addEventListener('scroll', look, { passive: true }); new ResizeObserver(look).observe(box); all.look = look; return all;
}
/** One of many, or many, as a control of a panel */
export const pick = (id, name, options, get, set, o = {}) => ({ id, name, say: () => options.find(([v]) => v === get())?.[1], list: () => row(name, options.map(([v, w]) => ({ id: v, html: w, off: o.off, on: o.many ? get(v) : v === get(), press: on => set(v, on) })), { many: o.many, acts: o.acts, cols: o.cols ?? (options.length > 8 ? 3 : 2) }) });
/** What a group holds when it has several controls. Phone: the names in a row, and the chosen one over it. Desktop: all of them open. */
export function panel(me, key, list, all) {
  const s = me.s.pick ??= {}, open = c => c.list ? c.list() : c.node ? c.node() : rule(c); if (all) return { tiles: el('div', {}, ...list.flatMap(c => c.list || c.node ? [el('p', { class: 'head' }, c.name), open(c)] : [rule(c)])), line: null };
  const now = list.find(c => c.id === s[key]) ?? list[0]; return { tiles: row(key, list.map(c => ({ id: c.id, html: c.name, on: c === now, press: () => { s[key] = c.id; me.draw(); } }))), line: open(now) };
}
/** Work that takes time: the filled field comes in as a door, as far as the work is, and then says that it is done. Played here. */
export function make(me, word, then) { if (me.making) return; me.making = word; me.root.toggleAttribute('data-making', true); me.draw(); setTimeout(() => { me.making = 'Saved'; me.root.removeAttribute('data-making'); me.draw(); setTimeout(() => { me.making = null; then?.(); me.draw(); }, 1500); }, 2600); }
export const making = me => me.making ? [me.making, me.making === 'Saved' ? 'done' : 'save', me.making === 'Saved'] : null;
/** kept things: small pictures; a press opens one, and Delete takes away the ones that are pressed next */
export const shelf = (me, list, src, open) => list.length ? el('div', {}, el('div', { class: 'shelf' }, ...list.map((k, i) => el('button', { type: 'button', 'data-part': 'button', 'aria-label': `${me.dropping ? 'Delete' : 'Open'} ${i + 1}`, onclick: () => { if (me.dropping) { list.splice(i, 1); me.draw(); } else open(k); } }, el('img', { src: src(k), alt: '' })))), row('Kept', [{ id: 'drop', html: me.dropping ? 'Press the ones to delete' : 'Delete', on: me.dropping, press: on => { me.dropping = on; me.draw(); } }], { many: true })) : el('p', { class: 'say' }, 'Nothing is kept yet');
/** c: { name, min, max, step, get(), set(v), say(v) } */
export function rule(c) {
  const id = `r-${c.app}-${c.id}-${Math.random().toString(36).slice(2, 6)}`, out = el('output', { 'data-el': 'output', for: id }, String(c.say(c.get()))), input = el('input', { 'data-el': 'input', id, type: 'range', min: c.min ?? 0, max: c.max ?? 100, step: c.step ?? 1, value: c.get(), 'aria-valuetext': String(c.say(c.get())) }), box = el('div', { class: 'rule', 'data-part': 'slider' }, el('label', { 'data-el': 'label', for: id }, c.name), input, out); if (c.auto) { box.classList.add('has-auto'); box.append(el('button', { type: 'button', 'data-part': 'button', 'aria-pressed': String(c.auto.get()), onclick: c.auto.set }, 'Auto')); }
  const num = () => out.toggleAttribute('data-num', /^[\d]/.test(out.textContent)); num(); const at = () => box.style.setProperty('--at', (input.value - input.min) / (input.max - input.min)); at();
  input.addEventListener('input', () => { at(); c.set(+input.value); const t = String(c.say(+input.value)); out.textContent = t; num(); input.setAttribute('aria-valuetext', t); }); return box;
}
/** The words take less room when all of them then fit. When they do not, the arrows say it (lane). */
export function cut(r) { if (!r?.clientWidth || wide.matches) return; const at = v => r.style.setProperty('--room', `${v}px`); for (const v of [16, 13, 11, 9]) { at(v); if (r.scrollWidth <= r.clientWidth) return; } at(16); }
export const seen = (box) => { const on = box.querySelector('[aria-checked="true"]'), r = box.querySelector('.row') ?? box; if (on && r.scrollWidth > r.clientWidth + 1) r.scrollTo({ left: Math.max(0, on.offsetLeft - r.offsetLeft - 64), behavior: 'instant' }); };
export const css = name => { const p = el('i', { style: `position:absolute;color:${name}` }); document.querySelector('.apps').append(p); const c = getComputedStyle(p).color; p.remove(); return c; };
export const size = (c, most = 2) => { const k = Math.min(most, devicePixelRatio || 1), w = Math.round(c.clientWidth * k), h = Math.round(c.clientHeight * k); if (w && h && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; } return [c.clientWidth, c.clientHeight, c.width / (c.clientWidth || 1)]; };
