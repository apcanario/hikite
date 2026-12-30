// The page: four apps in one frame. Each app says what stands in its rows (poster.js, video.js, fonts.js, chords.js); the frame draws them, the same for all.
import { mount } from '../../../lib/core.js';
import { button, cut, el, row, seen, sign, wide } from './kit.js';
import { poster } from './poster.js'; import { video } from './video.js'; import { fonts } from './fonts.js'; import { chords } from './chords.js';
const APPS = [poster, video, fonts, chords], box = document.querySelector('.apps'), html = document.documentElement, q = new URLSearchParams(location.search);
html.dataset.mode = q.get('mode') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
const put = (where, ...what) => { where.replaceChildren(...what.filter(Boolean)); };
for (const a of APPS) {
  a.group = (a.groups)[0][0]; a.side = null; const part = name => el('div', { class: name }), P = a.parts = Object.fromEntries(['bar', 'work', 'own', 'line', 'tiles', 'groups', 'foot', 'side'].map(n => [n, part(n)]));
  a.root = el('main', { class: 'app', 'data-app': a.id, 'data-off': true, 'aria-label': `hikite ${a.id}` }, ...Object.values(P)); box.append(a.root);
  a.open = what => { a.side = what; a.root.toggleAttribute('data-side', !!what); a.draw(); };
  a.draw = () => {
    if (!a.ready) return; const at = document.activeElement, key = at && a.root.contains(at) ? [at.closest('.app > *')?.className, at.value || at.getAttribute('aria-label') || at.textContent] : null, was = Object.fromEntries(['own', 'line', 'tiles', 'groups'].map(n => [n, P[n].querySelector('.row')?.scrollLeft ?? 0])), same = a.drawn === a.group; a.drawn = a.group;
    const cell = i => i === null ? null : i.hold ? held(i) : button(i.html, { 'aria-label': i.label, 'aria-pressed': i.on === undefined ? undefined : String(!!i.on), class: i.wide ? `w${i.wide}` : undefined, onclick: i.press });
    const list = a.bar(), gap = list.filter(i => i === null).length; put(P.bar, button(sign('back'), { 'aria-label': 'Back to create' }), el('b', {}, a.id), gap ? el('span', { class: `none w${gap}` }) : null, ...list.filter(Boolean).map(cell), button(sign('bars'), { 'aria-label': 'Menu', 'aria-expanded': String(a.side === 'menu'), onclick: () => a.open(a.side === 'menu' ? null : 'menu') }));
    const own = a.own(); put(P.own, ...(Array.isArray(own) ? own.map(cell) : [own]));
    put(P.groups, row('Groups', a.groups.map(([id, name]) => ({ id, html: name, on: id === a.group, press: () => { a.group = id; a.draw(); } }))));
    const v = a.view(a.group, wide.matches); if (wide.matches) put(P.tiles, v.tiles, v.line); else { put(P.tiles, v.tiles); put(P.line, v.line); }
    const [word, s, quiet] = a.main(), main = a.mainKey ??= el('button', { type: 'button', 'data-part': 'button', class: 'main', onclick: () => a.act() }); main.toggleAttribute('data-quiet', !!quiet); main.innerHTML ||= '<span class="calm"></span><span class="full"></span>'; const face = `<span>${word}</span>${sign(s)}`; main.querySelector(quiet ? '.calm' : '.full').innerHTML = face; if (a.making) main.querySelector('.calm').innerHTML = face; main.setAttribute('aria-label', word);
    if (!a.blackKey) { a.blackKey = button(`<span>${a.black.word}</span>${sign(a.black.sign)}`, { class: 'black', 'aria-label': a.black.word, onclick: () => a.black.press.call(a) }); P.foot.append(a.blackKey, main); } a.blackKey.innerHTML = `<span>${a.black.word}</span>${sign(a.black.sign)}`; a.blackKey.setAttribute('aria-label', a.black.word); a.blackKey.toggleAttribute('data-say', !!a.black.say); if (a.pressed) a.blackKey.setAttribute('aria-pressed', String(a.pressed()));
    if (a.side) { const [title, sets] = a.sides[a.side].call(a); put(P.side, button('done', { class: 'done', onclick: () => a.open(null) }), el('div', { class: 'body' }, el('h2', {}, title), ...sets.map(([name, now, l, press]) => el('div', { class: 'set' }, name ? press ? button(`<span>${name}</span><output>${now}</output>`, { class: 'way', onclick: press }) : el('p', {}, el('span', {}, name), el('output', {}, now)) : null, l instanceof Node ? l : l ? row(name, l.map(i => typeof i === 'string' ? { id: i, html: i, on: i === now, off: i !== now, press() {} } : i), { acts: !now && !l.some(i => i.on) }) : null)))); }
    P.side.inert = !a.side; for (const n of ['own', 'line', 'tiles', 'groups']) { const r = P[n].querySelector('.row'); cut(r); if (r && same) r.scrollLeft = was[n]; if (r && r.querySelector('[aria-checked="true"]')) { const on = r.querySelector('[aria-checked="true"]'), x = on.offsetLeft - r.offsetLeft; if (x < r.scrollLeft + 48 || x + on.offsetWidth > r.scrollLeft + r.clientWidth - 48) seen(P[n]); } r?.parentElement.look?.(); }
    if (key) { const row = a.root.querySelector(`:scope > .${CSS.escape(key[0]?.split(' ')[0] ?? 'x')}`); [...row?.querySelectorAll('button, input') ?? []].find(e => (e.value || e.getAttribute('aria-label') || e.textContent) === key[1])?.focus({ preventScroll: true }); }
  };
}
mount(document);
/** what works while a finger is on it */
function held(i) { const b = button(i.html, { 'aria-label': i.label, 'aria-pressed': 'false', class: 'stack' }), on = v => { if ((b.getAttribute('aria-pressed') === 'true') === v) return; b.setAttribute('aria-pressed', String(v)); i.hold(v); }; b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); on(true); }); for (const e of ['pointerup', 'pointercancel', 'blur', 'keyup']) b.addEventListener(e, () => on(false)); b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') on(true); }); return b; }
let now = null;
function go(id) { const i = APPS.findIndex(a => a.id === id), a = APPS[i] ?? APPS[0]; if (a === now) return; if (!a.ready) { a.ready = true; a.stage(a.parts.work); a.draw(); } void a.root.offsetWidth; APPS.forEach((b, k) => { b.root.inert = b !== a; if (b === a) b.root.removeAttribute('data-off'); else b.root.dataset.off = k < APPS.indexOf(a) ? 'left' : ''; }); now = a; document.querySelectorAll('[data-go]').forEach(e => e.setAttribute('aria-current', String(e.dataset.go === a.id))); }
const say = () => { document.querySelector('[data-mode-to]').textContent = html.dataset.mode === 'dark' ? 'light' : 'dark'; chords.colours = null; };
document.querySelector('.switch').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.go) location.hash = b.dataset.go; else { html.dataset.mode = html.dataset.mode === 'dark' ? 'light' : 'dark'; say(); } });
addEventListener('hashchange', () => go(location.hash.slice(1))); wide.addEventListener('change', () => APPS.forEach(a => a.draw())); say(); go(location.hash.slice(1) || 'poster');
document.fonts.ready.then(() => now.draw()); addEventListener('resize', () => now.root.querySelectorAll('.row').forEach(cut));
let last = performance.now(); const tick = t => { const dt = Math.min(.1, (t - last) / 1000); last = t; if (!document.hidden) try { now.frame?.(dt); } catch (e) { console.error(e); now.frame = null; } requestAnimationFrame(tick); }; requestAnimationFrame(tick);
if (q.has('look')) window.apps = Object.fromEntries(APPS.map(a => [a.id, a])); // for check/look.mjs
