// The page of the tool: the file, then the form with one field at a time under it, then the work. The result has its own page, kit/result.ts. DESIGN.md has the movement.
import '../../lib/button.js';
import '../../lib/choice.js';
import '../../lib/field.js';
import '../../lib/number-field.js';
import '../../lib/progress.js';
import '../../lib/select.js';
import '../../lib/signature.js';
import { mount, sync } from '../../lib/core.js';
import { boxOf, put } from '../../lib/handles.js';
import { put as sign, signatureOf } from '../../lib/signature.js';
import { over, place as look, placeOf, show } from '../../lib/stage.js';
import { clear as clearSteps, did } from '../../lib/undo.js';
import { arrived, failed, went, type UploadItem } from '../../lib/upload.js';
import { remember } from '../../kit/last.ts';
import { bar, toolsOf } from '../../kit/bar.ts';
import { keep, offline } from '../../kit/offline.ts';
import { passed } from '../../kit/pass.ts';
import { resultPage } from '../../kit/result.ts';
import faceAt from './face/LiberationSans-Regular.ttf?url&no-inline';
import licenceAt from './face/OFL-liberation-sans.txt?url&no-inline';
import { inkOf, letters as lettersOf, type Ink as Drawn } from './ink.ts';
import { drop as unkeep, keep as keepInk, kept, KEEPS, type Kept } from './kept.ts';
import { clean, face as readFace, lacks, LINE, type Face } from './face.ts';
import { lay, SHAPES, type Laid } from './lay.ts';
import { Closed, open as openPdf, plain, type Field, type Open, type Sheet, type Value } from './pdf.ts';
import { dateFor, facts, isPdf, lost, newName, notes, pagesOf, refusal, type About, type No } from './words.ts';
import type { Answer, Ask } from './work.ts';
import type { Change, Mark, Plan } from './write.ts';

type Now = 'start' | 'reading' | 'ready' | 'unread' | 'working' | 'result';
interface Item extends UploadItem { file: File; row: HTMLElement }
/** The picture of a signature: its bytes go into the file, and the page shows it from its address. */
interface Ink extends Drawn { at: string }
/** A text, a mark or a signature that a person put on a page. Its place stands on its box, in points of the page. `date`: a text that began as the date of today. */
interface Put { box: HTMLElement; page: number; kind: 'text' | 'mark' | 'sign'; text: string; size: number; shape: keyof typeof SHAPES; wide: boolean; fresh: boolean; date: boolean; ink: Ink | null }

const at = <T extends Element = HTMLElement>(id: string) => document.getElementById(id) as unknown as T;
const content = at('content'), tool = at('tool'), desk = at('desk'), place = at('place'), sheet = at('sheet'), view = at('view'), paper = at<HTMLCanvasElement>('paper'), layer = at('over'), marks = at<SVGSVGElement>('marks'), file = at<HTMLInputElement>('file'), picker = at<HTMLInputElement>('pick'), live = at('live'), leaf = at('leaf'), panel = at('panel'), under = at('under'), row = at('row'), turn = at('turn'), pen = at('ink'), signature = at('name-ink'), steps = at('steps'), main = at<HTMLButtonElement>('main'), more = at('more'), stop = at('stop'), way = at('way'), said = way.querySelector<HTMLElement>('[data-el="said"]')!;
const pageField = at<HTMLInputElement>('page'), letters = at<HTMLInputElement>('letters'), write = at('write');
const still = matchMedia('(prefers-reduced-motion: reduce)'), TIME = 680, PLATE = 520;
/** The curve of the door: front/design/tokens.json, as the look has it. */
const CURVE = getComputedStyle(document.documentElement).getPropertyValue('--a-ease').trim() || 'ease';

/** item: the file that came last, as the library holds it. form: the one that is open. */
let item: Item | null = null, form: File | null = null, pdf: Open | null = null, about: About | null = null, own: Face | null = null, ownBytes: ArrayBuffer | null = null, run = 0, given = '';
let values = new Map<string, Value>(), first = new Map<string, Value>(), draws = false, puts: Put[] = [], page = 0, size: Sheet = { wide: 595, high: 842, view: [1, 0, 0, 1, 0, 0] };
let field: Field | null = null, held: Put | null = null;

// ---- the movement: only edges move
const SHOWS: Record<Now, HTMLElement[]> = { start: [at('note'), main], reading: [more, main], ready: [under, main], unread: [main], working: [way, stop], result: [] };
const result = resultPage(tool, { id: 'fill-pdf', another: f => f ? bring(f) : pick(), back: { words: 'Change it again', go: () => { go('ready'); [...under.querySelectorAll<HTMLElement>('.keys button')].find(b => b.checkVisibility())!.focus({ preventScroll: true }); } } });
const slides = new Map<HTMLElement, Animation>();
function slide(el: HTMLElement, from: string, goal: string, end?: () => void, time = TIME): void {
  slides.get(el)?.cancel();
  if (still.matches || from === goal) { slides.delete(el); end?.(); return; }
  const move = el.animate([{ translate: from }, { translate: goal }], { duration: time, easing: CURVE, fill: 'both' });
  slides.set(el, move);
  move.onfinish = () => { slides.delete(el); end?.(); move.cancel(); };
}
/** A panel of the place comes from its side, or goes back to it. `side`: -1 left, 1 right. */
function door(el: HTMLElement, on: boolean, side: number): void {
  const was = !el.hidden;
  if (on === was && !slides.has(el)) return;
  const x = was ? el.getBoundingClientRect().left - (el.offsetParent?.getBoundingClientRect().left ?? 0) - el.offsetLeft : 0;
  el.hidden = false; el.inert = !on;
  const out = side * (side < 0 ? el.offsetLeft + el.offsetWidth : place.offsetWidth - el.offsetLeft);
  slide(el, `${was ? x : out}px 0px`, on ? '0px 0px' : `${out}px 0px`, () => { el.hidden = !on; });
}
/** The next screen. What was there slides to its new place; what is new comes over the foot of the window. */
function go(next: Now): void {
  const blocks = [...new Set(Object.values(SHOWS).flat())], old = new Map(blocks.filter(b => b.getClientRects().length).map(b => [b, b.getBoundingClientRect().top])), focused = document.activeElement as HTMLElement | null;
  content.dataset.now = next;
  if (next !== 'result') result.hide();
  for (const b of [...blocks, said]) { slides.get(b)?.cancel(); slides.delete(b); }
  for (const b of blocks) b.toggleAttribute('data-off', !SHOWS[next].includes(b));
  turn.toggleAttribute('data-off', (pdf?.pages ?? 1) < 2);
  if (next === 'result') return; // its page lies over all of this
  const foot = tool.getBoundingClientRect().bottom;
  // the edge over the page hangs on the progress, so only its words slide
  for (const b of blocks) if (b.getClientRects().length) slide(b === way ? said : b, `0px ${(old.get(b) ?? foot) - b.getBoundingClientRect().top}px`, '0px 0px');
  sheet.hidden = next !== 'ready' && next !== 'working';
  sheet.inert = next === 'working';
  door(at('have'), next === 'start', -1);
  door(leaf, next === 'unread', 1);
  at('nope').hidden = next !== 'unread';
  if (focused && focused !== document.body && (!focused.checkVisibility() || focused.closest('[inert]'))) (next === 'working' ? stop : next === 'reading' ? more : next === 'ready' ? view : main).focus({ preventScroll: true });
}
const make = (tag: string, words: string, name = '') => Object.assign(document.createElement(tag), { textContent: words, className: name });
const svg = (tag: string, has: Record<string, string | number>) => { const el = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(has)) el.setAttribute(k, String(v)); return el; };

// ---- the file comes in
let worker: Worker | null = null, stopped: (() => void) | null = null;
const rest = () => { worker?.terminate(); worker = null; stopped?.(); stopped = null; };
/** Asks the writer, and gives its answer. The one before is over: nobody waits for it. */
function ask(question: Ask): Promise<Answer> {
  rest();
  const mine = worker = new Worker(new URL('./work.ts', import.meta.url), { type: 'module' });
  return new Promise(ok => { stopped = () => ok({ bad: 'stopped' }); mine.onmessage = ({ data }) => { if (worker !== mine) return; stopped = null; rest(); ok(data); }; mine.onerror = () => { if (worker === mine) { stopped = null; rest(); ok({ bad: 'engine' }); } }; mine.postMessage(question); });
}
/** The typeface of the new file, with the first form: the page writes with it too. */
async function typeface(): Promise<void> {
  if (own) return;
  const r = await fetch(new URL(faceAt, document.baseURI));
  if (!r.ok) throw new Error('typeface');
  const bytes = await r.arrayBuffer(), one = new FontFace('hikite file', bytes.slice(0));
  document.fonts.add(await one.load());
  own = readFace(new Uint8Array(bytes)); ownBytes = bytes;
}
function shut(): void { rest(); stopWalk(); pdf?.close(); pdf = null; form = null; about = null; sharp = 0; paper.width = paper.height = 1; for (const p of puts) p.box.remove(); puts = []; for (const one of inks) URL.revokeObjectURL(one); inks.length = 0; sign(signature, undefined); field = null; held = null; delete desk.dataset.box; delete desk.dataset.fresh; clearSteps(steps); }
/** One line about what just happened, over what is good to know of the form. The next one takes its place. */
function note(words: string): void {
  at('notes').querySelector('[data-news]')?.remove();
  if (words) { const li = make('li', words); li.dataset.news = ''; at('notes').prepend(li); live.textContent = words; }
  at('notes').hidden = !at('notes').childElementCount;
}
function refuse(why: No): void {
  const words = refusal(why);
  if (pdf) { // the form that is open stays, with all that a person wrote
    forget(); go('ready'); if (field || held) close(false);
    note(`${item?.file.name}: ${words}`);
    return;
  }
  at('nope').textContent = why === 'other' || why === 'empty' ? '?' : 'PDF';
  leaf.replaceChildren(make('p', item?.file.name ?? '', 'small'), make('p', words, 'why'));
  live.textContent = `hikite cannot fill in this file. ${words}`;
  main.disabled = false; main.value = 'choose'; main.textContent = 'Choose another';
  go('unread');
}
/** The main action is that of the form again. */
function forget(): void { main.value = 'make'; main.textContent = 'Make the PDF'; ready(); }
async function take(next: Item): Promise<void> {
  const mine = ++run, from = next.file, late = () => mine !== run;
  if (shown === 'sign') close(false);
  settle(); rest(); stopWalk();
  item = next;
  way.removeAttribute('data-is');
  main.value = ''; main.disabled = true; main.textContent = 'Opening the file'; live.textContent = 'Opening the file';
  go('reading');
  let got: Open | null = null;
  try {
    if (!from.size) return refuse('empty');
    const head = isPdf(new Uint8Array(await from.slice(0, 1024).arrayBuffer()));
    if (late()) return;
    if (!head) return refuse('other');
    const data = await from.arrayBuffer();
    await typeface();
    if (late()) return;
    // both engines open it before a person writes a word: the one that shows it, and the one that writes it
    const [seen, can] = await Promise.all([openPdf(data).then(o => got = o, e => e as unknown), ask({ do: 'look', file: from })]);
    if (late()) return got ? (got as Open).close() : undefined;
    if (!got) return refuse(seen instanceof Closed ? seen.why : 'engine');
    const mineOpen: Open = got, no = (why: No) => { mineOpen.close(); refuse(why); };
    if (await mineOpen.onlyXfa()) { if (!late()) no('xfa'); return; }
    if ('bad' in can) return no(can.bad === 'engine' || can.bad.includes('import') ? 'engine' : 'broken');
    if (!('says' in can)) return;
    for (const engine of ['pdfjs', 'pdf-lib', 'face']) keep(engine); // all three have done their work
    if (can.says.locked) return no('locked');
    if (can.says.pages !== mineOpen.pages) return no('broken');
    const { fields, values: were, sums, signs } = await mineOpen.fields(true);
    if (late()) return mineOpen.close();
    shut();
    pdf = mineOpen; form = from; draws = can.says.draws;
    first = were; values = new Map(were);
    about = { pages: pdf.pages, fields, signed: can.says.signed, second: can.says.second, sums, signs, unseen: 0 };
    about.unseen = unseen();
    at('name').textContent = from.name;
    at('facts').textContent = facts(about);
    at('notes').replaceChildren(...notes(about).map(n => make('li', n)));
    at('notes').hidden = !at('notes').childElementCount;
    at('keys-about').querySelector<HTMLElement>('[value="first"]')!.hidden = !order().length;
    pageField.max = String(pdf.pages); at('of').textContent = `of ${pdf.pages.toLocaleString('en')}`;
    panel.scrollTop = 0;
    face('about');
    await turnTo(0, mine);
    if (late()) return;
    forget();
    live.textContent = `${from.name}: ${facts(about)}. ${notes(about).join(' ')}`;
    go('ready');
    if (from.name !== given) remember('fill-pdf', from.name);
  } catch (e) {
    console.error(String(e), (e as Error).stack);
    (got as Open | null)?.close();
    if (pdf && pdf === got) shut();
    if (!late()) refuse(e instanceof Error && e.message === 'typeface' ? 'engine' : 'broken');
  }
}

// ---- the page on the stage
let sharp = 0, turning = 0;
const SHARP = () => Math.min(3, devicePixelRatio || 1);
/** Another page. Its boxes come with it; those of the last one keep their numbers. */
async function turnTo(next: number, mine = run): Promise<void> {
  const from = pdf;
  if (!from) return;
  const last = ++turning, one = await from.sheet(next);
  if (mine !== run || from !== pdf || last !== turning) return;
  for (const p of puts) p.box.remove();
  const other = next !== page || paper.style.width !== `${one.wide}px`;
  page = next; size = one;
  Object.assign(paper.style, { width: `${one.wide}px`, height: `${one.high}px` });
  if (other) { paper.width = paper.height = 1; sharp = 0; }
  marks.setAttribute('viewBox', `0 0 ${one.wide} ${one.high}`);
  if (pageField.value !== String(next + 1)) { pageField.value = String(next + 1); }
  at('page-now').textContent = String(next + 1);
  sync(turn);
  const name = `${form?.name ?? 'The PDF'}, page ${next + 1} of ${from.pages}`;
  view.ariaLabel = name; paper.ariaLabel = name;
  drawFields();
  for (const p of puts) if (p.page === next) view.append(p.box);
  look(sheet); sync(desk);
  await ink(1);
}
/** The picture of the page, as sharp as it is large now. */
async function ink(scale: number): Promise<void> {
  const want = Math.max(1, scale) * SHARP();
  if (!pdf || want <= sharp * 1.05) return;
  try { if (await pdf.draw(page, paper, want)) sharp = want; } catch { live.textContent = 'This page cannot be drawn whole.'; }
}
sheet.addEventListener('partchange', e => { if (e.target === sheet && pdf) void ink((e as CustomEvent).detail.scale); });

/** What a field shows, laid out as it goes into the file. */
function laid(f: Field): Laid {
  const side = f.turn % 180 ? [f.high, f.wide] : [f.wide, f.high];
  return lay(own!, wordsOf(f), { wide: side[0]!, high: side[1]!, many: f.many || f.several, cells: f.cells, align: f.align, size: f.size });
}
function wordsOf(f: Field): string {
  const is = values.get(f.name) ?? '';
  return f.kind === 'choice' ? (is as string[]).map(v => f.options.find(o => o.value === v)?.words ?? v).join(f.several ? '\n' : ' ') : f.secret ? '•'.repeat((is as string).length) : String(is);
}
/** Its words are left to the reader to draw, and hikite has not the letters for it. */
const isUnseen = (f: Field) => draws && f.kind !== 'tick' && same(values.get(f.name), first.get(f.name)) && lacks(own!, wordsOf(f)).length > 0;
const unseen = () => new Set(about!.fields.filter(isUnseen).map(f => f.name)).size;
/** The letters of a field that hikite cannot write. */
const cannot = (not: string[]) => not.length ? `hikite cannot write these: ${not.slice(0, 8).join(' ')}` : '';
const isOn = (f: Field) => values.get(f.name) === f.on;
function drawField(f: Field): void {
  const g = marks.querySelector(`[data-id="${f.id}"]`);
  if (!g || f.locked) return; // what one can only read is drawn with the page
  const wide = f.turn % 180 ? f.high : f.wide, high = f.turn % 180 ? f.wide : f.high, moved = { 0: '', 90: `translate(${f.wide}) rotate(90)`, 180: `translate(${f.wide} ${f.high}) rotate(180)`, 270: `translate(0 ${f.high}) rotate(270)` }[f.turn] ?? '';
  g.setAttribute('transform', `translate(${f.x} ${f.y}) ${moved}`);
  const parts: Element[] = [svg('rect', { width: wide, height: high, class: 'spot' })], colour = `rgb(${f.colour.map(c => Math.round(c * 255)).join()})`;
  if (f.kind === 'tick') {
    if (isOn(f)) { const side = Math.min(wide, high); parts.push(f.radio ? svg('circle', { cx: wide / 2, cy: high / 2, r: side * .28 }) : shapeOf('tick', side, (wide - side) / 2, (high - side) / 2)); }
  } else { const { lines, size } = laid(f); parts.push(...lines.map(l => { const t = svg('text', { x: l.x, y: l.y, 'font-size': size, fill: colour }); t.textContent = l.text; return t; })); }
  g.classList.toggle('now', f === field);
  g.replaceChildren(...parts);
}
const shapeOf = (shape: keyof typeof SHAPES, side: number, x = 0, y = 0) => svg('path', { d: SHAPES[shape].strokes.map(s => `M${s.map(([a, b]) => `${x + a! * side} ${y + b! * side}`).join('L')}`).join(''), 'stroke-width': SHAPES[shape].thick * side, class: 'stroke' });
function drawFields(): void {
  const here = about?.fields.filter(f => f.page === page) ?? [];
  marks.replaceChildren(...here.map(f => svg('g', { 'data-id': f.id })));
  here.forEach(drawField);
}
// the fields lie over the page and go with it, as a box with handles does
over(sheet, layer, {
  edge: () => 0,
  // the types of the toolkit say DOMRect, but the library gives the two elements (backlog/275)
  lays(laid: object, place: object) {
    const work = laid as HTMLElement, box = place as HTMLElement;
    const r = work.firstElementChild!.getBoundingClientRect(), v = box.getBoundingClientRect();
    Object.assign(layer.style, { left: `${r.x - v.x}px`, top: `${r.y - v.y}px`, width: `${r.width}px`, height: `${r.height}px` });
  },
  // two quick presses on two ticks are two ticks, and come no nearer
  takes: (e: PointerEvent) => spotAt(e, 0)?.kind === 'tick' ? { to() {}, end: () => true, back() {} } : null,
});
/** Where on the page this is, in its points. */
const pointOf = ({ clientX, clientY }: { clientX: number; clientY: number }) => { const r = layer.getBoundingClientRect(), by = size.wide / r.width; return { x: (clientX - r.x) * by, y: (clientY - r.y) * by, by }; };
/** The nearest field, at most so many px away. */
function spotAt(e: { clientX: number; clientY: number }, far: number): Field | null {
  const { x, y, by } = pointOf(e);
  let best: Field | null = null, least = far * by + .01, room = Infinity;
  for (const f of about?.fields ?? []) {
    if (f.page !== page || f.locked) continue;
    const away = Math.hypot(Math.max(f.x - x, x - f.x - f.wide, 0), Math.max(f.y - y, y - f.y - f.high, 0)), own = f.wide * f.high;
    if (away < least || away === least && own < room) { best = f; least = away; room = own; }
  }
  return best;
}
/** Where the finger came down, on the screen and on the page: two quick presses bring the page nearer before the click comes, and the place is that of the press. */
let down = { x: 0, y: 0, on: { x: 0, y: 0 } };
view.addEventListener('pointerdown', e => { if (e.isPrimary) down = { x: e.clientX, y: e.clientY, on: pointOf(e) }; }, true);
view.addEventListener('click', e => {
  if (content.dataset.now !== 'ready' || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) return;
  const under = document.elementsFromPoint(e.clientX, e.clientY).some(el => el.closest('[data-el="box"]') && el.closest('[data-el="box"]') === held?.box);
  if (held?.fresh) { // it was put in the middle: the press says where it goes, also on the box itself
    const { x, y } = down.on, was = boxOf(held.box);
    if (x < 0 || y < 0 || x > size.wide || y > size.high) return;
    const f = held.date ? spotAt(e, 0) : null, date = f?.kind === 'text' ? dateFor(held.text, f) : '';
    if (f && date) return into(held, f, date);
    // a signature stands on the line that one presses, a text begins there
    put(held.box, { x: Math.round(held.kind === 'text' ? x : x - was.wide / 2), y: Math.round(y - was.high * (held.kind === 'sign' ? .7 : .5)) });
    const { x: left, y: top, wide, high } = boxOf(held.box);
    settled(held); drawPut(held); closer(left, top, wide, high); hold(held, !held.date);
    if (held.kind !== 'text' || held.date) held.box.focus({ preventScroll: true }); // the arrows and Delete are for what was just placed
    return;
  }
  if (under) { if (held?.kind === 'text' && shown === 'mark') entry?.focus({ preventScroll: true }); return; }
  const f = spotAt(e, 22);
  if (!f) return;
  if (f.kind === 'tick') press(f);
  choose(f, true);
});

// ---- what a person fills in
const same = (a: Value | undefined, b: Value | undefined) => String(a ?? '') === String(b ?? '');
/** All places with this name. */
const placesOf = (name: string) => about?.fields.filter(f => f.name === name) ?? [];
function set(name: string, to: Value): void { values.set(name, to); for (const f of placesOf(name)) if (f.page === page) drawField(f); if (field?.name === name) fill(); ready(); }
/** One step, that can go back. */
function change(f: Field, from: Value, to: Value): void {
  if (same(from, to)) return;
  set(f.name, to);
  const goes = (v: Value) => () => { set(f.name, v); choose(f); };
  did(steps, { words: short(f.label), back: goes(from), forward: goes(to) });
}
const short = (words: string) => words.length > 40 ? `${words.slice(0, 38).trimEnd()}…` : words;
/** Some forms say a whole paragraph for each field, and what it is for stands at the end. The field has all of it for a screen reader. */
const tail = (words: string) => words.length > 84 ? `…${words.slice(-80).replace(/^\S*/, '')}` : words;
const press = (f: Field) => change(f, values.get(f.name) ?? '', isOn(f) ? '' : f.on);
/** Something is filled in: then the main action can do something. */
const changed = () => [...values].some(([name, v]) => !same(v, first.get(name))) || puts.some(p => p.kind !== 'text' || p.text.trim());
function ready(): void { if (shown === 'sign') main.disabled = signatureOf(signature).is === 'empty'; else if (content.dataset.now === 'ready' || main.value === 'make') main.disabled = !changed(); }

/** The fields one by one: radio buttons of one name are one after the other, each its own stop. */
const order = () => about?.fields.filter(f => !f.locked) ?? [];
type Shown = 'about' | 'field' | 'mark' | 'numbers' | 'page' | 'sign';
let shown: Shown = 'about';
/** What stands under the page: the file, a field, a text or a mark; or the number of the page with the keys of the view; or, while one signs, only the keys. Never more than one of them, and one row of keys. New words slide over the old ones. */
function face(next: Shown): void {
  const last = shown;
  shown = next;
  at('about').hidden = next !== 'about'; write.hidden = next !== 'field' && next !== 'mark'; at('numbers').hidden = next !== 'numbers';
  panel.hidden = next === 'page' || next === 'sign';
  // which keys: app.css shows those of this face. On a desk the tools have room beside them
  row.dataset.face = next === 'numbers' ? 'mark' : next;
  for (const b of row.querySelectorAll<HTMLElement>('[data-for]')) b.toggleAttribute('data-here', b.dataset.for!.split(' ').includes(row.dataset.face));
  at('close').textContent = next === 'sign' ? 'Cancel' : 'Done';
  row.querySelector('[value="place"]')!.setAttribute('aria-pressed', String(next === 'numbers'));
  desk.dataset.face = next;
  if (last === next) return;
  if (last === 'sign' || next === 'sign') {
    sheet.inert = next === 'sign';
    door(pen, next === 'sign', 1);
    if (next === 'sign') { main.value = 'put'; main.textContent = 'Put it on the page'; ready(); } else forget();
  }
  if (content.dataset.now === 'ready') for (const el of panel.children as HTMLCollectionOf<HTMLElement>) if (!el.hidden && el.checkVisibility()) slide(el, '0px 100%', '0px 0px', undefined, PLATE);
}
const kinds = [...write.children] as HTMLElement[];
function kind(name: string): HTMLElement { for (const k of kinds) k.hidden = k.dataset.kind !== name; return kinds.find(k => k.dataset.kind === name)!; }
type Entry = HTMLInputElement | HTMLTextAreaElement;
let entry: Entry | null = null, before: Value = '';
/** The words of the field or the text that is on, in the place where one writes. */
function fill(): void {
  if (held) {
    if (held.kind === 'mark') { kind('shape'); for (const b of at('shape').children) b.setAttribute('aria-checked', String((b as HTMLButtonElement).value === held!.shape)); sync(at('shape')); return; }
    if (held.kind === 'sign') { kind('ink'); at('ink-says').textContent = held.fresh ? 'Press the place where it goes.' : 'Your signature. It is a picture, and no certified signature.'; return; }
    show1(kind('many'), 'Text', held.text, 0, false); letters.value = String(held.size); sync(letters.parentElement!);
    return;
  }
  if (!field) return;
  const f = field, is = values.get(f.name) ?? '', label = `${tail(f.label)}${f.needed ? ', needed' : ''}`;
  if (f.kind === 'tick') { kind('tick'); at('tick-label').textContent = label; at('tick').setAttribute('aria-pressed', String(isOn(f))); at('tick').textContent = isOn(f) ? 'Ticked' : 'Tick'; return; }
  if (f.kind === 'choice') {
    const box = kind('pick'), list = box.querySelector('select')!;
    box.querySelector('label')!.textContent = label;
    list.multiple = f.several; list.size = f.several ? 3 : 0;
    list.replaceChildren(...f.several ? [] : [new Option('Nothing', '')], ...f.options.filter(o => f.several || o.value || o.words).map(o => new Option(o.words, o.value)));
    for (const o of list.options) o.selected = (is as string[]).includes(o.value) && (f.several || o.value !== '') || !f.several && o.value === '' && !(is as string[]).length;
    const odd = isUnseen(f) ? '' : cannot(lacks(own!, wordsOf(f)));
    list.setCustomValidity(odd); at('pick-odd').textContent = odd; at('pick-odd').hidden = !odd;
    if (odd) list.setAttribute('aria-invalid', 'true'); else list.removeAttribute('aria-invalid');
    return;
  }
  show1(kind(f.many ? 'many' : 'one'), label, String(is), f.most, !f.many);
}
function show1(box: HTMLElement, label: string, is: string, most: number, one: boolean): void {
  const input = box.querySelector<Entry>('[data-el="input"]')!;
  box.querySelector('label')!.textContent = label;
  if (most > 0) input.maxLength = most; else input.removeAttribute('maxlength');
  if (field && field.label !== tail(field.label)) input.ariaLabel = field.label; else input.ariaLabel = null;
  input.toggleAttribute('list', false);
  if (one && field?.options.length) input.setAttribute('list', 'words');
  if (one) at('words').replaceChildren(...(field?.options ?? []).map(o => new Option('', o.words)));
  if (one) (input as HTMLInputElement).type = field?.secret ? 'password' : 'text';
  if (clean(input.value) !== is) input.value = is;
  entry = input;
  judge();
}
/** Letters that the typeface has not, and an end that is cut: said while one writes. */
function judge(): void {
  if (!entry || !own) return;
  const box = entry.closest<HTMLElement>('[data-kind]')!, not = lacks(own, clean(entry.value)), hint = box.querySelector<HTMLElement>('[data-el="hint"]')!, error = box.querySelector<HTMLElement>('[data-el="error"]')!;
  const cut = !held && field ? laid(field).cut : false, words = cut ? 'Too long: the end is cut off on the page.' : field?.most && !held && entry.value.length >= field.most ? `No more than ${field.most} letters go in here.` : '';
  entry.setCustomValidity(cannot(not));
  if (hint.textContent !== words) hint.textContent = words;
  hint.hidden = !words || !!not.length;
  error.textContent = entry.validationMessage; error.hidden = !not.length;
  if (not.length) entry.setAttribute('aria-invalid', 'true'); else entry.removeAttribute('aria-invalid');
}
/** What was written since the field came is one step. */
function settle(): void {
  if (!entry || write.hidden && shown !== 'numbers') return;
  if (held?.kind === 'text') {
    const p = held, from = String(before), to = p.text;
    if (from === to) return;
    before = to;
    const goes = (v: string) => () => { p.text = v; fit(p); hold(p, false); };
    did(steps, { words: 'Text', back: goes(from), forward: goes(to) });
  } else if (field?.kind === 'text') {
    const from = before, to = values.get(field.name) ?? '';
    before = to;
    if (!same(from, to)) { values.set(field.name, from); change(field, from, to); }
  }
}
/** This field is on: its words stand under the page, and one sees where it is. */
function choose(f: Field, byHand = false): void {
  settle();
  const was = field, mine = run;
  held = null; delete desk.dataset.box; delete desk.dataset.fresh;
  field = f; before = values.get(f.name) ?? '';
  if (was && was.page === page) drawField(was);
  face('field'); fill();
  const all = order(), i = all.indexOf(f), keys = row;
  for (const [value, off] of [['before', i <= 0], ['after', i < 0 || i === all.length - 1]] as const) keys.querySelector(`[value="${value}"]`)!.setAttribute('aria-disabled', String(off));
  if (f.kind === 'text' && (byHand || document.activeElement !== entry)) entry?.focus({ preventScroll: true });
  else if (f.kind === 'choice') write.querySelector('select')!.focus({ preventScroll: true });
  else if (f.kind === 'tick' && !byHand) at('tick').focus({ preventScroll: true });
  const see = () => { if (mine === run && field === f) { drawField(f); near(f, byHand); } };
  if (f.page === page) see(); else void turnTo(f.page).then(see);
}
const READ = 1.25; // px for a point: at this size one reads a form
/** Brings a field into view, and nearer when it is too small to read. */
function near(f: Field, byHand: boolean): void {
  if (byHand && f.kind === 'tick') return;
  closer(f.x, f.y, f.wide, f.high);
  const g = marks.querySelector(`[data-id="${f.id}"]`);
  if (g) show(sheet, g as unknown as HTMLElement);
}
function closer(x: number, y: number, wide: number, high: number): void {
  const now = placeOf(sheet);
  if (now.scale >= READ * .8) return;
  const fits = view.clientWidth * .92 / wide, want = Math.max(now.scale, Math.min(READ, Math.max(fits, .7)));
  look(sheet, { zoom: now.zoom * want / now.scale, x: Math.min(1, (x + wide / 2) / size.wide), y: Math.min(1, (y + high / 2) / size.high) });
  void ink(want);
}
// the keyboard of a phone takes half of the window: the field that is on stays large enough to read, and in view
new ResizeObserver(() => { if (field && field.page === page && document.activeElement === entry && content.dataset.now === 'ready') near(field, false); }).observe(view);
function step(by: number): void { const all = order(), next = all[field ? all.indexOf(field) + by : 0]; if (next) choose(next); }
/** Nothing is on: the words of the file are back. */
function close(focus = true): void {
  settle();
  const was = field, came = shown === 'sign' ? 'sign' : shown === 'page' ? 'page' : !held ? 'first' : held.date ? 'date' : held.kind;
  field = null; held = null; entry = null; delete desk.dataset.box; delete desk.dataset.fresh;
  if (was && was.page === page) drawField(was);
  face('about');
  // back to the key that one came from
  if (focus) ([...under.querySelectorAll<HTMLElement>(`[value="${came}"]`)].find(b => b.checkVisibility()) ?? view).focus({ preventScroll: true });
}

// ---- a text or a mark beside the fields
const START = 11;
function drawPut(p: Put): void {
  const thing = p.box.querySelector<SVGSVGElement>('[data-el="thing"]')!, { wide } = boxOf(p.box);
  if (p.ink) { thing.setAttribute('viewBox', `0 0 ${p.ink.wide} ${p.ink.high}`); thing.replaceChildren(svg('image', { href: p.ink.at, width: p.ink.wide, height: p.ink.high })); return; }
  if (p.kind === 'mark') { thing.setAttribute('viewBox', '0 0 1 1'); thing.replaceChildren(shapeOf(p.shape, 1)); return; }
  thing.replaceChildren(...linesOf(p, wide).map(l => { const t = svg('text', { x: l.x, y: l.y, 'font-size': p.size }); t.textContent = l.text; return t; }));
}
const linesOf = (p: Put, wide: number) => lay(own!, p.text, { wide, high: 1e6, many: true, size: p.size, air: 2 }).lines;
/** The box is as high as its words, and as wide, until a person gives it a width. */
function fit(p: Put): void {
  if (p.kind === 'text') {
    const b = boxOf(p.box), room = size.wide - b.x, widest = Math.max(...p.text.split('\n').map(l => own!.wide(l))) * p.size / 1000 + 4.5;
    const wide = p.wide ? b.wide : Math.min(room, Math.max(p.text ? 12 : 90, Math.ceil(widest)));
    put(p.box, { wide, high: Math.min(size.high, linesOf(p, wide).length * p.size * LINE + 2) });
    p.box.ariaLabel = p.text.trim() ? short(p.text.trim()) : 'An empty text';
  } else p.box.ariaLabel = p.kind === 'sign' ? 'A signature' : p.shape === 'tick' ? 'A tick' : 'A cross';
  drawPut(p); ready();
}
/** This text or mark is on. */
function hold(p: Put, focus = true): void {
  if (held !== p) settle();
  const was = field;
  field = null; held = p; before = p.text;
  if (was && was.page === page) drawField(was);
  const see = () => {
    desk.dataset.box = p.kind; desk.toggleAttribute('data-fresh', p.fresh);
    if (p.box.isConnected && !p.box.hasAttribute('data-on')) { for (const o of puts) o.box.toggleAttribute('data-on', o === p); sync(desk); }
  };
  if (p.page === page) see(); else void turnTo(p.page).then(see);
  at('letters-field').hidden = p.kind !== 'text';
  if (shown !== 'numbers') face('mark');
  fill();
  if (focus && p.kind === 'text' && shown === 'mark') entry?.focus({ preventScroll: true });
}
/** It was put in the middle, and waits for the press that says where it goes. Until then no other text or mark takes the press (app.css). */
const settled = (p: Put) => { p.fresh = false; delete desk.dataset.fresh; };
const NAMES: Record<Put['kind'], string> = { text: 'A text', mark: 'A tick', sign: 'The signature' };
function add(kindOf: Put['kind'], { text = '', ink = null }: { text?: string; ink?: Ink | null } = {}): void {
  const box = make('div', ''), now = placeOf(sheet), last = puts.findLast(p => p.kind === kindOf), date = !!text, name = date ? 'The date' : NAMES[kindOf];
  settle();
  box.dataset.el = 'box'; box.dataset.mode = 'light'; box.dataset.section = 'edit'; box.setAttribute('role', 'group'); box.tabIndex = 0;
  box.dataset.least = kindOf === 'mark' ? '5' : '10';
  if (kindOf !== 'text') box.dataset.keep = '';
  const thing = svg('svg', { 'data-el': 'thing' }), grips = make('div', '');
  grips.dataset.el = 'grips'; grips.setAttribute('aria-hidden', 'true');
  for (const way of kindOf !== 'text' ? ['top left', 'top right', 'bottom right', 'bottom left'] : ['left', 'right']) { const g = make('span', ''); g.dataset.el = 'grip'; g.dataset.way = way; grips.append(g); }
  box.append(thing, grips);
  const p: Put = { box, page, kind: kindOf, text, size: last?.size ?? START, shape: last?.shape ?? 'tick', wide: false, fresh: true, date, ink };
  const [w, high] = ink ? sizeOf(ink) : kindOf === 'mark' ? Array<number>(2).fill(last ? boxOf(last.box).wide : 14) : [90, p.size * LINE + 2];
  Object.assign(box.dataset, { x: String(Math.max(0, Math.round(now.x * size.wide - w! / 2))), y: String(Math.max(0, Math.round(now.y * size.high - high! / 2))), wide: String(w), high: String(high), turn: '0' });
  const comes = () => { puts.push(p); if (p.page === page) view.append(box); for (const o of puts) o.box.toggleAttribute('data-on', o === p); sync(desk); fit(p); if (shown !== 'mark') face('mark'); hold(p, kindOf === 'text' && !date); };
  comes();
  // the date has its words already, so no keyboard comes up: the box itself takes the keys
  if (ink || date) box.focus({ preventScroll: true });
  live.textContent = `${name} is in the middle of the page. Press the place where it goes, or move it with the arrows.`;
  did(steps, { words: name, back: () => away(p), forward: comes });
}
/** The date goes into the field that a person pressed, and no box stands over it. */
function into(p: Put, f: Field, date: string): void {
  const from = values.get(f.name) ?? '', goes = () => { away(p); set(f.name, date); choose(f); live.textContent = `The date is in the field ${short(f.label)}. Undo brings back what was there.`; };
  goes();
  did(steps, { words: 'The date', back: () => { set(f.name, from); puts.push(p); if (p.page === page) view.append(p.box); sync(desk); fit(p); hold(p, false); }, forward: goes });
}

// ---- the signature. It is drawn or typed on its own door over the page, and goes on the page as a picture
const inks: string[] = [], WIDE = 150, HIGH = 60; // points: how large a signature is on a form at the most, when it comes
const sizeOf = ({ wide, high }: Ink) => { const by = Math.min(WIDE / wide, HIGH / high, size.wide * .5 / wide); return [Math.round(wide * by), high / wide * Math.round(wide * by)]; };
function openPen(): void { if (field || held || shown === 'page') close(false); face('sign'); listKept(); signature.querySelector<HTMLElement>('[data-el="way"]:checked')?.focus({ preventScroll: true }); }
/** The signature is on the page with the press, so that the next press can say where it goes. Only letters that are still on their way are waited for. */
async function putInk(): Promise<void> {
  const mine = run, wait = lettersOf(signature);
  if (wait) { await wait; if (mine !== run || shown !== 'sign') return; }
  const ink = inkOf(signature);
  if (!ink) { live.textContent = 'This browser made no picture of the signature. Try again.'; return; }
  const src = URL.createObjectURL(new Blob([ink.bytes], { type: 'image/png' }));
  inks.push(src);
  add('sign', { ink: { ...ink, at: src } });
}
/** Those that a person kept: a press takes one, the X takes it off the device. With KEEPS off nothing of this is there (kept.ts). */
function listKept(says = ''): void {
  if (!KEEPS) return;
  at('kept').hidden = false; at('kept-says').textContent = says;
  const { is } = signatureOf(signature);
  at('kept').querySelector('[value="keep"]')!.setAttribute('aria-disabled', String(is === 'empty'));
  at('kept-list').replaceChildren(...kept(localStorage).map((one, i) => {
    const li = make('li', ''), use = make('button', '') as HTMLButtonElement, gone = make('button', '') as HTMLButtonElement, seen = svg('svg', { viewBox: '0 0 600 300', 'aria-hidden': 'true' });
    for (const b of [use, gone]) { b.type = 'button'; b.dataset.part = 'button'; }
    use.ariaLabel = one.is === 'typed' ? `Use the signature ${one.words}` : `Use the drawn signature ${i + 1}`;
    if (one.is === 'typed') use.textContent = one.words; else { seen.append(svg('path', { d: one.path })); use.append(seen); }
    use.addEventListener('click', () => { sign(signature, one); listKept(); ready(); main.focus({ preventScroll: true }); });
    gone.dataset.sign = 'cross'; gone.ariaLabel = `Take ${one.is === 'typed' ? one.words : `signature ${i + 1}`} off this device`;
    gone.addEventListener('click', () => { unkeep(localStorage, one); listKept('It is gone from this device.'); at('kept').querySelector<HTMLElement>('[value="keep"]')!.focus({ preventScroll: true }); });
    li.append(use, gone);
    return li;
  }));
}
function keepIt(): void {
  const now = signatureOf(signature);
  if (now.is === 'empty') return;
  listKept({ kept: 'It stays in this browser until you take it away.', full: 'There is room for four. Take one away first.', failed: 'This browser keeps nothing for hikite.' }[keepInk(localStorage, now as Kept)]);
}
// the keyboard of a phone comes up: the name that one types stays in sight
new ResizeObserver(() => { const on = document.activeElement; if (on instanceof HTMLInputElement && on.type === 'text' && pen.contains(on)) on.scrollIntoView({ block: 'nearest' }); }).observe(pen);
signature.addEventListener('partchange', () => { if (shown === 'sign') { ready(); listKept(); } });
function away(p: Put): void { puts = puts.filter(o => o !== p); p.box.remove(); sync(desk); if (held === p) { held = null; entry = null; close(false); } if (pdf && p.page !== page) void turnTo(p.page); ready(); }
desk.addEventListener('partchange', e => {
  if (e.target !== desk) return;
  const { box, from, x, y, wide, high } = (e as CustomEvent).detail, p = puts.find(o => o.box === box);
  if (!p) return;
  const sized = Math.abs(wide - from.wide) > .01, was = p.wide, to = { x, y, wide, high };
  settled(p);
  if (sized && p.kind === 'text') p.wide = true;
  if (held === p) fill();
  queueMicrotask(() => { fit(p); });
  const goes = (b: object, w: boolean) => () => { p.wide = w; put(p.box, b); fit(p); hold(p, false); };
  did(steps, { words: sized ? 'The size' : 'The place', back: goes({ x: from.x, y: from.y, wide: from.wide, high: from.high }, was), forward: goes(to, p.wide) });
});
/** Today as this device writes it; a person can change it as any text. */
const today = () => { const now = new Date(), words = clean(now.toLocaleDateString(undefined, { day: '2-digit', month: '2-digit', year: 'numeric' })); return lacks(own!, words).length ? now.toLocaleDateString('en-GB') : words; };
addEventListener('keydown', e => { if (e.key === 'Escape' && shown === 'sign' && !e.defaultPrevented && pen.contains(document.activeElement)) { e.preventDefault(); close(); } });
desk.addEventListener('focusin', e => { const box = (e.target as Element).closest<HTMLElement>('[data-el="box"]'), p = box && puts.find(o => o.box === box); if (p && held !== p) hold(p, false); });
desk.addEventListener('keydown', e => { if ((e.key === 'Delete' || e.key === 'Backspace') && held && e.target === held.box) { e.preventDefault(); drop(held); } });
// letters typed on the box of a text go into the text; the box can turn with R, and nothing turns here
desk.addEventListener('keydown', e => {
  if (!held || e.target !== held.box || e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
  if (held.kind === 'text') { e.stopPropagation(); if (shown === 'numbers') { face('mark'); fill(); } entry?.focus({ preventScroll: true }); entry?.setSelectionRange(entry.value.length, entry.value.length); }
  else if (e.key.toLowerCase() === 'r') { e.stopPropagation(); e.preventDefault(); }
}, true);
function drop(p: Put): void { away(p); view.focus({ preventScroll: true }); did(steps, { words: 'Away', back: () => { puts.push(p); if (p.page === page) view.append(p.box); sync(desk); fit(p); hold(p, false); }, forward: () => away(p) }); }

write.addEventListener('submit', e => { e.preventDefault(); if (field) step(1); });
write.addEventListener('input', () => {
  if (held?.kind === 'text' && entry) { held.text = clean(entry.value); fit(held); judge(); }
  else if (field?.kind === 'text' && entry) { values.set(field.name, clean(entry.value)); for (const f of placesOf(field.name)) if (f.page === page) drawField(f); judge(); ready(); }
});
write.addEventListener('change', e => {
  if (e.target instanceof HTMLSelectElement) { if (field?.kind === 'choice') change(field, values.get(field.name) ?? [], [...e.target.selectedOptions].map(o => o.value).filter((v, _, all) => v !== '' || all.length > 1)); }
  else settle();
});
letters.addEventListener('change', () => {
  const p = held, to = Math.min(72, Math.max(5, Math.round(Number(letters.value)) || START));
  if (!p || p.size === to) return;
  const from = p.size, goes = (v: number) => () => { p.size = v; letters.value = String(v); fit(p); hold(p, false); };
  p.size = to; fit(p);
  did(steps, { words: 'The letters', back: goes(from), forward: goes(to) });
});
pageField.addEventListener('change', () => { const to = Math.round(Number(pageField.value)) - 1; if (!pdf || to === page) return; if (!(to >= 0 && to < pdf.pages)) { pageField.value = String(page + 1); return; } if (field || held) close(false); void turnTo(to).then(() => { live.textContent = `Page ${page + 1} of ${pdf?.pages}`; }); });

/** Opens the window with the files. It is a window of its own: the input of the library keeps its file, and an input says nothing when the same file is picked twice. */
function pick(): void { picker.click(); }
/** The library leaves out a file that it holds already. Here it is read again. */
function isSame(f: File | undefined): f is File { const was = item?.file; return !!f && !!was && f.name === was.name && f.size === was.size && f.lastModified === was.lastModified; }
function bring(one: File): void {
  if (isSame(one)) return void take(item!);
  const box = new DataTransfer();
  box.items.add(one);
  file.files = box.files;
  file.dispatchEvent(new Event('input', { bubbles: true }));
}
picker.addEventListener('change', () => { const [one] = picker.files ?? []; picker.value = ''; if (one) bring(one); });
addEventListener('drop', e => { if (isSame(e.dataTransfer?.files[0])) void take(item!); }, true);
addEventListener('paste', e => { if (isSame(e.clipboardData?.files[0])) void take(item!); }, true);
at('area').addEventListener('click', e => { if ((e.target as Element).closest('label, #file')) e.preventDefault(); });

// ---- the work
let frame = 0, share = 0;
const stopWalk = () => cancelAnimationFrame(frame);
/** The edge slides to where the work is. */
function walk(goal: number): Promise<void> {
  stopWalk();
  const from = share, start = performance.now(), mine = item, time = still.matches ? 0 : TIME;
  return new Promise(ok => {
    const tick = (t: number) => {
      const part = time ? Math.min(1, Math.max(0, (t - start) / time)) : 1;
      share = from + (goal - from) * (1 - (1 - part) ** 3);
      if (!went(mine!, share)) return;
      tool.toggleAttribute('data-late', share > .6);
      if (part < 1) frame = requestAnimationFrame(tick); else ok();
    };
    tick(start);
  });
}
/** All that goes into the file. */
function plan(): Plan {
  const changes: Change[] = [], names = new Set<string>();
  for (const f of about!.fields) {
    const is = values.get(f.name) ?? '';
    // a form can leave the drawing of its words to the reader. The new one has them drawn, so nothing that was there goes
    if (names.has(f.name) || same(is, first.get(f.name)) && !(draws && f.kind !== 'tick' && String(is))) continue;
    names.add(f.name);
    if (isUnseen(f)) continue;
    const all = placesOf(f.name), places = all.filter(p => p.kind !== 'tick').map(p => { const { size, lines } = laid(p), side = p.turn % 180; return { ref: p.id, wide: side ? p.high : p.wide, high: side ? p.wide : p.high, turn: p.own, colour: p.colour, size, lines }; });
    // on a page that lies on its side the place is measured as one sees it, and written as it lies in the file
    if (f.kind === 'tick') changes.push({ kind: 'tick', on: all.find(isOn)?.id ?? null, places: all.map(p => p.id) });
    else if (f.kind === 'choice') changes.push({ kind: 'choice', value: is as string[], at: (is as string[]).map(v => f.options.findIndex(o => o.value === v)).filter(i => i >= 0).sort((a, b) => a - b), places });
    else changes.push({ kind: 'text', value: f.options.find(o => o.words === is)?.value ?? String(is), places });
  }
  const out: Mark[] = [];
  for (const p of puts) { const b = boxOf(p.box); if (p.ink) out.push({ page: p.page, x: b.x, y: b.y, wide: b.wide, high: b.high, picture: p.ink.bytes }); else if (p.kind === 'mark') out.push({ page: p.page, x: b.x, y: b.y, wide: b.wide, shape: p.shape }); else if (p.text.trim()) out.push({ page: p.page, x: b.x, y: b.y, lines: linesOf(p, b.wide), size: p.size }); }
  return { changes, marks: out, views: {} };
}
const cuts = () => new Set(about!.fields.filter(f => f.kind === 'text' && !f.locked && !same(values.get(f.name), first.get(f.name)) && laid(f).cut).map(f => f.name)).size;
class Wrong extends Error {}
class Covered extends Error {}
/** Opens the new file as another reader does, and looks for all that a person wrote. */
async function check(bytes: ArrayBuffer, made: Plan): Promise<Open> {
  const again = await openPdf(bytes).catch(() => { throw new Wrong(); });
  try {
    if (again.pages !== pdf!.pages) throw new Wrong();
    if (made.changes.length) {
      const { values: now, fields } = await again.fields(), names = new Map(fields.map(f => [f.id, f.name]));
      for (const c of made.changes) { const id = c.kind === 'tick' ? c.places[0]! : c.places[0]!.ref, name = names.get(id); if (!name || !same(now.get(name), values.get(name))) throw new Wrong(); }
    }
    for (const at of new Set(made.marks.map(m => m.page))) {
      const words = await again.words(at);
      for (const m of made.marks) if (m.page === at && 'lines' in m) for (const l of m.lines) if (!words.includes(plain(l.text))) throw new Wrong();
    }
    for (const m of made.marks) if ('picture' in m && !await again.shows(m.page, m, m.picture)) throw new Covered();
    return again;
  } catch (e) { again.close(); throw e; }
}
/** A picture of a page, for the door of the result. */
async function picture(from: Open, of: number): Promise<Blob> {
  const canvas = document.createElement('canvas'), one = await from.sheet(of);
  await from.draw(of, canvas, Math.min(3, 1600 / Math.max(one.wide, one.high)));
  const blob = await new Promise<Blob | null>(ok => canvas.toBlob(ok, 'image/png'));
  canvas.width = canvas.height = 0;
  if (!blob) throw new Error('no picture');
  return blob;
}
function back(why: string): void { stopWalk(); rest(); failed(item!, why); go('ready'); if (field || held) close(false); note(why); }
async function start(): Promise<void> {
  settle();
  if (!item || !pdf || !form || !about || !changed()) return;
  // letters that the typeface has not stop the work, and one sees where they are
  const odd = about.fields.find(f => f.kind !== 'tick' && !same(values.get(f.name), first.get(f.name)) && lacks(own!, wordsOf(f)).length), oddPut = puts.find(p => lacks(own!, p.text).length);
  if (odd) return choose(odd, true);
  if (oddPut) { if (shown === 'numbers') face('mark'); return hold(oddPut); }
  about.unseen = unseen();
  const from = form, mine = ++run, late = () => mine !== run, made = plan(), end = cuts(), open = pdf, was = from.slice(0, from.size, 'application/pdf');
  share = 0; stopWalk(); note('');
  way.removeAttribute('data-is');
  went(item!, 0);
  go('working');
  try {
    for (const at of new Set(made.marks.map(m => m.page))) made.views[at] = (await open.sheet(at)).view;
    if (late()) return;
    void walk(.3);
    const answer = await ask({ do: 'write', file: from, plan: made, letters: ownBytes! });
    if (late()) return;
    if (!('done' in answer)) return back('The new PDF could not be written. The original is not changed.');
    void walk(.6);
    const file = new File([answer.done], newName(from.name), { type: 'application/pdf' }), again = await check(await file.arrayBuffer(), made);
    const of = made.marks.length || !made.changes.length ? Math.min(...made.marks.map(m => m.page), Infinity) : Infinity, touched = Math.min(of, ...about.fields.filter(f => !same(values.get(f.name), first.get(f.name))).map(f => f.page));
    const old = await openPdf(await from.arrayBuffer()).catch(() => null);
    const pictures = old ? await Promise.all([picture(again, touched), picture(old, touched)]).catch(() => null) : null;
    again.close(); old?.close();
    if (late()) return;
    await walk(1);
    if (late()) return;
    const loses = [...lost(about), ...end ? [end === 1 ? 'The end of a text that is longer than its place: one sees only the start' : `The end of ${end} texts that are longer than their place: one sees only the start`] : []];
    if (await result.show({ file, was, size: pagesOf(open.pages), lost: loses, seen: false, ...pictures && { pages: { pictures, names: ['filled in', 'original'] } } }) && !late()) { arrived(item!); go('result'); }
  } catch (e) { if (!late()) back(e instanceof Covered ? 'The signature is not seen whole in the new PDF, so it is not kept. Move the signature to a free place. The original is not changed.' : e instanceof Wrong ? 'The new PDF was not right when it was opened again, so it is not kept. The original is not changed.' : 'The new PDF could not be made. The original is not changed.'); }
}

// ---- what one presses
mount(document);
face('about');
tool.addEventListener('partchange', e => {
  const { what, items, value } = (e as CustomEvent).detail;
  if (e.target === tool && what === 'add' && items[0]) queueMicrotask(() => void take(items[0]));
  else if (e.target === at('shape') && held && held.shape !== value) { const p = held, from = p.shape, goes = (s: Put['shape']) => () => { p.shape = s; fit(p); hold(p, false); }; p.shape = value; fit(p); did(steps, { words: value === 'tick' ? 'A tick' : 'A cross', back: goes(from), forward: goes(value) }); }
});
const ACTS: Record<string, () => void> = {
  choose: pick, make: () => void start(), stop: () => { ++run; back('Stopped. The original is not changed.'); },
  first: () => { const all = order(), next = all.find(f => f.page >= page) ?? all[0]; if (next) choose(next); }, before: () => step(-1), after: () => step(1), close: () => close(),
  text: () => add('text'), mark: () => add('mark'), date: () => add('text', { text: today() }), sign: openPen, put: () => void putInk(), keep: keepIt,
  page: () => { close(false); face('page'); at('close').focus({ preventScroll: true }); }, delete: () => { if (held) drop(held); },
  place: () => { if (!held) return; settle(); face(shown === 'numbers' ? 'mark' : 'numbers'); if (shown === 'mark') fill(); else sync(desk); },
};
tool.addEventListener('click', e => {
  const button = (e.target as Element).closest('button');
  if (!button || button.getAttribute('aria-disabled') === 'true') return;
  if (button === at('tick')) { if (field) press(field); return; }
  ACTS[button.value]?.();
});
// a press on Before and Next leaves the focus where one writes, and with it the keyboard of a phone
row.addEventListener('mousedown', e => { if ((e.target as Element).closest('[value="before"], [value="after"]')) e.preventDefault(); });
document.head.append(Object.assign(document.createElement('link'), { rel: 'license', href: licenceAt }));
offline();
void toolsOf('../').catch(() => null).then(tools => bar(tools, '../'));
// a file that a person chose in a home comes with the page
void passed().then(from => { if (from && !item) { given = from.name; bring(from); } });
