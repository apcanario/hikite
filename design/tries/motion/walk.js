// The walk of the test, for a phone: hikiteOS, the converter, a photo, its new format, the work, the result.
import { Rails, plate, move, stop, busy } from './slide.js';
import { why, own } from '../file-first/formats.js';

const box = document.querySelector('.rails'), rails = new Rails(box), $ = id => box.querySelector(`[data-block="${id}"]`);
const DEEP = { home: 0, converter: 1, ready: 2, working: 3, result: 4 };
const now = { screen: 'home', open: { home: 'converter', converter: 'pictures' }, want: 'JPEG', at: 0, cmp: .78 };
const sets = { home: ['converter', 'editor', 'create'], converter: ['pictures', 'vectors', 'documents', 'data', 'archives'] };
const HEAD = 56, MAIN = 80, ROW = 52, NOTE = 68;

function doors(ids, open, y, h, strip) { // one open panel, the others as strips
  const W = box.clientWidth, wide = W - strip * (ids.length - 1), out = {}; let x = 0;
  for (const id of ids) { const w = id === open ? wide : strip; out[id] = { at: [x, y, w, h], from: 'right', rank: ids.indexOf(id) }; x += w; }
  return out;
}
function scene() {
  const W = box.clientWidth, H = box.clientHeight, s = { }, name = now.screen, deep = DEEP[name];
  if (deep > 0) s.back = { at: [0, 0, 52, HEAD], from: 'left' };
  const tx = deep > 0 ? 52 : 0; s.title = { at: [tx, 0, 124, HEAD] }; s.search = { at: [tx + 124, 0, W - tx - 124, HEAD] };
  const foot = H - MAIN;
  if (name === 'home') { Object.assign(s, doors(sets.home, now.open.home, HEAD, foot - NOTE + 16 - ROW - HEAD, 64)); s.last = { at: [0, foot - NOTE + 16 - ROW, W, ROW] }; s.note = { at: [0, foot - NOTE + 16, W, NOTE - 16] }; s.main = { at: [0, foot, W, MAIN] }; }
  if (name === 'converter') { Object.assign(s, doors(sets.converter, now.open.converter, HEAD, foot - NOTE - HEAD, 46)); s.note = { at: [0, foot - NOTE, W, NOTE] }; s.main = { at: [0, foot, W, MAIN] }; }
  if (name === 'ready') { const t = foot - ROW - NOTE - 100, h = t - HEAD; s.photo = { at: [0, HEAD, W / 2, h], from: 'left', rank: 0 }; s.leaf = { at: [W / 2, HEAD, W / 2, h], from: 'right', rank: 1 }; s.tiles = { at: [0, t, W, 100], from: 'bottom', rank: 0 }; s.note = { at: [0, t + 100, W, NOTE] }; s.again = { at: [0, foot - ROW, W, ROW], from: 'bottom', rank: 0 }; s.main = { at: [0, foot, W, MAIN] }; }
  if (name === 'working') { const t = H - ROW - NOTE, h = t - HEAD; s.grey = { at: [0, HEAD, W, h], wall: true }; s.photo = { at: [0, HEAD, Math.max(1, W * now.at), h] }; s.number = { at: [now.at > .55 ? W * now.at - 166 : W * now.at + 2, HEAD, 164, 96], from: 'right', rank: 2 }; s.line = { at: [W * now.at - 1, HEAD, 2, h], from: 'right', start: [W / 2 - 1, HEAD, 2, h], on: 'photo' }; s.note = { at: [0, t, W, NOTE] }; s.halt = { at: [0, H - ROW, W, ROW], from: 'bottom', rank: 0 }; }
  if (name === 'result') { const t = H - NOTE - MAIN - ROW * 2, h = t - HEAD, x = W * now.cmp; s.before = { at: [0, HEAD, W, h], wall: true }; s.photo = { at: [0, HEAD, x, h] }; s.line = { at: [x - 1, HEAD, 2, h], from: 'right', on: 'photo' }; s.grip = { at: [x - 22, HEAD + h / 2 - 36, 44, 72], from: 'right', start: [W - 22, HEAD + h / 2 - 36, 44, 72], on: 'photo' }; s.is = { at: [0, t - 40, 74, 40], from: 'left', rank: 2 }; s.was = { at: [W - 74, t - 40, 74, 40], from: 'right', rank: 2 }; s.note = { at: [0, t, W, NOTE] }; s.main = { at: [0, t + NOTE, W, MAIN] }; s.poster = { at: [0, H - ROW * 2, W, ROW], from: 'bottom', rank: 0 }; s.again = { at: [0, H - ROW, W, ROW], from: 'bottom', rank: 0 }; }
  return s;
}
const cover = (id, on, fast) => { const f = $(id).querySelector('.strip'); const to = on ? 0 : -1, from = +(f.dataset.at ?? to); f.dataset.at = to; const draw = ([v]) => { f.style.transform = `translateX(${v * 100}%)`; f.style.visibility = v <= -1 ? 'hidden' : 'visible'; }; if (fast) draw([to]); else if (from !== to) move(f, [from], [to], draw, { delay: on ? 120 : 40, time: 600 }); };
const words = {
  home: { title: '<b>hikiteOS</b>', note: 'Free, no account. Your files stay on your device.', main: ['Open a file', 'plus'] },
  converter: { title: '<b>converter</b>', note: 'Press what you have, or give any file from this list. It stays on your device.', main: ['Choose a file', 'plus'] },
  ready: { title: '<b>converter</b>', note: '<span class="name">IMG_4127.heic</span><br>2.7 MB', main: ['Convert to @', 'go'] },
  working: { title: '<b>converter</b>', note: 'Making @. Then it is opened once, to check it. The HEIC stays as it is.' },
  result: { title: '<b>converter</b>', note: '<span class="name">IMG_4127.#</span><br>Opened and checked.', main: ['Save @', 'down'] },
};
const ext = x => x === 'JPEG' ? 'jpg' : x.toLowerCase(), sign = n => document.getElementById(`s-${n}`).innerHTML;
const fill = t => t.replace('@', now.want).replace('#', ext(now.want));
function say(side = 'bottom') {
  const w = words[now.screen];
  plate($('title'), w.title, 'left'); plate($('note'), `<p>${fill(w.note)}</p>`, side);
  if (w.main) plate($('main'), `<span>${fill(w.main[0])}</span>${sign(w.main[1])}`, side);
  plate($('is'), `<span>${now.want}</span>`, 'bottom');
}
function become(first) {
  plate($('leaf').querySelector('.big'), `<span>${now.want}</span>`, 'bottom'); plate($('leaf').querySelector('.why'), `<p>${own[`HEIC>${now.want}`] ?? why[now.want]}</p>`, 'bottom');
  const all = [...$('tiles').querySelectorAll('button')], i = all.findIndex(b => b.value === now.want), dark = $('tiles').querySelector('.under'), from = dark.at ?? [i % 3, Math.floor(i / 3)]; dark.at = [i % 3, Math.floor(i / 3)];
  all.forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  move(dark, from, dark.at, ([x, y]) => { dark.style.transform = `translate(${x * 100}%, ${y * 100}%)`; }, { time: first ? 1 : 460 });
}
function show(name, fast) {
  const back = DEEP[name] < DEEP[now.screen]; now.screen = name; box.dataset.now = name;
  if (name === 'ready') become(true);
  rails.go(scene(), DEEP[name], fast); say(back ? 'top' : 'bottom');
  for (const [set, ids] of Object.entries(sets)) for (const id of ids) cover(id, id !== now.open[set], fast);
}
function slideTo(set, id) { now.open[set] = id; rails.go(scene(), DEEP[now.screen]); for (const x of sets[set]) cover(x, x !== id); }
const W = () => box.clientWidth;
function progress(v) { // the work is the door: its edge is how far it is
  now.at = v; const s = scene(); for (const id of ['photo', 'line', 'number']) { rails.draw($(id), s[id].at); rails.at.set(id, s[id].at); } $('number').querySelector('span').textContent = Math.round(v * 100); $('number').classList.toggle('on', v > .55);
}
function work() {
  now.at = 0; $('number').querySelector('span').textContent = 0; show('working');
  move('work', [0], [1], ([v]) => { if (v > 0) progress(v); }, { delay: 1050, time: 2300, line: true, end: () => { if (now.screen === 'working') { now.at = 1; now.cmp = .78; show('result'); } } });
}
function compare(x) { now.cmp = Math.min(.94, Math.max(.06, x)); const s = scene(); for (const id of ['photo', 'line', 'grip']) { stop(id); rails.draw($(id), s[id].at); rails.at.set(id, s[id].at); } }
export const press = {
  strip: id => slideTo(now.screen, id), into: () => { now.open.converter = 'pictures'; show('converter'); }, file: () => { now.want = 'JPEG'; show('ready'); }, want: x => { now.want = x; become(); say(); }, work, halt: () => { stop('work'); show('ready'); },
  back: () => { stop('work'); show(now.screen === 'converter' ? 'home' : 'converter'); }, again: () => { stop('work'); show('converter'); }, save: () => { plate($('main'), `<span>Saved</span>${sign('tick')}`, 'bottom'); },
};
box.addEventListener('click', e => {
  const t = e.target.closest('[data-do]'); if (!t) return;
  const [what, x] = t.dataset.do.split(' ');
  if (what === 'main') ({ home: press.into, converter: press.file, ready: press.work, result: press.save })[now.screen]?.(); else press[what]?.(x);
});
const range = document.getElementById('cmp'); range.addEventListener('input', () => compare(range.value / 100));
addEventListener('resize', () => { size(); show(now.screen, true); });
box.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.do === 'main') e.target.click(); });
const size = () => { box.style.setProperty('--w', `${box.clientWidth}px`); box.style.setProperty('--full', `${box.clientWidth}px`); box.style.setProperty('--tall', `${box.clientHeight - HEAD - ROW - NOTE}px`); };
size(); show('home', true);
Object.assign(globalThis, { walk: { press, compare, busy, now } }); // for the film and the checks
