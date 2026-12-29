// The walk through all screens, phone and desktop: hikiteOS, converter, editor, create, a letter, groove, and a file that is turned.
import { mount } from '../../../lib/core.js';
import '../../../lib/combobox.js';
import '../../../lib/slider.js';
import { move, stop, still } from './slide.js';
import { floor, picture, run, lay, screen, within, sizes, STEP } from './over.js';
import { take, choose, at, slide } from '../file-first/turn.js';

const wide = () => innerWidth >= 900, S = Object.fromEntries([...floor.children].map(e => [e.dataset.screen, e]));
let now = 'index'; const trail = [];
const all = (el, css) => [...el.querySelectorAll(css)], swap = i => i % 2 ? 'right' : 'left';

/* ---- what slides in on each screen, and from where ---- */
const HEAD = [['header > .back', 'left', { z: 8 }], ['header > b', 'left', { z: 7, wait: 30 }], ['header > :is(.search, .file, .heads)', 'right', { z: 6, wait: 60 }]];
const SIDE = () => wide() ? [['.side', 'right', { z: 6, wait: 40 }]] : [['.side > *, .turn .side > div > *', 'bottom', { z: 4, step: -.7, wait: 120 }]];
const IN = {
  index: () => [['.panel', 'right', { step: 1 }], ...SIDE()], converter: () => [['.panel', 'right', { step: 1 }], ...SIDE()], editor: () => [['.panel', 'right', { step: 1 }], ...SIDE()],
  create: () => [['.app', i => wide() ? ['left', i < 3 ? 'top' : 'bottom', 'right'][i % 3] : swap(i), { step: 1 }], ...SIDE()],
  text: () => [['.paper', 'left', {}], ...SIDE()],
  groove: () => [['.vibe', 'top', { z: 3 }], ['.lane, .cr', swap, { step: 1.2 }], ['.punch button', 'left', { z: 3, step: 1.2 }], ['.secs', 'bottom', { z: 4, wait: 160 }], ...SIDE()],
  turn: () => [...(turn.dataset.now === 'ready' || turn.dataset.now === 'unread' ? [['.sheet', 'left', {}], ['.leaf.r', 'right', { z: 3, wait: 60 }]] : [['.stagebox', 'left', {}]]), ...SIDE()],
};
const list = name => [...HEAD, ...IN[name]()].filter(([, , o]) => !(o.wait < 0)).map(([c, f, o]) => [c, f, { ...o, wait: Math.max(0, o.wait ?? 0) + (o.step < 0 ? STEP * 3 : 0) }]);
export function go(name, change) { const old = S[now]; if (name === now) return; trail.push(now); now = name; screen(old, S[name], list(name), false, () => { change?.(); marks(S[name], true); }); if (name === 'groove') head(); }
export function back() { const to = trail.pop() ?? 'index', was = now; if (to === now) return; stop('work'); now = to; screen(S[was], S[to], list(was), true); }

/* ---- the mark of what is chosen ---- */
function marks(house, fast) {
  for (const box of all(house, '.secs, .parts, .styles, .sounds, .become')) {
    const on = box.querySelector('[aria-checked="true"]'); if (!on || !on.checkVisibility()) continue;
    let slab = box.querySelector('.slab'); const fresh = !slab; if (fresh) { slab = document.createElement('span'); slab.className = 'slab'; box.prepend(slab); }
    const b = box.getBoundingClientRect(), r = on.getBoundingClientRect(), x = r.x - b.x - box.clientLeft + box.scrollLeft, y = r.y - b.y - box.clientTop, to = box.matches('.styles') ? [x, y, 4, r.height] : box.matches('.become') ? [x, y, r.width, r.height] : [x, y + r.height - 3, r.width, 3];
    const from = slab.dataset.spot ? slab.dataset.spot.split(' ').map(Number) : to; slab.dataset.spot = to.join(' ');
    move(slab, fresh || fast ? to : from, to, ([x, y, w, h]) => { slab.style.transform = `translate(${x}px, ${y}px)`; slab.style.width = `${w}px`; slab.style.height = `${h}px`; }, { time: fresh || fast ? 1 : 480 });
  }
}
const pick = b => { for (const x of all(b.parentElement, '[aria-checked]')) x.removeAttribute('aria-checked'); b.setAttribute('aria-checked', 'true'); marks(b.closest('.house')); };

/* ---- doors: one opens, the others close ---- */
function door(panel) {
  const box = panel.parentElement, house = box.closest('.house'), panels = all(box, '.panel'), n = panels.length;
  if (wide()) { // all are open; the chosen one takes room from its neighbours, a second press gives it back
    const again = box.dataset.wide && panel.hasAttribute('data-open'); sizes(panels, () => {
      for (const p of panels) p.toggleAttribute('data-open', p === panel); if (again) { delete box.dataset.wide; return; }
      box.dataset.wide = '1'; const W = box.clientWidth, word = p => { const r = document.createRange(); r.selectNodeContents(p.querySelector('.word')); return r.getBoundingClientRect().width + 48; }; // a neighbour keeps the room of its own name
      box.style.setProperty('--cols', panels.map(p => p === panel ? 'minmax(0, 1fr)' : `${Math.round(Math.min(W / n, Math.max(n > 4 ? 178 : 200, word(p))))}px`).join(' '));
    }); return;
  }
  if (panel.hasAttribute('data-open')) return;
  let strip; within(house, () => { strip = panel.cloneNode(true); panels.forEach(p => p.toggleAttribute('data-open', p === panel)); box.style.setProperty('--open', panels.indexOf(panel)); }, (was, g) => {
    const jobs = [], b = box.getBoundingClientRect();
    if (g) { strip.classList.add('rider'); strip.style.width = `${was.get(panel)[2]}px`; box.append(strip); }
    panels.forEach(p => {
      const w = was.get(p), r = p.getBoundingClientRect(); if (!w) return;
      if (p === panel) { const draw = (x, W, k) => { const X = x - b.x - w[2] * k; strip.style.transform = `translateX(${X}px)`; strip.style.clipPath = `inset(0 0 0 ${w[2] * k}px)`; }; let k = 0, X = w[0]; draw(X, w[2], 0);
        jobs.push({ el: p, at: w, z: 4, with: x => { X = x; draw(X, 0, k); } }, { step: v => { k = v; draw(X, 0, k); }, a: 0, b: 1, time: 600, wait: 40, end: () => strip.remove() });
      } else if (w[2] > r.width + 1) jobs.push({ el: p, at: [Math.abs(w[0] - r.x) < 1 ? r.x - r.width : w[0], r.y, r.width, r.height], z: 2, wait: 120 });
      else jobs.push({ el: p, at: w, z: 3, wait: 60 });
    }); return jobs;
  });
}

/* ---- a letter ---- */
const paper = S.text.querySelector('.paper'), orig = paper.querySelector('.orig'), pull = paper.querySelector('.pull'); let pulled = 0;
function original() { const to = pulled ? 0 : 1, part = wide() ? .5 : .78, from = pulled; pulled = to; pull.setAttribute('aria-expanded', !!to); move('orig', [from], [to], ([v]) => { orig.style.width = `${part * v * 100}%`; pull.style.right = v ? `calc(${part * v * 100}% - ${14 * Math.min(1, v * 4)}px)` : ''; }); }
const plate = (house, css, change, from = 'bottom', wait = 0) => within(house, change, () => all(house, css).filter(e => e.checkVisibility()).map((el, i) => ({ el, from: typeof from === 'function' ? from(i) : from, plate: true, z: 3, wait: wait * i })));
const say = (house, text) => plate(house, '.main', () => { const m = all(house, '.main').find(e => e.checkVisibility()); const s = m.querySelector('span'); s.dataset.was ??= s.textContent; s.textContent = text; });

/* ---- groove ---- */
const jam = S.groove, lanes = jam.querySelector('.lanes'), clips = jam.querySelector('.clips'), punch = jam.querySelector('.punch'), NAMES = ['drums', 'bass', 'synth', 'layer 1', 'layer 2'];
const VIBES = [['deep house', ['shuffle', 'offbeat', 'stabs', 'lead', 'pad']], ['dub techno', ['four', 'sub', 'chord', 'echo', 'air']], ['garage', ['two-step', 'jump', 'organ', 'vocal', 'strings']], ['ambient', ['brush', 'drone', 'bells', 'glass', 'choir']]];
const SOUNDS = [['tight kit', 'dusty kit', 'claps', 'brushes'], ['round', 'sub', 'acid', 'finger'], ['warm stab', 'dub chord', 'pluck', 'soft keys'], ['lead', 'bell', 'voice', 'glass'], ['pad', 'choir', 'strings', 'air']], LEVEL = [[72, 88, 20, 64], [40, 76, 12, 70], [60, 81, 50, 45], [66, 30, 72, 38], [35, 22, 84, 41]];
const first = all(lanes, '.lane .notes').map(e => e.innerHTML), ON = { A: '10001', B: '11111', C: '00111', D: '11001' };
let vibe = 0, section = 'B', open = -1, playing = true, start = 0;
const shift = (html, i) => !vibe ? html : html.replace(/--r:(\d);--x:([\d.]+);--w:([\d.]+)/g, (_, r, x, w) => +w > 50 ? _ : `--r:${(+r + vibe) % 3};--x:${((+x - 2 + vibe * (i % 2 ? 12.5 : 6.25)) % 96 + 2).toFixed(2)};--w:${w}`);
const draw = () => { all(lanes, '.lane .notes').forEach((e, i) => { e.innerHTML = ON[section][i] === '1' ? shift(first[i], i) : ''; }); all(clips, '.cr').forEach((c, i) => all(c, '.notes').forEach(e => { if (e.innerHTML) e.innerHTML = shift(first[i], i); })); all(lanes, '.lane small').forEach((e, i) => { e.textContent = VIBES[vibe][1][i]; }); all(clips, '.nm small').forEach((e, i) => { e.textContent = VIBES[vibe][1][i]; }); jam.querySelector('.vibe .name').textContent = VIBES[vibe][0]; };
function next(by) { const from = by < 0 ? 'left' : 'right'; within(jam, () => { vibe = (vibe + by + VIBES.length) % VIBES.length; draw(); }, () => [{ el: jam.querySelector('.vibe .name'), from, plate: true, z: 3 }, ...lay(jam, [['.lane .notes, .cr .notes:not(:empty)', i => i % 2 ? 'right' : 'left', { plate: true, z: 3, step: wide() ? .25 : .8, wait: 40 }], ['.lane small, .nm small', 'bottom', { plate: true, z: 3, step: .8, wait: 40 }]])]); }
function part(letter) { const was = section; if (letter === was) return; const dir = letter > was ? 'right' : 'left'; if (wide()) { section = letter; const i = 'ABCD'.indexOf(letter), a = 'ABCD'.indexOf(was); move('sec', [a], [i], ([v]) => clips.style.setProperty('--sec', v)); draw(); return; }
  within(jam, () => { section = letter; draw(); }, () => lay(jam, [['.lane .notes', dir, { plate: true, z: 3, step: .8 }]])); }
function lane(i) { // one instrument opens, upwards and downwards over the others
  const shutIt = i === open; open = shutIt ? -1 : i; const least = wide() ? 76 : 50, rows = open < 0 ? '' : NAMES.map((_, k) => k === open ? 'minmax(0, 1fr)' : `${least}px`).join(' ');
  const els = wide() ? [...all(clips, '.cr'), ...all(punch, 'button').slice(0, 5)] : all(lanes, '.lane');
  sizes(els, () => { lanes.toggleAttribute('data-open', open >= 0); lanes.style.gridTemplateRows = rows; clips.style.gridTemplateRows = rows; punch.style.gridTemplateRows = rows && `${rows} 80px`; });
  const tab = all(jam, '.parts button').find(b => b.value === (open < 0 ? 'play' : NAMES[open])); if (tab) pick(tab);
  if (wide()) instrument(shutIt ? 2 : i);
}
let shown = 2;
function instrument(i) { if (i === shown) return; const from = i > shown ? 'bottom' : 'top', box = jam.querySelector('.synth:not([inert])'); shown = i; const old = box.cloneNode(true); // the old face stays below, the new one slides over it
  old.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); Object.assign(old.style, { position: 'absolute', left: 0, right: 0, top: 0, zIndex: 0 }); old.inert = true; box.parentElement.prepend(old);
  box.style.setProperty('--k', getComputedStyle(all(clips, '.cr')[i]).getPropertyValue('--k')); box.querySelector('h2').textContent = NAMES[i]; all(box, '.sounds[data-part] button').forEach((b, k) => { b.textContent = SOUNDS[i][k]; }); all(box, '.sl').forEach((e, k) => { e.querySelector('input').value = LEVEL[i][k]; e.querySelector('output').value = LEVEL[i][k]; });
  const h = box.offsetHeight, s = from === 'bottom' ? 1 : -1; Object.assign(box.style, { position: 'relative', zIndex: 1, background: 'var(--ground)' }); move('synth', [1], [0], ([v]) => { box.style.transform = `translateY(${s * v * h}px)`; box.style.clipPath = s > 0 ? `inset(0 0 ${v * h}px 0)` : `inset(${v * h}px 0 0 0)`; }, { end: () => { old.remove(); for (const p of ['transform', 'clipPath', 'position', 'zIndex', 'background']) box.style[p] = ''; } });
  all(box.parentElement, '.synth[inert]').slice(1).forEach(e => e.remove());
}
function head() { if (still.matches) return; cancelAnimationFrame(head.id); const tick = t => { if (playing) { start ||= t - head.at * 3870; head.at = (t - start) / 3870 % 1; } else start = 0; for (const j of floor.querySelectorAll('.jam')) j.style.setProperty('--t', head.at); if (now === 'groove') head.id = requestAnimationFrame(tick); }; head.id = requestAnimationFrame(tick); }
head.at = .46;

/* ---- a file ---- */
const turn = S.turn; const tall = () => turn.style.setProperty('--tall', `${wide() ? innerHeight - 64 : floor.clientHeight - 56 - 120}px`);
const leaf = v => { turn.querySelector('.leaf.r').style.transform = v ? `translateX(${v * 101}%)` : ''; };
const file = name => go('turn', () => { stop('work'); tall(); take(name); turn.dataset.now = 'ready'; leaf(0); });
function state(to, stage) { // the side changes: the old one goes down, the new one comes up over it; the door itself does the rest
  if (still.matches) { turn.dataset.now = to; leaf(to === 'ready' ? 0 : 1); stage.forEach(j => j.step(j.b)); return; }
  const g = picture(turn, false); turn.style.zIndex = 1; for (const e of all(g, 'header, .stagebox')) e.style.visibility = 'hidden';
  const olds = lay(g, [[wide() ? '.side > div' : '.side > div > *', 'bottom', { step: 0 }]]).map(j => ({ ...j, out: 'bottom', from: null, z: 2 })); for (const j of olds) j.el.dataset.ground = /^rgba\(.*, 0\)$/.test(getComputedStyle(j.el).backgroundColor) ? getComputedStyle(floor).backgroundColor : getComputedStyle(j.el).backgroundColor;
  turn.dataset.now = to; marks(turn, true); const news = lay(turn, [['.side > div > *', 'bottom', { step: .7, wait: 160, z: 4 }]]); for (const j of news) j.el.dataset.ground = /^rgba\(.*, 0\)$/.test(getComputedStyle(j.el).backgroundColor) ? getComputedStyle(floor).backgroundColor : getComputedStyle(j.el).backgroundColor;
  for (const e of [turn, turn.querySelector('.side'), ...all(turn, '.side > div')]) e.classList.add('off'); g.classList.add('off'); for (const e of all(g, '.side, .side > div')) e.classList.add('off');
  run([...olds, ...news, ...stage]);
}
function work() {
  turn.dataset.now = 'working'; const plain = turn.hasAttribute('data-plain'); turn.dataset.now = 'ready';
  state('working', [{ key: 'edge', step: v => turn.style.setProperty('--at', v), a: .5, b: 0 }, { key: 'leaf', step: leaf, a: 0, b: 1 }]); at(0); turn.style.setProperty('--at', .5);
  move('work', [0], [1], ([v]) => { if (v > 0) at(v * 100); }, { delay: 1000, time: 2300, line: true, end: () => { if (now !== 'turn' || turn.dataset.now !== 'working') return; const c = turn.querySelector('#cmp'); state('result', plain ? [] : [{ key: 'edge', step: v => { c.value = v * 100; turn.style.setProperty('--cmp', v); }, a: 1, b: .78 }]); if (!plain) turn.style.setProperty('--cmp', 1); } });
}
const halt = () => { stop('work'); const a = +turn.style.getPropertyValue('--at') || 0; state('ready', [{ key: 'leaf', step: leaf, a: 1, b: 0 }]); leaf(1); };

/* ---- presses ---- */
const LINKS = { 'index.html': 'index', 'converter.html': 'converter', 'editor.html': 'editor', 'create.html': 'create', 'text.html': 'text', 'groove.html': 'groove' };
floor.addEventListener('click', e => {
  const t = e.target.closest('button, a, .cr .nm'); if (!t || t.closest('.ghost')) return; const house = t.closest('.house'), href = t.getAttribute('href') ?? '';
  if (t.matches('a')) e.preventDefault();
  if (t.matches('.back')) return back();
  if (t.matches('.tab')) return door(t.parentElement);
  if (href.includes('file-first/index.html#')) return file(decodeURIComponent(href.split('#')[1]).split('-')[0]);
  const to = LINKS[href.split('/').pop()]; if (to && to !== now) return trail.at(-1) === to ? back() : go(to);
  if (house === S.index && t.matches('.main')) return go('converter');
  if (t.matches('.become button')) { if (t.getAttribute('aria-checked') === 'true') return; return within(turn, () => { for (const b of all(t.parentElement, 'button')) b.setAttribute('aria-checked', b === t); choose(t.value); marks(turn); }, () => lay(turn, [['.leaf .to, .leaf .why, .main', 'bottom', { plate: true, z: 3, step: .5 }]])); }
  if (t.dataset.go === 'working') return work(); if (t.dataset.go === 'ready') return halt(); if (t.dataset.go === 'result') return say(turn, 'Saved');
  if (t === pull) return original();
  if (house === S.text) { if (t.matches('.styles button')) return pick(t); if (t.matches('.main')) return say(house, 'Saved'); if (t.closest('.tools') && t.hasAttribute('aria-label')) return t.setAttribute('aria-pressed', t.getAttribute('aria-pressed') !== 'true'); }
  if (house === jam) {
    if (t.matches('.lane')) return lane(all(lanes, '.lane').indexOf(t)); if (t.matches('.nm')) return lane(all(clips, '.nm').indexOf(t));
    if (t.matches('.secs button')) { pick(t); return part(t.value); }
    if (t.matches('.parts button')) { const i = NAMES.indexOf(t.value); if (i >= 0 && i !== open) return lane(i); if (t.value === 'play' && open >= 0) return lane(open); return pick(t); }
    if (t.closest('.vibe')) return next(t.getAttribute('aria-label').startsWith('Prev') ? -1 : t.getAttribute('aria-label').startsWith('Next') ? 1 : 2);
    if (t.matches('[data-play]')) { playing = !playing; return; } if (t.matches('.sounds[data-part] button')) return pick(t);
    if (t.matches('.main')) return next(1);
    if (t.matches('.clip, .notes, .sounds button, .punch button') && t.hasAttribute('aria-pressed')) t.setAttribute('aria-pressed', t.getAttribute('aria-pressed') !== 'true');
  }
});
turn.querySelector('#cmp').addEventListener('input', slide);
addEventListener('resize', () => { for (const d of floor.querySelectorAll('[data-wide]')) delete d.dataset.wide; tall(); marks(S[now], true); });
mount(document); tall(); take('HEIC'); turn.dataset.now = 'ready';
// #groove or #text: start on that screen
const first_ = location.hash.slice(1); if (S[first_]) { S.index.hidden = true; now = first_; S[now].hidden = false; trail.push('index', ...({ text: ['editor'], groove: ['create'], turn: ['converter'] })[now] ?? []); }
document.fonts.ready.then(() => { marks(S[now], true); if (now === 'groove') head(); document.documentElement.dataset.ready = ''; });
Object.assign(globalThis, { walk: { go, back, now: () => now, ghosts: () => floor.querySelectorAll('.ghost').length, moving: () => floor.querySelectorAll('[data-moves]').length } });
