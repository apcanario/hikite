// video: the app vdo with the theme of hikite. What a theme can say stands in src/look.ts of vdo and in its docs/themes.md; where things stand and how they look: kit/app/frame.css, and style.css beside this file. No film is drawn and nothing is saved here.
// vdo loads this file in its worker too: the page is used only inside the functions.
import { arrows, edge, rise, rooms, says, slideAway } from '../../kit/app/frame.ts';
import { BACK, sign, type Sign } from '../../kit/app/signs.ts';

type State = { work: { source: string } };
interface Control { id: string; kind: string; get?(s: State): number; set?(s: State, v: number): State; there?(s: State): boolean; [more: string]: unknown }
interface Steps { get(s: State): number; set(s: State, i: number): State; steps(s: State): { name: string }[] }
interface Shell { root: HTMLElement; run: { s: State & { work: { format: string } }; m: { controls: Control[] }; control(id: string): unknown; put(f: (s: State) => State): void; house: { changed(why: string): void } }; f: { refresh(): void } }

const SIGNS: Record<string, Sign> = { undo: 'undo', keep: 'keep', menu: 'bars', next: 'next', held: 'lock', out: 'save', see: 'eye', glitch: 'glitch', zoom: 'zoom', invert: 'invert', freeze: 'freeze', hold: 'lock', 'pads-second': 'loop' };
/** The words of a switch as a choice of two, in the order of the drawing. The first one of `wander` is "off". */
const TWO: Record<string, [string, string]> = { closed: ['Loop', 'Open'], with: ['With sound', 'Without'], wander: ['Keep them', 'New ones with a scene'] };
/** Names of tiles that are others in the drawing. */
const NAMES: Record<string, string> = { source: 'Source', walk: 'Another film' };
const much = (v: number) => v < 20 ? 'very low' : v < 42 ? 'low' : v < 59 ? 'middle' : v < 81 ? 'high' : 'very high', pace = (v: number) => v < 30 ? 'slow' : v < 70 ? 'steady' : 'fast';
const icon = (key: string, on: boolean, word: string) => sign(key === 'main' || key === 'pads-main' ? word === 'Play' ? 'play' : word === 'Pause' ? 'pause' : 'save' : SIGNS[key]);
const text = (e: Element | null | undefined, t: string) => { if (e && e.textContent !== t) e.textContent = t; };
const low = (t: string) => t.slice(0, 1).toLowerCase() + t.slice(1);

/** Mix: several effects at once. Each one that is on has its own strength beside it, and one that is off has none. The effects themselves are those of vdo. */
function mix(l: Control[]) {
  const overs = l.filter(c => c.id.startsWith('over-'));
  // at 0 it would be off, and its slider would go from under the finger: off is a press in Mix
  for (const c of overs) { c.there = s => c.get!(s) > 0; c.min = 1; }
  const own: Control = { id: 'mix', name: 'Mix', rows: ['Mix'], kind: 'mix', steps: () => overs.map(c => ({ id: c.id, name: c.name })), on: (s: State, i: number) => overs[i].get!(s) > 0, flip: (s: State, i: number) => overs[i].set!(s, overs[i].get!(s) > 0 ? 0 : 50) };
  l.push({ id: 'more', name: '', rows: [], kind: 'group', of: () => [own] });
  // with no sound there is nothing that they could follow
  for (const c of l) if (['react', 'bass', 'middle', 'high', 'hold'].includes(c.id)) { const was = c.there; c.there = s => s.work.source !== 'none' && (was?.(s) ?? true); }
  for (const c of l) if (c.id === 'file') c.there = s => s.work.source === 'file';
}

/** A switch as a choice of two: its button has both words, and a press on the one that is on changes nothing. A press in the very middle is that of a voice, which knows one switch: it goes on to the app. */
function two(box: HTMLElement) {
  const b = box.querySelector<HTMLElement>('.switch'), words = TWO[box.dataset.control!];
  if (!b || !words || b.dataset.one) return;
  b.dataset.one = words[0]; b.querySelector<HTMLElement>('i')!.dataset.two = words[1];
  const first = () => (b.getAttribute('aria-checked') === 'true') !== (box.dataset.control === 'wander');
  b.addEventListener('click', e => { if (!e.detail) return; const r = b.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2; if (Math.abs(x) > 4 && x < 0 === first()) e.stopImmediatePropagation(); }, true);
}
/** What a control says at the right of its name, in the words of the drawing. */
function said(box: HTMLElement) {
  const id = box.dataset.control!, input = box.querySelector<HTMLInputElement>('input[type="range"]'), out = box.querySelector('output');
  if (input && out && /^\d+$/.test(out.textContent!)) { const w = (id === 'speed' ? pace : much)(+input.value); if (out.dataset.says !== w) out.dataset.says = w; } else if (out) delete out.dataset.says;
  if (!box.closest('.sheet')) return;
  says(box, id === 'closed' || box.classList.contains('off') ? low(box.querySelector('.hint, .why')?.textContent ?? '') : id === 'with' ? box.querySelector('.switch')?.getAttribute('aria-checked') === 'true' ? 'with sound' : 'without' : box.querySelector('[aria-checked="true"]')?.textContent ?? '');
}

/** The shapes of the film, always in sight at the foot of the picture (Pedro, 30 December 2026). vdo has no place for a choice there, so the row is made here; what a press does is the control of vdo, so Undo and what is saved know it. */
function formats({ root, run }: Shell) {
  const c = run.control('format') as Steps; let row = root.querySelector<HTMLElement>(':scope > [data-slot="format"]');
  if (!row) {
    row = document.createElement('div'); row.dataset.slot = 'format'; row.setAttribute('role', 'radiogroup'); row.setAttribute('aria-label', 'Format');
    c.steps(run.s).forEach(({ name }, i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.format = name; b.textContent = name === '1:1' ? 'Square' : name; b.setAttribute('role', 'radio'); b.addEventListener('click', () => run.put(s => c.set(s, i))); row!.append(b); });
    row.addEventListener('keydown', e => { const all = [...row!.children] as HTMLElement[], i = all.indexOf(document.activeElement as HTMLElement), to = ({ ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: all.length - 1 } as Record<string, number>)[e.key]; if (to === undefined || i < 0) return; e.preventDefault(); const b = all[(to + all.length) % all.length]; b.focus(); b.click(); });
    root.querySelector(':scope > [data-slot="picture"]')!.after(row);
  }
  const now = c.get(run.s); [...row.children].forEach((b, i) => { const v = String(i === now); if (b.getAttribute('aria-checked') !== v) b.setAttribute('aria-checked', v); (b as HTMLButtonElement).tabIndex = i === now ? 0 : -1;
    // the film that is being made has its shape already: the row rests, so the door says the right one
    const rests = root.hasAttribute('data-making'); if ((b as HTMLButtonElement).disabled !== rests) (b as HTMLButtonElement).disabled = rests; });
}

/** The lines of a door that vdo has as buttons in a row. */
function lines(door: HTMLElement, shape: string) {
  const body = door.querySelector<HTMLElement>('.sheet-body')!, done = door.querySelector<HTMLElement>('.sf-head > button')!;
  if (!done.firstElementChild) { const s = document.createElement('span'); s.className = 'sign'; s.textContent = done.textContent; done.replaceChildren(s); }
  if (door.dataset.is === 'menu') {
    text(door.querySelector('h2'), 'video');
    for (const b of body.querySelectorAll<HTMLElement>(':scope > .acts > button:not([data-way])')) { b.dataset.way = ''; const [name, count] = b.textContent!.split(': '); b.innerHTML = '<span></span><small></small>'; b.firstChild!.textContent = name; b.lastChild!.textContent = count ?? 'Undo brings it back'; }
  }
  if (door.dataset.is === 'kept' && !body.querySelector('.drops')) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'drops'; b.setAttribute('aria-pressed', 'false'); b.textContent = 'Delete';
    b.addEventListener('click', () => { const on = door.toggleAttribute('data-drop'); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Press the ones to delete' : 'Delete'; });
    body.append(b);
  }
  if (door.dataset.is === 'export') {
    // vdo says all of it in one line: the size stands at Shape, the rest stands at its own control. When it cannot make a film, that line says why
    const files = body.querySelector<HTMLElement>('.files')!, size = files.textContent!.split(' · ')[1], rest = body.querySelector<HTMLDetailsElement>('.rest');
    files.toggleAttribute('data-told', !!size); if (rest && !rest.open) rest.open = true;
    let row = body.querySelector<HTMLElement>('.shape'); if (!row) { row = document.createElement('div'); row.className = 'ctl shape'; row.innerHTML = '<span class="l">Shape</span>'; files.before(row); }
    says(row, [shape === 'screen' ? 'of the screen' : shape === '1:1' ? 'square' : shape, size].filter(Boolean).join(', ')); text(body.querySelector('[data-control="with"] > .l'), 'Sound');
  }
}

/** All that the app changes by itself is looked at once more before the next picture. Each step writes only what is another one, so it comes to rest. */
function look({ root, run }: Shell) {
  const wide = root.hasAttribute('data-wide');
  for (const b of root.querySelectorAll<HTMLElement>('[data-slot="tiles"] > .names > button')) if (NAMES[b.dataset.name!]) text(b, NAMES[b.dataset.name!]);
  for (const c of root.querySelectorAll<HTMLElement>('.ctl[data-control]')) { two(c); said(c); }
  if (wide) for (const [id, w] of Object.entries(NAMES)) text(root.querySelector(`[data-slot="tiles"] [data-control="${id}"] > .l`), w);
  text(root.querySelector('[data-control="walk"] button'), 'Make another film');
  text(root.querySelector('.play-tap > span'), '· tap in time');
  const out = root.querySelector('.play-out')?.firstChild; if (out && out.textContent !== 'Second window') out.textContent = 'Second window';
  // in the pads a second press on a source ends it; the drawing has a key for that
  const from = root.querySelector<HTMLElement>('.play .chips[aria-label="Sound"]');
  if (from) { const on = () => from.querySelector<HTMLElement>('button:not(.nothing)[aria-pressed="true"]'); let b = from.querySelector<HTMLElement>('.nothing'); if (!b) { b = document.createElement('button'); b.className = 'nothing'; b.textContent = 'None'; b.addEventListener('click', () => on()?.click()); from.prepend(b); } const v = String(!on()); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); }
  const pads = root.querySelector('[data-slot="bar"] [data-name="play"]'); if (pads && pads.getAttribute('aria-label') !== 'Pads') pads.setAttribute('aria-label', 'Pads');
  // a group with one control has nothing for the line: it says there what the control does
  const line = root.querySelector<HTMLElement>(':scope > [data-slot="line"]'), hint = root.querySelector(':scope > [data-slot="tiles"] > .fill > .ctl .hint');
  if (line && !wide) { let p = line.querySelector<HTMLElement>(':scope > .say'); if (line.querySelector('.ctl, .names')) p?.remove(); else { if (!p) { p = document.createElement('p'); p.className = 'say'; line.append(p); } text(p, hint?.textContent ?? ''); } }
  const door = root.querySelector<HTMLElement>('.sheet:not(.gone)'); if (door) lines(door, run.s.work.format);
  const runs = [...root.querySelectorAll<HTMLElement>('.names, .chips, .play-banks, .play-colours')].filter(r => r.clientWidth && !r.closest('.gone') && !(wide && r.closest('[data-slot="groups"]')));
  if (!wide) rooms(runs, '[aria-checked="true"], :is(.names, .play-banks, .play-colours) > [aria-pressed="true"]');
  for (const r of runs) if (!r.matches('.sheet .acts')) { const box = r.parentElement!; for (const m of box.querySelectorAll(':scope > .more')) if (box.lastElementChild !== m && m.nextElementSibling === r) box.append(m); arrows(box, r); }
}

/** What lies under a door: on a phone the picture and the rows, on a desktop what the group holds. On a phone on its side the shapes stand beside the door. It cannot be reached with the keyboard while the door is open. The bar and the main action stay. */
function cover(root: HTMLElement) {
  const door = !!root.querySelector(':scope > .sheet:not(.gone)'), desk = matchMedia('(min-width: 900px) and (min-height: 600px)').matches, beside = desk || matchMedia('(orientation: landscape) and (max-height: 599px)').matches;
  for (const e of root.querySelectorAll<HTMLElement>('[data-slot="picture"], [data-slot="format"], [data-slot="own"], [data-slot="line"], [data-slot="tiles"], [data-slot="groups"]')) { const v = door && (e.dataset.slot === 'format' ? !beside : !desk || ['line', 'tiles'].includes(e.dataset.slot!)); if (e.inert !== v) e.inert = v; }
}
/** vdo writes some words again with each picture of the film, the same ones: that is no change. */
const real = (m: MutationRecord) => m.type === 'attributes' ? m.oldValue !== (m.target as Element).getAttribute(m.attributeName!) : m.type === 'characterData' ? m.oldValue !== m.target.textContent : !(m.removedNodes.length === 1 && m.addedNodes.length === 1 && m.removedNodes[0].nodeType === 3 && m.addedNodes[0].nodeType === 3 && m.removedNodes[0].textContent === m.addedNodes[0].textContent);

/** A door of vdo comes and goes at once: it slides away, and no tap that was meant for what stood there before hears it. */
function hear(shell: Shell) {
  const { root } = shell;
  let since = -1e9, waits = false;
  const later = () => { if (waits) return; waits = true; requestAnimationFrame(() => { waits = false; look(shell); }); }, isDoor = (n: Node): n is HTMLElement => n instanceof HTMLElement && n.matches('.sheet:not(.gone)');
  new MutationObserver(l => {
    const all = (of: 'addedNodes' | 'removedNodes') => l.filter(m => m.target === root).flatMap(m => [...m[of]]).filter(isDoor), came = all('addedNodes').at(-1), went = all('removedNodes').at(-1);
    if (came || went) since = performance.now();
    if (went && !came) slideAway(went, root); else if (went && came) came.classList.add('here');
    if (came || went) cover(root);
    // the key of Export lay under the door when vdo gave it the focus
    if (went && !came && went.dataset.is === 'export' && document.activeElement === document.body) root.querySelector<HTMLElement>('[data-slot="own"] > [data-name="out"]')?.focus({ preventScroll: true });
    if (came) look(shell); else if (l.some(real)) later();
  }).observe(root, { childList: true, subtree: true, characterData: true, characterDataOldValue: true, attributes: true, attributeOldValue: true, attributeFilter: ['aria-checked', 'aria-pressed', 'aria-label', 'hidden', 'data-wide'] });
  new MutationObserver(() => formats(shell)).observe(root, { attributes: true, attributeFilter: ['data-making'] });
  for (const type of ['pointerdown', 'click'] as const) addEventListener(type, e => { if (performance.now() - since < 350 && (type === 'pointerdown' || (e as MouseEvent).detail) && (e.target as Element).closest?.('.sheet, [data-slot="format"], [data-slot="own"], [data-slot="line"], [data-slot="tiles"], [data-slot="groups"], [data-slot="picture"]')) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  // another scene comes from the foot of the picture. Not in the pads: there it waits for the bar, and the film itself goes over to it
  root.addEventListener('click', e => { const b = (e.target as Element).closest<HTMLButtonElement>('[data-control="theme"] button, [data-control="scene"] button, [data-control="walk"] button, [data-name="next"], [data-name="undo"], .kept .pic'), film = root.querySelector<HTMLCanvasElement>(':scope > [data-slot="picture"] .stage > canvas:not(.was)'); if (b && !b.disabled && film && b.getAttribute('aria-checked') !== 'true' && !b.closest('.more')) rise(film); }, true);
  addEventListener('resize', () => { cover(root); later(); }); void document.fonts.ready.then(later); later();
}

/** Not there while vdo makes its first rows: `start` looks at those. */
let shell: Shell | null = null;

export default {
  key: 'hikite.video', layout: 'rows', mode: 'system', still: true, offline: true,
  slots: { 'bar-start': BACK }, places: { bar: ['name', 'undo', 'keep', 'play', 'menu'], own: ['next', 'held', 'out'], second: 'see' },
  words: { stop: 'Pause', full: 'See', menu: 'Menu', close: 'done', save: 'Save the film', making: 'Making the film' },
  /** The colour round the page, as it is now. */
  bar: { get dark() { return getComputedStyle(document.body).backgroundColor; }, get light() { return getComputedStyle(document.body).backgroundColor; } },
  groups: [
    { name: 'Scene', controls: ['theme', 'scene'], lead: true },
    { name: 'Film', controls: ['speed', 'evolve', 'pool', 'walk'] },
    { name: 'Form', controls: ['density', 'size', 'trail'] },
    { name: 'Colour', controls: ['palette', 'ground', 'inks', 'wander', 'drift'] },
    { name: 'Effects', controls: ['effect', 'mix', 'over-grain', 'over-glitch', 'over-bokeh', 'over-film', 'over-tape', 'over-print', 'over-glow'] },
    { name: 'Sound', controls: ['source', 'file', 'react', 'bass', 'middle', 'high', 'hold', 'kick'] },
  ],
  face(key: string, word: string, on: boolean) {
    if (key === 'play') return 'pads';
    const s = `<span class="sign">${icon(key, on, word)}</span>`;
    // the main action stands two times: on the fill and under it, so its word can be read where the edge of the fill goes through it
    if (key === 'main' || key === 'pads-main') return `<span class="under">${s}<span>${word}</span></span><span class="over" aria-hidden="true">${s}<span>${word}</span></span>`;
    return ['undo', 'keep', 'menu'].includes(key) ? s : `${s}<span>${word}</span>`;
  },
  start(made: Shell) { shell = made; formats(made); const { house } = made.run, was = house.changed; house.changed = why => { was(why); formats(made); }; mix(shell.run.m.controls); shell.f.refresh(); look(shell); edge(); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', edge); hear(shell); },
  // new rows are dressed in the same step, so no press comes before that; what vdo changes in a row by itself is heard (hear)
  drawn() { if (shell) look(shell); },
};
