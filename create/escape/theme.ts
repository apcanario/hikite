// escape: the app esc with the theme of hikite. What a theme can say stands in engine/look.js of esc; the look is style.css beside this file. No sound, no breath and no setting is made here: those are of the app, and stand once.
import { keep, offline } from '../../kit/offline.ts';
import { LANES } from './lanes.js';
import { MORE, drawings, lookOf, plain, strip, type Look, type Palette } from './scene.ts';

type State = { mood: string; mode: string; layout: string; playing: boolean; need: string | null; done: boolean; see: boolean; hush: boolean };
type App = {
  S: State; C: { colour: string; bg: number }; MOODS: Record<string, { palette: string; title: string[] }>; PALETTES: Record<string, Palette>;
  slow(): boolean; buzz(kind: string): void; moved(): void; see(on: boolean): void; render(): void; draw(): void; sounds(): void;
};
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!, $$ = (s: string) => [...document.querySelectorAll<HTMLElement>(s)];
const make = (tag: string, cls: string, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const sign = (d: string) => `<svg class="sign" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, BACK = 'M15 5l-7 7 7 7', ON = 'M9 5l7 7-7 7';
const wide = matchMedia('(min-width: 900px) and (min-height: 481px)'), still = matchMedia('(prefers-reduced-motion: reduce)');
const WAY = 'linear(0, .002, .011, .031, .066, .118, .189, .283, .4, .538, .653, .747, .822, .881, .925, .957, .978, .991, .997, 1, 1)'; // the curve of a door
let app: App, look: Look, small: Look, side = false, night: boolean | null = null;

/** New words slide over the old ones as a plate. */
function plate(el: HTMLElement, html: string, first: boolean, from: 'right' | 'bottom') {
  if ((el.lastElementChild as HTMLElement | null)?.dataset.is === html) return;
  const old = [...el.childNodes], p = make('span', 'plate', html);
  p.dataset.is = html;
  el.append(p);
  for (const o of old) if (o instanceof HTMLElement) o.setAttribute('aria-hidden', 'true');
  const away = () => { for (const o of old) o.remove(); };
  if (first || still.matches || !old.length) return away();
  p.animate([{ transform: from === 'right' ? 'translateX(100%)' : 'translateY(100%)' }, { transform: 'none' }], { duration: 520, easing: WAY }).finished.then(away, away);
}
/** A plate goes through the field of a note from the top to the foot, and is gone. Yours is yellow-orange, one of escape is quiet. */
function hit(field: HTMLElement, hand: boolean) {
  const i = field.querySelector<HTMLElement>('.hit')!, ding = +(field as HTMLButtonElement).value < 0;
  i.toggleAttribute('data-hand', hand);
  for (const a of i.getAnimations()) a.cancel();
  if (still.matches) i.animate([{ clipPath: 'none' }, { clipPath: 'none' }], 500);
  else i.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)', offset: .11, easing: 'linear' }, { clipPath: 'inset(0 0 0 0)', offset: .2 }, { clipPath: 'inset(100% 0 0 0)' }], { duration: ding ? 1500 : 1150, easing: 'linear' });
}

/** The six doors of the sounds: open is on, and one sees rain, leaves, birds. They move while it plays, and no frame runs when nobody sees them. */
let clock = 20, before = 0, asked = 0;
function lanes(at: number) {
  asked = 0;
  if (before && at - before < 30) { asked = requestAnimationFrame(lanes); return; }
  clock += before ? Math.min(.1, (at - before) / 1000) : 0; before = at;
  const k = Math.min(2, devicePixelRatio || 1);
  for (const b of $$('#amb button')) {
    const c = b.querySelector('canvas')!, w = c.clientWidth, h = c.clientHeight, g = c.getContext('2d')!;
    if (!w) continue;
    if (c.width !== Math.round(w * k) || c.height !== Math.round(h * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); }
    g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = small.big; g.fillRect(0, 0, w, h);
    LANES[b.dataset.amb as keyof typeof LANES](g, { w, h, t: clock, much: app.C.bg / 100, ...small });
  }
  if (app.S.playing && !app.slow() && seen()) asked = requestAnimationFrame(lanes); else before = 0;
}
const seen = () => (wide.matches || side) && !(app.S.see && app.S.hush) && !document.hidden;

/** On a phone the moods stand in one row. The edge cuts the last one through its word, so that one sees that there is more; the chosen one comes to the middle. */
let stood = '';
function row() {
  const box = $('#moods'), all = [...box.children] as HTMLElement[], w = box.clientWidth, key = `${wide.matches} ${w} ${app.S.mood}`;
  if (key === stood || !w) return;
  const first = !stood; stood = key;
  if (wide.matches) return;
  const own = all.map(b => { const r = document.createRange(); r.selectNodeContents(b.firstChild!); return r.getBoundingClientRect().width + 1; });
  let best = 20, miss = 9;
  if (own.reduce((a, x) => a + x + 28, 0) > w) for (let p = 14; p <= 28; p += .5) { let x = 0; for (const o of own) { const cut = (w - x - p) / o; if (cut > -.6 && cut < 1.6) { const m = Math.abs(cut - .5) + Math.abs(p - 19) * .012; if (m < miss) { miss = m; best = p; } } x += o + 2 * p; } }
  box.style.setProperty('--room', `${best}px`);
  const b = box.querySelector<HTMLElement>('.on')!;
  box.scrollTo({ left: b.offsetLeft - (w - b.offsetWidth) / 2, behavior: first || still.matches ? 'instant' : 'smooth' });
}

/** On a desktop only the opening of the door is drawn while the door stands. */
let moved = -1e9, away = false;
function opening(w: number) {
  if (!wide.matches || away || performance.now() - moved < 900) return { x: 0, w };
  const r = $('#eye').getBoundingClientRect();
  return { x: r.left - 1, w: r.width + 2 };
}
/** The sounds are a door of their own on a phone; on a desktop they are always in sight. */
function open(on: boolean, focus = true) {
  if (on === side) return;
  app.moved(); // the second tap of a double tap is not for what lies there now
  side = on; app.buzz(on ? 'open' : 'close');
  if (on) app.sounds();
  app.render();
  if (focus) $(on ? '[data-slot=sounds] .done' : '.to-sounds').focus({ preventScroll: true });
}
const colour = () => { const { S, C, MOODS, PALETTES } = app; look = lookOf(C.colour === 'mood' ? MOODS[S.mood]!.palette : C.colour, S.mode === 'breathe' && S.need === 'panic', PALETTES); small = plain(); };

let kept = false;
function drawn(S: State) {
  if (S.playing && !kept) { kept = true; keep('first'); } // rain and waves, for a time with no network
  if (wide.matches) side = false;
  if (away !== (S.see && S.hush)) { away = !away; moved = performance.now(); }
  const b = document.body, ask = S.mode === 'breathe', run = ask && !!S.need, bands = S.layout === 'slide' && !ask, under = side, phone = !wide.matches;
  const flag = (name: string, on: boolean) => b.toggleAttribute(`data-${name}`, on), set = (e: Element, name: string, v: string) => { if (e.getAttribute(name) !== v) e.setAttribute(name, v); };
  // Sleep is dark, whatever the device says. At once, and with no slide of one screen over the other: while the browser slides a whole page, it hears no finger
  const dark = S.mood === 'sleep' || run && S.need === 'sleep';
  if (dark !== night) { night = dark; b.style.colorScheme = dark ? 'dark' : ''; }
  colour(); set($('meta[name=theme-color]'), 'content', small.big);
  flag('live', S.playing && S.mode !== 'play' || S.see); flag('side', side); flag('bands', bands); flag('needs', ask); flag('run', run); flag('panic', run && S.need === 'panic'); flag('end', run && S.done);
  for (const x of $$('[data-amb]')) set(x.querySelector('.pull')!, 'data-way', x.classList.contains('on') ? 'left' : 'right');
  for (const x of $$('.hit .d')) x.textContent = ($('#ding > span').lastElementChild ?? $('#ding > span')).textContent;
  const low = $('#slide [value="-1"] > .d'), word = $('#ding .hit .d').textContent!; if (low.textContent !== word) low.textContent = word;
  // what lies under something takes no key
  const off = (s: string, on: boolean) => { $(s).inert = on; };
  off('#moods', under); off('#mode', under); off('#stage', under || S.see && phone && !run); off('#pan', ask || bands || S.see && phone); off('#slide', !bands || S.see && phone); off('#needs', !ask || run); off('#guide', !run); off('#gring', S.done);
  off('.shut', !phone || !S.see || side); set($('.shut'), 'data-way', S.see && (S.hush || phone) ? 'right' : 'left'); off('[data-slot=sounds]', phone && !side);
  set($('.to-sounds'), 'aria-expanded', String(side));
  row();
  if (seen()) asked ||= requestAnimationFrame(lanes);
}

function start(given: App) {
  app = { ...given, sounds() { given.sounds(); keep('more'); } };
  offline();
  const { MOODS } = app;
  for (const b of $$('#moods button')) b.append(make('small', '', MOODS[b.dataset.mood!]!.title.join(' ')));
  for (const f of $$('#pan [data-el=field], #slide [data-el=field]')) { const low = (f as HTMLButtonElement).value === '-1'; if (low && f.id !== 'ding') f.append(make('span', 'd')); f.append(make('i', 'hit', low ? '<span class="d" aria-hidden="true"></span>' : '')); }
  $$('#needs > *').forEach((b, i) => b.style.setProperty('--i', String(i)));
  // the ring: a level rises and falls in it, under the words
  const words = make('div', 'words'); $('#gword').before(words); words.append($('#gword'), $('#gleft')); $('#gring').append(make('i', 'level'));
  // See: the opening of the door on a desktop, a square with an eye on a phone
  $('#eye').innerHTML = `<i class="leaf"></i><span class="word">See</span><i class="eye"><svg class="sign" viewBox="0 0 24 24" aria-hidden="true"><path d="M1.5 12C4 7.7 7.7 5.5 12 5.5s8 2.2 10.5 6.5C20 16.3 16.3 18.5 12 18.5S4 16.3 1.5 12z"/><circle cx="12" cy="12" r="3"/></svg>${sign(ON)}</i>`;
  $('#menu').innerHTML = sign('M3 6h18M3 12h18M3 18h18');
  $('#next').innerHTML = `<span>next</span>${sign(ON)}`;
  // the sounds: six doors, two lines, next
  const place = $('[data-slot=sounds]'), body = make('div', 'body'), done = make('button', 'done key', '<span>done</span>');
  (done as HTMLButtonElement).type = 'button'; body.append(...place.children); place.append(done, body);
  for (const s of place.querySelectorAll<HTMLElement>('.slider')) { const head = s.previousElementSibling!, line = make('div', 'line'), name = head.querySelector('h3')!; name.firstChild!.textContent = name.firstChild!.textContent!.replace(' · ', ''); s.before(line); line.append(name, s); if (!head.children.length || head.children.length === 1 && head.firstElementChild!.id === 'next') { const next = head.querySelector('#next'); if (next) body.append(next); head.remove(); } }
  for (const b of $$('#amb button')) b.innerHTML = `<span>${b.textContent}</span><span class="hole"><canvas></canvas><i><span class="pull" data-small aria-hidden="true">${sign(BACK)}</span></i></span>`;
  $('.to-sounds').addEventListener('click', () => open(!side)); done.addEventListener('click', () => open(false));
  // the recordings of the other sounds come when a person comes near them
  for (const ev of ['pointerenter', 'focusin'] as const) place.addEventListener(ev, () => app.sounds(), { once: true });
  addEventListener('keydown', e => { if (e.key === 'Escape' && side && !document.body.classList.contains('sheet')) open(false); }, true); // before the app hears it and closes the settings
  $('.shut').addEventListener('click', () => { app.moved(); app.see(false); $('#eye').focus({ preventScroll: true }); });
  // a mode, also the one that is chosen, brings the handpan back on a phone
  $('#mode').addEventListener('click', () => { if (app.S.see && !wide.matches) app.see(false); });
  // the pull is there when all controls are gone too: a touch on it is for it, and not only for the controls (lib/hidden-controls.js hears the document)
  addEventListener('pointerdown', e => { if (app.S.hush && (e.target as Element).closest?.('.shut')) e.stopImmediatePropagation(); }, true);
  // the controls do not go by themselves while the sounds are open
  addEventListener('partchange', e => { const { by } = (e as CustomEvent).detail; if (e.target === document.body && by === 'time' && side) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  addEventListener('resize', row);
  for (const m of [wide, matchMedia('(prefers-color-scheme: dark)')]) m.addEventListener('change', () => { stood = ''; app.render(); });
  document.addEventListener('visibilitychange', () => { if (seen()) asked ||= requestAnimationFrame(lanes); });
}

export default {
  key: 'hikite.escape', sounds: 'side', rows: true, cards: true, effects: false, play: ['Start', 'Pause'],
  slots: {
    'bar-start': `<a class="back key" href="../create.html" aria-label="Back to create">${sign(BACK)}</a>`,
    'bar-end': '<button type="button" class="key to-sounds" aria-expanded="false">sounds</button>',
    play: `<span class="pause"><span>Pause</span>${sign('M8 4v16M16 4v16')}</span><span class="start"><span>Start</span>${sign('M7 4v16l13-8z')}</span>`,
    opening: `<button type="button" class="shut pull" data-way="left" aria-label="Back to the handpan">${sign(BACK)}</button>`,
  },
  palettes: { hikite: { name: 'hikite', c: ['#53524e', '#aaa8a3', '#ffa41c'], b: ['#19191a', '#000000'] } },
  scenes: MORE,
  // the ground, the lines and the strong colour of each; Mood: the strong ones of the six
  swatch: (id: string, palettes: Record<string, Palette>, moods: App['MOODS']) => `<span class="swatch">${(id === 'hikite' ? ['var(--ink)', 'var(--soft)', 'var(--sun)'] : id === 'mood' ? Object.values(moods).map(m => strip(m.palette, palettes)[2]!) : strip(id, palettes)).map(c => `<i style="background:${c}"></i>`).join('')}</span>`,
  visual: { drawings: drawings(() => look, opening, () => requestAnimationFrame(() => app.draw())), under: [], fade: 0, scale: Math.min(1, 2 / (devicePixelRatio || 1)) },
  shown: (S: State) => { const live = S.playing && S.mode !== 'play' || S.see; return (live || !wide.matches) && (app.slow() ? 'still' : true); },
  stay: () => !wide.matches,
  say: (el: HTMLElement, html: string, first: boolean) => plate(el, html, first, /Word$/.test(el.id) ? 'bottom' : 'right'),
  hit, start, drawn,
};
