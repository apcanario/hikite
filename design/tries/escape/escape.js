// escape in hikite, a drawing to press. Nothing sounds, nothing is saved. The texts, the moods, the breath patterns and the choices are those of esc (apcanario/esc, version 0.29).
// The state stands on .esc as attributes; the CSS moves the blocks. The words that change are plates (../motion/slide.js).
import { move, plate, still } from '../motion/slide.js';
import { NAMES, SCENES, STILL } from '../../../kit/scenes/index.js';
import { LANES } from '../../../create/escape/lanes.js';

const $ = s => document.querySelector(s), app = $('.esc'), root = document.documentElement, wide = matchMedia('(min-width: 900px)');
const el = (tag, cls, html = '', more = {}) => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; if (tag === 'button') e.type = 'button'; for (const [k, v] of Object.entries(more)) e.setAttribute(k, v); return e; };
// rate: notes a second at the usual pace (SPEC §15 of esc)
const MOODS = {
  calm: { name: 'Calm', title: 'Slow water', scale: 'D Kurd · natural minor', scene: 'tide', colour: 'lagoon', ding: 'D', rate: 2.5 }, relax: { name: 'Relax', title: 'Low tide', scale: 'D Celtic · minor, six notes', scene: 'rings', colour: 'reef', ding: 'D', rate: 3.3 },
  happy: { name: 'Happy', title: 'First light', scale: 'D SaBye · major', scene: 'light', colour: 'sunset', ding: 'D', rate: 5 }, energy: { name: 'Energy', title: 'Desert wind', scale: 'D Hijaz · Middle Eastern', scene: 'wind', colour: 'dusk', ding: 'D', rate: 6.2 },
  mystic: { name: 'Mystic', title: 'Quiet dawn', scale: 'D Akebono · Japanese, five notes', scene: 'ink', colour: 'aurora', ding: 'D', rate: 1.8 }, sleep: { name: 'Sleep', title: 'Night swell', scale: 'F Low Pygmy · five notes', scene: 'drift', colour: 'night', ding: 'F', rate: .7 },
};
// the notes of each scale (engine/pan.js of esc), for a screen reader: "A 3"
const TONES = { calm: [50, 57, 58, 60, 62, 64, 65, 67, 69], relax: [50, 57, 60, 62, 64, 65, 67, 69, 72], happy: [50, 55, 57, 59, 61, 62, 64, 66, 69], energy: [50, 57, 60, 62, 63, 66, 67, 69, 72], mystic: [50, 57, 58, 62, 64, 65, 69, 70, 74], sleep: [53, 55, 56, 60, 63, 65, 67, 68, 72] };
for (const [k, [low, ...notes]] of Object.entries(TONES)) Object.assign(MOODS[k], { low, notes });
const spoken = n => `${['C', 'C sharp', 'D', 'E flat', 'E', 'F', 'F sharp', 'G', 'A flat', 'A', 'B flat', 'B'][n % 12]} ${Math.floor(n / 12) - 1}`;
const NEEDS = {
  panic: { name: 'Panic', line: 'Small, slow breaths through the nose. No deep breath.', min: 5, phases: [['in', 3, 'small in'], ['out', 5, 'slow out']] }, calm: { name: 'Calm down', line: 'Two breaths in, one long breath out.', min: 5, phases: [['in', 2.5, 'in'], ['in', 1, 'a little more'], ['out', 6.5, 'long out']] },
  unwind: { name: 'Unwind', line: 'In for 4, out for 6. Slow and even.', min: 5, phases: [['in', 4, 'in'], ['out', 6, 'out']] }, sleep: { name: 'Sleep', line: 'Long, slow out. The sound fades.', min: 10, phases: [['in', 4, 'in'], ['out', 6, 'out']] },
};
// the colours of the pictures, and of them alone: the name, the colours of esc (engine/theme.js), then the ground, a deep tone of the scheme, and the strong colour
const PALETTES = {
  mood: ['Mood'], lagoon: ['Lagoon', ['#2a7fd0', '#19b3b0', '#35c48e'], '#0b3558', '#6df0b8'], sunset: ['Sunset', ['#6a2c91', '#e8457a', '#ff9a4a'], '#34124a', '#ffb04a'], reef: ['Reef', ['#2f6fe0', '#27c4c9', '#f07fb0'], '#12305f', '#ff9e80'], aurora: ['Aurora', ['#1f9c8f', '#5ad17a', '#8a5fd6'], '#0c3b40', '#b796ff'], dusk: ['Dusk', ['#5a4fa6', '#9c5596', '#cc7866'], '#2a2552', '#f29a7e'],
  deep: ['Deep sea', ['#1b4a9c', '#1a68a6', '#14808e'], '#0a2247', '#3fc4d4'], forest: ['Forest', ['#2c7a56', '#3c955c', '#78a64c'], '#12382a', '#b5dc72'], sand: ['Sand', ['#b08254', '#c29c68', '#8aa886'], '#4a3524', '#a9cfa4'], night: ['Night', ['#3a4664', '#2f5260', '#39504a'], '#131a2b', '#8fa3cf'], hikite: ['hikite'],
};
const AQUA = ['Panic', ['#1b6fa8', '#19a3b8', '#4fcbea'], '#083a52', '#8ff0ee']; // Panic has its own, whatever is chosen: aqua and blue, with no black, yellow or red
const SETS = [
  ['colour', 'colour', Object.fromEntries(Object.entries(PALETTES).map(([k, p]) => [k, p[0]]))], ['scene', 'scene', { mood: 'Mood', ...NAMES }], ['pad', 'pad', { circle: 'Tap', slide: 'Slide' }], ['haptics', 'haptics', { off: 'Off', light: 'Light', full: 'Full' }],
  ['end', 'stop after', { 0: 'Off', 10: '10 min', 20: '20 min', 30: '30 min', 60: '60 min' }], ['start', 'play starts', { sound: 'Sound', breathe: '+ Breathe', see: '+ See' }], ['motion', 'motion', { normal: 'Normal', low: 'Low' }], ['autohide', 'auto-hide in See', { on: 'On, 5 s', off: 'Off' }],
];
const S = { mood: 'calm', mode: 'listen', playing: false, need: null, done: false, see: false, hush: false, side: null, bg: .7, rate: .3, amb: new Set(['rain', 'waves']), colour: 'mood', scene: 'mood', pad: 'circle', haptics: 'full', end: '0', start: 'sound', motion: 'normal', autohide: 'on' };
const asked = new URLSearchParams(location.search).get('theme'); // ?theme=light or dark, to look at one of the two
if (asked) root.dataset.theme = asked;
const tint = new URLSearchParams(location.search).get('colour'); if (PALETTES[tint]) S.colour = tint; // ?colour=reef, for the pictures
const seen = new URLSearchParams(location.search).get('scene'); if (SCENES[seen]) S.scene = seen; // ?scene=wave, the same

// ---- the parts that are many ----
const cells = (box, list, name) => { for (const [v, html, cls = ''] of list) box.append(el('button', `key cell ${cls}`, html, { role: 'radio', 'data-pick': name, value: v })); };
cells($('.moods'), Object.entries(MOODS).map(([k, m]) => [k, `${m.name}<small>${m.title}</small>`]), 'mood');
cells($('.modes'), [['listen', 'Listen'], ['play', 'Play'], ['breathe', 'Breathe']], 'mode');
const pan = $('.pan'), bands = $('.bands');
for (let i = -1; i < 8; i++) { const b = el('button', i < 0 ? 'tone ding' : 'tone', i < 0 ? '<span class="d"></span><i class="hit"><span class="d"></span></i>' : '<i class="hit"></i>', { 'data-n': i }); if (i >= 0) b.style.setProperty('--turn', (Math.floor(i / 2) + .5) / 8 * (i % 2 ? 1 : -1)); pan.append(b); }
for (let i = 7; i >= -1; i--) { const b = el('button', 'band', i < 0 ? '<span class="d"></span><i class="hit"><span class="d"></span></i>' : '<i class="hit"></i>', { 'data-n': i }); b.style.setProperty('--i', 7 - i); bands.append(b); }
Object.entries(NEEDS).forEach(([k, n], i) => { const b = el('button', 'key need', `<b>${n.name}</b><em>${n.min} min</em><small>${n.line}</small>`, { 'data-need': k }); b.style.setProperty('--i', i); $('.needs').append(b); });
for (const k of Object.keys(LANES)) $('.lanes6').append(el('button', 'lane6', `<span>${k[0].toUpperCase() + k.slice(1)}</span><span class="hole"><canvas></canvas><i><span class="pull" data-small aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></span></i></span>`, { 'data-amb': k }));
for (const [key, name, list] of SETS) {
  const s = el('div', 'set'), n = Object.keys(list).length, g = el('div', 'grid6'); s.dataset.set = key;
  s.append(el('button', 'key', `<span>${name}</span><output></output>`, { 'aria-expanded': 'false' })); const o = el('div', 'opts', '<div></div>'); o.firstChild.append(g); g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', name);
  const size = i => key === 'colour' ? (i === 0 ? 'w6' : i > n - 2 ? 'w6' : '') : n === 2 || n === 5 && i > 2 ? 'w3' : key === 'scene' ? (i === 0 ? 'w6' : i > n - 3 ? 'w3' : '') : '';
  const strip = v => `<span class="swatch">${(v === 'hikite' ? ['var(--ink)', 'var(--soft)', 'var(--sun)'] : v === 'mood' ? Object.values(MOODS).map(m => PALETTES[m.colour][1][1]) : [PALETTES[v][2], ...PALETTES[v][1], PALETTES[v][3]]).map(x => `<i style="background:${x}"></i>`).join('')}</span>`;
  cells(g, Object.entries(list).sort(key === 'end' ? (a, b) => a[0] - b[0] : () => 0).map(([v, t], i) => [v, (key === 'colour' ? strip(v) : '') + t, size(i)]), key); s.append(o); $('.sets').append(s);
}

// ---- what one sees follows from the state ----
const words = { bg: v => v === 0 ? 'off' : v < .35 ? 'faint' : v < .6 ? 'soft' : v < .85 ? 'present' : 'full', rate: v => v < .2 ? 'still' : v < .45 ? 'unhurried' : v < .7 ? 'moving' : 'restless' };
const flag = (name, on) => app.toggleAttribute(`data-${name}`, !!on), say = (e, name, v) => { if (e.getAttribute(name) !== String(v)) e.setAttribute(name, v); };
let dark = null, stood = null;
// a phone: the moods stand in one row. The edge cuts the last one through its word, so that one sees that there is more; the chosen one comes to the middle
function row() {
  const box = $('.moods'), all = [...box.children], w = box.clientWidth; if (wide.matches) { stood = null; return; } const key = w + S.mood; if (key === stood || !w) return; const first = stood === null; stood = key;
  box.style.setProperty('--room', '0px'); const own = all.map(b => { const r = document.createRange(); r.selectNodeContents(b.firstChild); return r.getBoundingClientRect().width + 1; }); let best = 20, miss = 9;
  if (own.reduce((a, x) => a + x + 28, 0) > w) for (let p = 14; p <= 28; p += .5) { let x = 0; for (const o of own) { const cut = (w - x - p) / o; if (cut > -.6 && cut < 1.6) { const m = Math.abs(cut - .5) + Math.abs(p - 19) * .012; if (m < miss) { miss = m; best = p; } } x += o + 2 * p; } }
  box.style.setProperty('--room', `${best}px`); const b = box.querySelector('[aria-checked="true"]'); box.scrollTo({ left: b.offsetLeft - (w - b.offsetWidth) / 2, behavior: first || still.matches ? 'instant' : 'smooth' });
}
function render() {
  const m = MOODS[S.mood], run = S.mode === 'breathe' && S.need;
  flag('playing', S.playing); flag('live', S.playing && S.mode !== 'play' || S.see); flag('hush', S.hush); flag('see', S.see); flag('panic', run && S.need === 'panic'); flag('done', run && S.done); S.side ? app.dataset.side = S.side : delete app.dataset.side;
  app.dataset.show = [S.pad === 'slide' && S.mode !== 'breathe' && 'bands', S.mode === 'breathe' && 'needs', run && 'run'].filter(Boolean).join(' ');
  plate($('.title'), run ? `<h1>${NEEDS[S.need].name}</h1><small>${m.scale}</small>` : S.mode === 'breathe' ? '<h1 class="ask">What do you need?</h1>' : `<h1>${m.title}</h1><small>${m.scale}</small>`, 'right');
  for (const s of document.querySelectorAll('.d')) s.closest('.hit') ? s.textContent = m.ding : plate(s, m.ding, 'right');
  for (const b of document.querySelectorAll('[data-n]')) say(b, 'aria-label', spoken(+b.dataset.n < 0 ? m.low : m.notes[b.dataset.n]));
  for (const b of document.querySelectorAll('[data-pick]')) { const on = String(S[b.dataset.pick]) === b.value; say(b, 'aria-checked', on); say(b, 'tabindex', on ? 0 : -1); }
  for (const b of document.querySelectorAll('[data-amb]')) { const on = S.amb.has(b.dataset.amb); say(b, 'aria-pressed', on); say(b.querySelector('.pull'), 'data-way', on ? 'left' : 'right'); } // the way it slides next
  say($('.slot'), 'data-way', S.hush || S.see && !wide.matches ? 'right' : 'left'); $('.slot').inert = wide.matches || !S.see || !!S.side;
  for (const s of document.querySelectorAll('.set')) s.querySelector('output').textContent = SETS.find(x => x[0] === s.dataset.set)[2][S[s.dataset.set]];
  for (const l of document.querySelectorAll('.line')) { const k = l.dataset.of, w = words[k](S[k]); l.style.setProperty('--at', S[k]); plate(l.querySelector('.now'), w, 'bottom'); say(l.querySelector('input'), 'aria-valuetext', w); }
  say($('.see'), 'aria-pressed', S.see); say($('.see'), 'aria-label', S.see && !wide.matches ? 'Back to the handpan' : 'See'); say($('.go'), 'aria-label', S.playing ? 'Pause' : 'Start'); for (const b of document.querySelectorAll('[data-open]')) say(b, 'aria-expanded', S.side === b.dataset.open); $('.wake').hidden = !S.hush;
  // what lies under something takes no key
  const under = S.side && !wide.matches; for (const s of ['.moods', '.modes']) $(s).inert = !!under; $('.door').inert = !!under || S.see && !wide.matches; $('.breath').inert = !!under || !run; $('.round').inert = S.done; pan.inert = S.mode === 'breathe' || S.pad === 'slide'; bands.inert = S.mode === 'breathe'; $('.needs').inert = !!run; $('.side.sounds').inert = wide.matches && S.side === 'settings';
  // Sleep is dark, whatever the device says, as the Night of esc
  const night = S.mood === 'sleep' || run && S.need === 'sleep', want = night ? 'dark' : ''; // on .esc alone: create keeps the light of the device
  row();
  if (want !== dark) { const first = dark === null; dark = want; const put = () => { app.style.colorScheme = want; tones(); shownLook ??= look; if (look.id === shownLook.id) shownLook = look; }; if (first || app.inert || still.matches || !document.startViewTransition || getComputedStyle(app).colorScheme === want) put(); else document.startViewTransition(put); }
}

// ---- time: the breath, the notes of escape itself ----
let run0 = 0, clockT = 0, sceneT = 0, last = performance.now(), due = 0, seed = 1; const rnd = () => { const x = Math.sin(seed++ * 91.7) * 43758.5; return x - Math.floor(x); };
const phases = () => S.mode === 'breathe' && S.need ? NEEDS[S.need].phases : NEEDS.unwind.phases;
function breathAt(t) { const ps = phases(), whole = ps.reduce((a, p) => a + p[1], 0), ins = ps.filter(p => p[0] === 'in').reduce((a, p) => a + p[1], 0); let x = t % whole, at = 0; const size = x < ins ? x / ins : 1 - (x - ins) / (whole - ins); for (const p of ps) { if (x < at + p[1]) return { word: p[2], size }; at += p[1]; } return { word: ps[0][2], size }; }
let taps = 0; const heard = []; // the last notes, for the scene
function light(n, hand) {
  taps++; if (!quiet()) heard.push({ n, t: STILL + sceneT }); if (heard.length > 10) heard.shift();
  for (const box of [pan, bands]) { const i = box.querySelector(`[data-n="${n}"] .hit`); i.style.setProperty('--hitc', hand ? 'var(--sun)' : 'color-mix(in srgb, var(--rule) 58%, var(--field))'); i.toggleAttribute('data-hand', hand);
    i.getAnimations().forEach(a => a.cancel()); if (still.matches) { i.animate([{ clipPath: 'none' }, { clipPath: 'none' }], 500); continue; } i.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)', offset: .11, easing: 'linear' }, { clipPath: 'inset(0 0 0 0)', offset: .2 }, { clipPath: 'inset(100% 0 0 0)' }], { duration: n < 0 ? 1500 : 1150, easing: 'linear' }); }
}
function notes(now) {
  if (!S.playing || app.inert || S.mode === 'play' || now < due) return; const r = MOODS[S.mood].rate * (.7 + S.rate); due = now + 1000 / r * (.6 + .8 * rnd());
  light(rnd() < .16 ? -1 : Math.floor(rnd() * 8), false);
}
// ---- the pictures ----
const canvas = $('.scene'), g = canvas.getContext('2d'); let big, sun, base, change = null, shown = 'tide', held = ''; const quiet = () => S.motion === 'low' || still.matches; // less motion: the pictures stand still, only the breath goes on
const probe = v => { const e = el('i', ''); e.style.cssText = `position:absolute;color:${v}`; app.append(e); const c = getComputedStyle(e).color; e.remove(); return c.match(/[\d.]+/g).slice(0, 3).map(Number); };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k), css = c => `rgb(${c.map(Math.round).join(' ')})`;
let look = {}; // the look of the scene: the ground, four steps of tone and the strong colour. The small pictures of the sounds stay in the look of hikite
function tones() {
  const B = probe('var(--big)'), I = probe('var(--ink)'), Y = probe('var(--sun)'); big = css(B); const light = B[0] > 128, id = S.colour === 'mood' ? MOODS[S.mood].colour : S.colour, p = S.need === 'panic' ? AQUA : PALETTES[id];
  base = { T: (light ? [.07, .2, .42, .68] : [.1, .22, .42, .7]).map(k => css(mix(B, I, k))), sun: css(Y) }; if (!p[1]) { look = { id, big, ...base }; return; }
  const G = hex(p[2]), c = p[1].map(hex), white = [255, 255, 255]; look = { id: p[0], big: css(G), T: [css(mix(G, c[0], .3)), css(mix(G, mix(c[0], white, .12), .62)), css(mix(G, mix(c[1], white, .1), .8)), css(mix(c[1], white, .42))], sun: p[3] };
}
function fit() { const k = Math.min(2, devicePixelRatio || 1); for (const c of [canvas, ...document.querySelectorAll('.hole canvas')]) { const w = Math.round(c.clientWidth * k), h = Math.round(c.clientHeight * k); if (w && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; } } }
// on a desktop only the opening of the door is drawn while it stands; while a scene slides over another one, each only where it is seen
function draw(name, look, from = 0, to = canvas.clientHeight) {
  const w = canvas.clientWidth, h = canvas.clientHeight, k = canvas.width / w, part = { x: 0, y: from, w, h: to - from }; if (part.h <= 0) return;
  if (wide.matches && !S.hush && performance.now() - moved > 900) { const r = $('.see').getBoundingClientRect(); part.x = r.left - 1; part.w = r.width + 2; }
  const calm = quiet(), size = calm ? .5 : breathAt(clockT).size, key = [name, w, h, k, part.x, part.w, look.id, look.big, look.T, look.sun, sceneT, size, calm, calm ? 0 : taps].join(); if (!change && key === held) return; held = change ? '' : key; // a picture that stands still is drawn one time
  g.save(); g.setTransform(k, 0, 0, k, 0, 0); g.beginPath(); g.rect(part.x, part.y, part.w, part.h); g.clip(); SCENES[name](g, { w, h, t: STILL + sceneT, size, notes: calm ? [] : heard, part, ...look }); g.restore();
}
const sceneNow = () => S.scene === 'mood' ? MOODS[S.mood].scene : S.scene;
// another scene, or other colours, slide over the old picture, from the foot
let shownLook = null;
function newScene() { const to = sceneNow(); if (to === shown && look.id === shownLook.id) { shownLook = look; return; } const from = shown, old = shownLook; shown = to; shownLook = look; change = { from, old, at: 0 }; move('scene', [0], [1], ([v]) => { if (change) change.at = v; }, { time: 900, end: () => { change = null; } }); }
function frame(now) {
  if (now - last < 30) { requestAnimationFrame(frame); return; } // 30 pictures a second, as esc
  const dt = Math.min(.1, (now - last) / 1000); last = now; const live = app.hasAttribute('data-live');
  if (S.playing && !app.inert) { clockT += dt; if (!quiet()) sceneT += dt; } notes(now); fit();
  if (live || change || !wide.matches && !app.inert || performance.now() - leftAt < 900) {
    if (change) { const k = canvas.width / canvas.clientWidth, y = Math.round(canvas.height * (1 - change.at)); draw(change.from, change.old, 0, y / k); draw(shown, shownLook, y / k); g.fillStyle = shownLook.T[3]; g.fillRect(0, y, canvas.width, Math.ceil(k)); } else draw(shown, shownLook);
  }
  if (wide.matches || S.side === 'sounds') for (const b of document.querySelectorAll('[data-amb]')) { const c = b.querySelector('canvas'), x = c.getContext('2d'), k = c.width / (c.clientWidth || 1); if (!c.width) continue; x.setTransform(k, 0, 0, k, 0, 0); x.fillStyle = big; x.fillRect(0, 0, c.clientWidth, c.clientHeight); LANES[b.dataset.amb](x, { w: c.clientWidth, h: c.clientHeight, t: 20 + sceneT, much: S.bg, big, ...base }); }
  if (S.mode === 'breathe' && S.need && !S.done) {
    const t = clockT - run0, b = breathAt(t), rest = NEEDS[S.need].min * 60 - t; $('.level').style.setProperty('--size', b.size.toFixed(4)); if ($('.said').textContent !== b.word) $('.said').textContent = b.word;
    const s = Math.max(0, Math.ceil(rest)), text = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} left`; if ($('.left').textContent !== text) $('.left').textContent = text; if (rest <= 0) { S.done = true; if (S.need === 'sleep') S.playing = false; render(); }
  }
  requestAnimationFrame(frame);
}
// ---- presses ----
let leftAt = 0, moved = 0, idle = 0;
const wait = () => { clearTimeout(idle); if (S.see && !S.hush && S.autohide === 'on' && !S.side) idle = setTimeout(() => { moved = performance.now(); S.hush = true; render(); }, 5000); };
function set(change) { const was = app.hasAttribute('data-live'); if ('hush' in change && change.hush !== S.hush || 'see' in change && change.see !== S.see) moved = performance.now(); Object.assign(S, change); if ('colour' in change || 'mood' in change || 'need' in change) tones(); render(); newScene(); if (was && !app.hasAttribute('data-live')) leftAt = performance.now(); wait(); }
const buzz = ms => { if (S.haptics !== 'off') navigator.vibrate?.(S.haptics === 'light' ? ms / 2 : ms); };
function start(on) { if (on && S.start !== 'sound' && !S.playing) set({ playing: true, mode: 'breathe', ...(S.start === 'see' ? { see: true, hush: true } : {}) }); else set({ playing: on }); buzz(20); }
function need(id) { run0 = clockT; $('.level').style.setProperty('--size', 0); set({ need: id, done: false, playing: true }); }
const focus = s => $(s).focus({ preventScroll: true });
app.addEventListener('click', e => {
  const b = e.target.closest('button, a'); if (!b) { if (S.see && !S.hush && !e.target.closest('.side, .pan')) set({ hush: true }); return; }
  const d = b.dataset; if (!b.matches('.tone, .band')) buzz(10);
  if (d.pick) { const v = b.value; set(d.pick === 'mode' ? { mode: v, need: null, done: false, ...(v === 'play' || !wide.matches ? { see: false } : {}) } : { [d.pick]: v }); }
  else if (d.open) { const to = S.side === d.open ? null : d.open; set({ side: to }); if (to) $(`.side.${to} .done`).focus({ preventScroll: true }); }
  else if (b.matches('.done')) { const from = S.side; set({ side: null }); $(`[data-open="${from}"]`)?.focus({ preventScroll: true }); }
  else if (b.matches('.go')) start(!S.playing);
  else if (d.need) { need(d.need); focus('.round'); }
  else if (b.matches('.again')) { need(S.need); focus('.round'); }
  else if (b.matches('.round')) { const was = S.need; set({ need: null }); focus(`[data-need="${was}"]`); }
  else if (b.matches('.slot')) { set({ see: false, hush: false }); focus('.see'); }
  else if (b.matches('.see, .wake') && performance.now() - moved < 350) return; // the second tap of a quick double tap is for nothing, as in esc
  else if (b.matches('.see')) { if (wide.matches) set(S.see ? { see: false } : { see: true, hush: true }); else set({ see: !S.see, side: null }); if (S.hush) focus('.wake'); /* on a phone the controls stay at first, and go after 5 s or with a touch */ }
  else if (b.matches('.wake')) { set({ hush: false }); $('.see').focus({ preventScroll: true }); }
  else if (d.amb) { S.amb.has(d.amb) ? S.amb.delete(d.amb) : S.amb.add(d.amb); render(); }
  else if (b.matches('.next')) { due = 0; seed += 7; b.querySelector('.sign').animate?.(still.matches ? [] : [{ transform: 'none' }, { transform: 'translateX(120%)', offset: .5 }, { transform: 'translateX(-240%)', offset: .5 }, { transform: 'none' }], { duration: 520, easing: 'ease-in-out' }); }
  else if (b.parentElement.matches('.set')) { const on = !b.parentElement.hasAttribute('data-on'); for (const s of document.querySelectorAll('.set')) { const me = on && s === b.parentElement; s.toggleAttribute('data-on', me); s.firstChild.setAttribute('aria-expanded', me); } }
  else if (b.matches('.back')) { e.preventDefault(); home(true); }
});
for (const i of document.querySelectorAll('.line input')) i.addEventListener('input', () => { S[i.id] = i.value / 100; render(); wait(); });
addEventListener('pointerdown', wait); addEventListener('keydown', e => {
  wait(); if (e.key === 'Escape') { if (S.hush) set({ hush: false }); else if (S.side) $(`.side.${S.side} .done`).click(); return; }
  const r = e.target.closest?.('[role="radio"]'), step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (r && step) { e.preventDefault(); const all = [...r.parentElement.querySelectorAll('[role="radio"]')], n = all[(all.indexOf(r) + step + all.length) % all.length]; n.click(); n.focus(); }
});
// the handpan: a finger that comes down plays, and one that slides plays the next field too
const fingers = new Map(); const toneAt = e => document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-n]'); const play = t => { light(+t.dataset.n, true); buzz(t.dataset.n < 0 ? 22 : 12); };
for (const box of [pan, bands]) {
  box.addEventListener('pointerdown', e => { if (e.button) return; const t = toneAt(e); fingers.set(e.pointerId, t); e.target.releasePointerCapture?.(e.pointerId); if (t) play(t); });
  box.addEventListener('pointermove', e => { if (!fingers.has(e.pointerId)) return; const t = toneAt(e); if (t !== fingers.get(e.pointerId)) { fingers.set(e.pointerId, t); if (t) play(t); } });
  box.addEventListener('click', e => { const t = e.target.closest('[data-n]'); if (t && !e.detail) play(t); }); // keys and a screen reader
}
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => fingers.delete(e.pointerId));
// back to create: escape leaves as it is, to the right, and is put back when nobody sees it, and create lies there. The sound stops. A press on escape brings it in again
const reset = () => { clearTimeout(home.t); home.t = 0; set({ playing: false, side: null, see: false, hush: false, need: null, done: false, mode: 'listen' }); };
function home(away, now) {
  if (!away && home.t) reset(); // in again before it was put back
  if (now) app.style.transition = 'none'; clearTimeout(home.t); if (!away) app.removeAttribute('data-rest'); void app.offsetWidth; app.toggleAttribute('data-away', away); app.inert = away; $('#create').inert = !away; if (!now) (away ? $('#create .app[data-to-escape]') : $('.go')).focus({ preventScroll: true });
  if (away) home.t = setTimeout(() => { app.setAttribute('data-rest', ''); reset(); }, now ? 0 : 720);
  if (now) requestAnimationFrame(() => { app.style.transition = ''; }); if (!now) try { history.replaceState(null, '', `${location.pathname}${location.search}#${away ? 'create' : 'first'}`); } catch { /* a page inside another one has no address */ }
}
$('#create').addEventListener('click', e => { if (e.target.closest('[data-to-escape]')) { e.preventDefault(); home(false); } else if (e.target.closest('[href="#create"]')) e.preventDefault(); });

// ---- each screen has an address, for the pictures and the list in README.md ----
const [at, more] = location.hash.slice(1).split(':'), SHOW = { playing: { playing: true }, mood: { playing: true, mood: 'happy' }, play: { playing: true, mode: 'play' }, slide: { playing: true, mode: 'play', pad: 'slide' }, breathe: { playing: true, mode: 'breathe' }, sounds: { playing: true, side: 'sounds' }, settings: { playing: true, side: 'settings' }, see: { playing: true, see: true, hush: true }, open: { playing: true, see: true }, end: { mode: 'breathe', need: 'unwind', done: true, playing: true } };
if (MOODS[more]) S.mood = more; if (SHOW[at]) Object.assign(S, SHOW[at]); shown = sceneNow(); tones(); shownLook = look; render(); if (new URLSearchParams(location.search).has('look')) window.lookOfScene = look; // for check/scene-films.mjs
 if (NEEDS[at]) { S.mode = 'breathe'; need(at); if (more === 'see') set({ see: true, hush: true }); }
home(at === 'create', true);
if (at === 'settings' && more) document.querySelector(`[data-set="${more}"] > button`)?.click();
addEventListener('resize', row); wide.addEventListener('change', () => { if (wide.matches && S.side === 'sounds') S.side = null; render(); wait(); }); addEventListener('hashchange', () => location.reload()); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { tones(); newScene(); }); requestAnimationFrame(frame);
