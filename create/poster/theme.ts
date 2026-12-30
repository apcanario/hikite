// poster: the app rstr with the theme of hikite. What a theme can say stands in src/look.ts of rstr; where things stand and how they look: kit/app/frame.css, and style.css beside this file. No poster is drawn and nothing is saved here.
// rstr loads this file in the worker that makes files too: the page is used only inside the functions.
import { called, doors, edge, keepUsed, rooms, says, slideAway, slideOver } from '../../kit/app/frame.ts';
import { BACK, sign, type Sign } from '../../kit/app/signs.ts';

type Shown = { spec: { text: { id: string }[] }; door: string | null; desk: boolean; kept: number };
const $ = (s: string) => document.querySelector<HTMLElement>(s), $$ = (s: string) => document.querySelectorAll<HTMLElement>(s);
const signs = Object.fromEntries((Object.entries({ back: 'undo', keep: 'keep', menu: 'bars', save: 'save', shuffle: 'shuffle', lock: 'lock', prev: 'go', next: 'go', check: 'done', remove: 'bin', 'unlock layout': 'layout', 'unlock colour': 'colour', 'unlock graphic': 'graphic', 'unlock type': 'type' }) as [string, Sign][]).map(([at, name]) => [at, sign(name)]));

/** The layer of words whose door was opened last: rstr says which door is open, and not of what. */
let layer = '', door: string | null = null, opened = () => {};
/** The words at the right of the lines of a door. */
function lines({ door, kept, spec }: Shown) {
  const row = (name: string) => $(`.sheet:not(.gone) [data-row="${name}"]`), on = (name: string) => row(name)?.querySelectorAll('[aria-pressed="true"]').length;
  if (door === 'export') {
    says(row('formats'), on('formats'));
    // how large the file will be stands at Size; the other lines of the app stay under the choices
    const all = [...$$('.expinfo > *')], size = all.find(l => /^(A3|\d+ files,|\d+×\d+ px)/.test(l.dataset.fit ?? ''));
    for (const l of all) l.toggleAttribute('data-said', l === size);
    says(row('size'), size?.dataset.fit);
  }
  if (door === 'menu') { says(row('menu-kept'), kept); says(row('menu-fonts'), 'on this device'); }
  if (door === 'layer') {
    const at = spec.text.findIndex(l => l.id === layer);
    says(row('layer-level'), row('layer-level')?.querySelector<HTMLElement>('.on .fit')?.dataset.fit);
    if (at >= 0) says(row('layer-order'), `${at + 1} of ${spec.text.length}`);
  }
}

export default {
  key: 'hikite.poster',
  slots: { 'bar-start': BACK },
  frame: { phone: ['bar', 'stage', 'format', 'locks', 'panel', 'tabs', 'foot'], desk: ['bar', 'tabs', 'stage', 'format', 'panel', 'locks', 'foot'] },
  bar: ['name', 'back', 'keep', 'kept', 'menu'], foot: ['export', 'shuffle'], menu: ['mode', 'kept', 'full', 'seed', 'fonts', 'privacy'],
  panel: { phone: 'names', desk: 'open' }, rowMax: 40, lanes: true, layer: 'door',
  icons: { ...signs, close: 'done', more: 'more', kept: 'kept', add: '+' },
  words: { '1:1': 'Square', A: 'A size', Finish: 'Look', Formats: 'Formats, any of them', Print: 'A3 Print', Privacy: 'Privacy policy' },
  turn: slideOver,
  away: (door: HTMLElement) => { if (door.matches('.sheet')) slideAway(door); },
  start(app: { open(door: null): void }) {
    opened = doors(() => app.open(null));
    document.addEventListener('click', e => { layer = (e.target as Element).closest<HTMLElement>('[data-more]')?.dataset.more ?? layer; }, true); // before the app opens the door
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', edge); const fit = () => rooms($$('.lane > .run')); addEventListener('resize', fit); void document.fonts.ready.then(fit);
    keepUsed('fonts/gf/');
    // the headline can have lines, and its field shows one: always a whole one
    document.addEventListener('scroll', e => { const f = e.target as HTMLElement, to = f.matches?.('textarea.field') ? Math.round(f.scrollTop / f.clientHeight) * f.clientHeight : f.scrollTop; if (Math.abs(to - f.scrollTop) > 1) f.scrollTop = to; }, true);
  },
  drawn(now: Shown) {
    edge(); lines(now); called($$('[data-testid="close"], [data-testid="preview-close"]'), 'Done'); called($$('.sheet [data-testid="full"]'), 'Look at it in full'); called($$('[data-testid="back"]'), 'Undo');
    if (now.door !== door) { door = now.door; if (door) opened(); } if (!now.desk) queueMicrotask(() => rooms($$('.lane > .run'))); // after the app has put the words in
  },
};
