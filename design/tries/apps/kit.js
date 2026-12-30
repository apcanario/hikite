// What the four drawings share: elements, the signs, the rows. A row is a choice or a slider of front/, by its markup.
import '../../../lib/choice.js';
import '../../../lib/slider.js';
export const el = (tag, set = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(set)) if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'html') e.innerHTML = v; else if (v !== undefined && v !== null && v !== false) e.setAttribute(k, v === true ? '' : v); e.append(...kids.filter(k => k !== null && k !== undefined)); return e; };
const LINES = { back: 'M15 5l-7 7 7 7', bars: 'M3 6h18M3 12h18M3 18h18', undo: 'M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10H9', keep: 'M6 3h12v18l-6-5-6 5z', save: 'M12 3v12M7 10.500l5 5 5-5M4 20h16', eye: 'M1.5 12C4 7.7 7.700 5.500 12 5.500s8 2.200 10.500 6.500C20 16.300 16.300 18.500 12 18.500S4 16.300 1.500 12z', shuffle: 'M3 7h4l9 10h5M3 17h4l2.700-3M13.300 10L16 7h5M18 4l3 3-3 3M18 14l3 3-3 3', play: 'M7 4v16l13-8z', pause: 'M8 4v16M16 4v16', dice: 'M4 4h16v16H4zM7.500 8.500h2M14.500 8.500h2M7.500 15.500h2M14.500 15.500h2M11 12h2', next: 'M9 5l7 7-7 7', lock: 'M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3' };
export const sign = name => `<svg class="sign" viewBox="0 0 24 24" aria-hidden="true"><path d="${LINES[name]}"/>${name === 'eye' ? '<circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/>' : ''}</svg>`;
export const button = (word, set = {}) => el('button', { type: 'button', 'data-part': 'button', ...set, html: word });
/** items: { id, html, on, press }. off: not in this drawing yet. many: each one is on or off by itself; acts: none is ever on. */
export function row(name, items, { many = false, acts = false, cols, tall } = {}) {
  const box = el('div', { class: 'row', 'data-part': 'choice', 'data-many': many || acts, 'aria-label': name, 'data-tall': tall, style: cols ? `--cols:${cols}` : undefined });
  for (const i of items) box.append(el('button', { type: 'button', 'data-el': 'item', value: i.id, disabled: i.off, 'data-num': i.num || /^(\d|JPEG$|PNG$|WebP$)/.test(i.html), 'aria-label': i.label, [many || acts ? 'aria-pressed' : 'aria-checked']: acts ? undefined : String(!!i.on), html: i.html }));
  box.addEventListener('partchange', e => { if (acts) e.preventDefault(); const i = items.find(i => String(i.id) === e.detail.value); if (i) queueMicrotask(() => i.press(e.detail.on)); });
  return box;
}
/** c: { name, min, max, step, get(), set(v), say(v) } */
export function rule(c) {
  const id = `r-${c.app}-${c.id}-${Math.random().toString(36).slice(2, 6)}`, out = el('output', { 'data-el': 'output', for: id }, String(c.say(c.get()))), input = el('input', { 'data-el': 'input', id, type: 'range', min: c.min ?? 0, max: c.max ?? 100, step: c.step ?? 1, value: c.get(), 'aria-valuetext': String(c.say(c.get())) }), box = el('div', { class: 'rule', 'data-part': 'slider' }, el('label', { 'data-el': 'label', for: id }, c.name), input, out);
  const num = () => out.toggleAttribute('data-num', /^[\d]/.test(out.textContent)); num(); const at = () => box.style.setProperty('--at', (input.value - input.min) / (input.max - input.min)); at();
  input.addEventListener('input', () => { at(); c.set(+input.value); const t = String(c.say(+input.value)); out.textContent = t; num(); input.setAttribute('aria-valuetext', t); }); return box;
}
export const still = matchMedia('(prefers-reduced-motion: reduce)'), wide = matchMedia('(min-width: 900px)');
/** The words take less room when all of them then fit. When they do not, the edge has to cut a word, and not stand in a gap: so one sees that there is more. */
export function cut(r) { if (!r?.clientWidth || wide.matches) return; const at = v => r.style.setProperty('--room', `${v}px`); for (const v of [16, 13, 11, 9]) { at(v); if (r.scrollWidth <= r.clientWidth) return; } const left = r.scrollLeft; r.scrollLeft = 0; const edge = r.getBoundingClientRect().right; for (let v = 16; v < 26; v++) { at(v); if ([...r.children].some(e => { const b = e.getBoundingClientRect(), k = (edge - b.left) / b.width; return k > .3 && k < .75; })) break; } r.scrollLeft = left; }
export const seen = (box) => { const on = box.querySelector('[aria-checked="true"]'), r = box.querySelector('.row') ?? box; if (on && r.scrollWidth > r.clientWidth + 1) r.scrollTo({ left: Math.max(0, on.offsetLeft - r.offsetLeft - 48), behavior: 'instant' }); };
export const css = name => { const p = el('i', { style: `position:absolute;color:${name}` }); document.querySelector('.apps').append(p); const c = getComputedStyle(p).color; p.remove(); return c; };
export const size = (c, most = 2) => { const k = Math.min(most, devicePixelRatio || 1), w = Math.round(c.clientWidth * k), h = Math.round(c.clientHeight * k); if (w && h && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; } return [c.clientWidth, c.clientHeight, c.width / (c.clientWidth || 1)]; };
