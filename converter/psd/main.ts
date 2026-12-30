// The page of the tool: the file first, then what it can become and what is lost, then the work. The result has its own page, kit/result.ts.
import '../../lib/button.js';
import '../../lib/choice.js';
import '../../lib/field.js';
import '../../lib/progress.js';
import { mount, sync } from '../../lib/core.js';
import { sizeOf } from '../../lib/file-preview.js';
import { arrived, failed, went, type UploadItem } from '../../lib/upload.js';
import { remember } from '../../kit/last.ts';
import { bar, toolsOf } from '../../kit/bar.ts';
import { keep, offline } from '../../kit/offline.ts';
import { pair } from '../../kit/pair.ts';
import { passed } from '../../kit/pass.ts';
import { resultPage } from '../../kit/result.ts';
import { about, layerNames, NAME, newName, refusal, type Facts, type Goal } from './words.ts';
import licence1 from './ag-psd/LICENSE-ag-psd-reader.txt?url&no-inline';
import licence2 from './ag-psd/LICENSE-base64-js.txt?url&no-inline';
import licence3 from './ag-psd/LICENSE-fflate.txt?url&no-inline';
import licence4 from './ag-psd/LICENSE-pdf.js-colours.txt?url&no-inline';
import type { Answer, Ask } from './work.ts';

const TYPE = 'image/vnd.adobe.photoshop', ACCEPT = `${TYPE},.psd,.psb`;
type Now = 'start' | 'reading' | 'ready' | 'unread' | 'working' | 'result';
interface Item extends UploadItem { file: File; row: HTMLElement }
const at = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const content = at('content'), tool = at('tool'), stage = at('stage'), file = at<HTMLInputElement>('file'), picker = at<HTMLInputElement>('pick'), live = at('live'), leaf = at('leaf'), become = at('become'), main = at<HTMLButtonElement>('main'), more = at('more'), stop = at('stop'), way = at('way'), said = way.querySelector<HTMLElement>('[data-el="said"]')!;
const rows = tool.querySelector<HTMLElement>('[data-el="rows"]')!, size = tool.querySelector<HTMLElement>('[data-el="size"]')!;
const still = matchMedia('(prefers-reduced-motion: reduce)'), TIME = 680, PLATE = 520;
/** The curve of the door: front/design/tokens.json, as the look has it. */
const CURVE = getComputedStyle(document.documentElement).getPropertyValue('--a-ease').trim() || 'ease';

/** The picture of the stage. It stands in the page only while there is one. */
const photo = Object.assign(new Image(), { id: 'photo', alt: '' });
let item: Item | null = null, facts: Facts | null = null, to: Goal = 'picture', look: Blob | undefined, turn = 0;
let given = ''; // the name of the file that a home gave: the home has written it to the last list

// ---- the movement: only edges move
// what stands under the stage on each screen. `data-off` is of this page: the library uses `hidden` for the rows and the progress, as a file comes
/** On the page of the pair (PSD to PNG). */
const ready = pair();
const SHOWS: Record<Now, HTMLElement[]> = { start: [at('note'), main], reading: [rows, more, main], ready: [become, rows, more, main], unread: [rows, main], working: [way, stop], result: [] };
/** The last screen. What a person drops there comes in here. */
const result = resultPage(tool, { id: 'psd', another: f => f ? bring(f) : pick() });
let lent = false; // "Another file" has the focus only while a file is read
const slides = new Map<HTMLElement, Animation>();
function slide(el: HTMLElement, from: string, goal: string, end?: () => void, time = TIME): void {
  slides.get(el)?.cancel();
  if (still.matches || from === goal) { slides.delete(el); end?.(); return; }
  const move = el.animate([{ translate: from }, { translate: goal }], { duration: time, easing: CURVE, fill: 'both' });
  slides.set(el, move);
  move.onfinish = () => { slides.delete(el); end?.(); move.cancel(); };
}
/** A panel of the stage comes from its side, or goes back to it. `side`: -1 left, 1 right. */
function panel(el: HTMLElement, on: boolean, side: number): void {
  const was = !el.hidden, x = was ? el.getBoundingClientRect().left - (el.offsetParent?.getBoundingClientRect().left ?? 0) - el.offsetLeft : 0;
  if (on === was && !slides.has(el)) return;
  el.hidden = false; el.inert = !on;
  const out = side * (side < 0 ? el.offsetLeft + el.offsetWidth : stage.offsetWidth - el.offsetLeft);
  slide(el, `${was ? x : out}px 0px`, on ? '0px 0px' : `${out}px 0px`, () => { el.hidden = !on; });
}
/** The next screen. What was there slides to its new place; what is new comes over the foot of the window. */
function go(next: Now): void {
  const blocks = [...new Set(Object.values(SHOWS).flat())], old = new Map(blocks.filter(b => b.getClientRects().length).map(b => [b, b.getBoundingClientRect()])), high = stage.getBoundingClientRect().height, focused = document.activeElement as HTMLElement | null;
  content.dataset.now = next;
  if (next !== 'result') result.hide();
  // a new press takes over in the middle of a slide: the places of before are read, now those of rest count
  for (const b of [...blocks, said]) { slides.get(b)?.cancel(); slides.delete(b); }
  for (const b of blocks) b.toggleAttribute('data-off', !SHOWS[next].includes(b));
  if (next === 'result') return; // its page lies over all of this
  const foot = tool.getBoundingClientRect().bottom, wide = matchMedia('(min-width: 900px)').matches;
  for (const b of blocks) if (b.getClientRects().length) {
    const top = b.getBoundingClientRect().top, from = `0px ${(old.get(b)?.top ?? foot) - top}px`;
    // the edge over the photo hangs on the progress, so only its words slide
    slide(b === way ? said : b, from, '0px 0px');
  }
  // the stage lies under them and keeps its larger height while they slide
  if (!wide && !still.matches && high > stage.offsetHeight) stage.animate([{ height: `${high}px` }, { height: `${high}px` }], { duration: TIME });
  panel(at('have'), next === 'start', -1);
  panel(leaf, next === 'ready' || next === 'unread', 1);
  // the focus stays with what one can press now. While a file is read that is "Another file", and after it the choice again
  if (next === 'reading' && focused && [main, stop].includes(focused as HTMLButtonElement) || next === 'reading' && focused?.closest('#stage, .result')) { lent = true; more.focus({ preventScroll: true }); return; }
  if (lent && focused === more) (next === 'ready' ? become.querySelector<HTMLElement>('[aria-checked="true"]') : main)?.focus({ preventScroll: true });
  lent = false;
  if (focused && focused !== document.body && !focused.checkVisibility() || focused?.closest('[inert]')) (next === 'working' ? stop : next === 'ready' ? become.querySelector<HTMLElement>('[aria-checked="true"]') : main)?.focus({ preventScroll: true });
}
/** New words slide over the old ones, as a plate. */
function plate(...parts: Node[]): void {
  const box = at('plates'), old = [...box.children], one = document.createElement('div');
  one.className = 'plate';
  one.append(...parts);
  box.append(one);
  for (const o of old) o.setAttribute('aria-hidden', 'true');
  const gone = () => old.forEach(o => o.remove());
  if (old.length && !leaf.hidden && !leaf.inert) slide(one, '0px 100%', '0px 0px', gone, PLATE); else gone();
}
const make = (tag: string, words: string, name = '') => Object.assign(document.createElement(tag), { textContent: words, className: name });

// ---- the file comes in
let worker: Worker | null = null;
const rest = () => { worker?.terminate(); worker = null; };
/** Asks the worker, and gives its answers. The one before is over: nobody waits for it. */
function ask(question: Ask, heard: (answer: Exclude<Answer, { used: string }> | { bad: 'off' }) => void): void {
  rest();
  const mine = worker = new Worker(new URL('./work.ts', import.meta.url), { type: 'module' });
  let spoke = false; // one that never spoke did not load
  mine.onmessage = ({ data }: MessageEvent<Answer>) => { spoke = true; if ('used' in data) keep(data.used); else if (worker === mine) heard(data); };
  mine.onerror = () => { if (worker === mine) heard({ bad: spoke ? 'large' : 'off' }); };
  mine.postMessage(question);
}
let address = '';
function show(blob: Blob | null): void {
  const last = address;
  address = blob ? URL.createObjectURL(blob) : '';
  if (address) { photo.src = address; if (!photo.isConnected) at('nope').before(photo); } else { photo.remove(); photo.removeAttribute('src'); }
  if (last) URL.revokeObjectURL(last);
}
function refuse(why: string): void {
  facts = null;
  show(null);
  at('nope').textContent = '?';
  at('nope').hidden = false;
  plate(make('p', 'hikite cannot turn this file', 'small'), make('p', why, 'why'));
  leaf.ariaLabel = 'Why not';
  live.textContent = `hikite cannot turn this file. ${why}`;
  main.disabled = false; main.value = 'choose'; main.textContent = 'Choose another';
  main.dataset.plus = '';
  go('unread');
}
const WHY = {
  unread: 'The browser could not read this file. Try it again, or copy it to this device first.',
  load: 'The part that opens a PSD did not load. Go online one time and try again: then it stays on this device.',
  large: 'There is not enough room in this browser for a file of this size.',
  wrong: 'The new file was not right when it was opened again, so it is not kept.',
};
async function take(next: Item): Promise<void> {
  const mine = ++turn;
  stopWalk(); rest();
  // from here nothing goes with what is known of the file before
  item = next; facts = null;
  way.toggleAttribute('data-off', true);
  at('name').textContent = next.file.name;
  size.textContent = sizeOf(size, next.file.size);
  show(null); at('nope').hidden = true; main.value = ''; main.disabled = true; main.textContent = 'Opening the file'; live.textContent = 'Opening the file'; go('reading');
  const good = next.file.slice(0, next.file.size, TYPE);
  // the first bytes say what it is: a film of 4 GB is not read for that
  const start = await good.slice(0, 4).text().catch(() => null);
  if (mine !== turn) return;
  if (start === null) return refuse(WHY.unread);
  if (start !== '8BPS') return refuse(refusal(next.file.size ? 'other' : 'empty', ''));
  if (next.file.size > 1024 ** 3) return refuse(refusal('large', 'file'));
  ask({ do: 'look', file: good }, answer => {
    rest();
    if ('refused' in answer) return refuse(refusal(answer.refused, answer.says));
    if (!('facts' in answer)) return refuse('bad' in answer ? WHY[answer.bad === 'off' ? 'load' : answer.bad] : WHY.large);
    facts = answer.facts; look = answer.view;
    show(look ?? null);
    // with no flat picture the layers are what is left
    to = facts.head.flat !== 'yes' && facts.layers.length ? 'layers' : 'picture';
    become.replaceChildren(...(Object.keys(NAME) as Goal[]).map(k => { const b = make('button', NAME[k]) as HTMLButtonElement; b.type = 'button'; b.value = k; b.dataset.el = 'item'; b.setAttribute('aria-checked', String(k === to)); return b; }));
    sync(become);
    leaf.ariaLabel = 'Can become';
    choose(to);
    go('ready');
    if (next.file.name !== given) remember('psd', next.file.name);
  });
}
function choose(goal: Goal): void {
  if (!facts) return;
  to = goal;
  const { good, lost, no } = about(facts, goal), words = make('div', '', 'why');
  words.append(make('p', no || good));
  if (!no) {
    words.append(make('p', lost.length ? 'Lost or different' : 'Nothing is lost.', 'small'));
    if (lost.length) { const list = make('ul', ''); list.append(...lost.map(l => make('li', l))); words.append(list); }
    // the names of the layers, as they will stand in the ZIP. They come from a stranger's file: text only
    if (goal === 'layers') { const list = make('ul', '', 'layers'); list.append(...layerNames(facts.layers).map((_, i) => make('li', facts!.layers[i]!.name || 'layer'))); words.append(make('p', 'The layers, the top one first', 'small'), list); }
  }
  plate(make('p', 'can become', 'small'), make('p', goal === 'picture' ? 'PNG' : 'Layers', 'to'), words);
  live.textContent = `${NAME[goal]}. ${no || good}${no ? '' : lost.length ? ` Lost or different: ${lost.join('. ')}.` : ' Nothing is lost.'}`;
  main.value = 'convert'; main.disabled = !!no; main.textContent = goal === 'picture' ? 'Convert to PNG' : 'Take out the layers';
  delete main.dataset.plus;
}
/** Opens the window with the files. What comes in is judged by its bytes, never by its name. */
function pick(): void { picker.accept = ACCEPT; picker.click(); }
/** The library leaves out a file that it holds already. Here it is read again: it can become the other type now. */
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
// a press on the picture: the input of the library lies there, and takes a drop alone (app.css)
at('area').addEventListener('click', e => { if ((e.target as Element).closest('a')) return; e.preventDefault(); if (!(e.target as Element).closest('.panel') && content.dataset.now !== 'working') pick(); });

// ---- the work
let frame = 0;
const stopWalk = () => cancelAnimationFrame(frame);
/** The edge slides to where the work is: four steps, for the browser says no more. */
let shown = 0, free = 0; // free: from then on the panel is out of its way
function walk(goal: number, end?: () => void): void {
  stopWalk();
  const from = shown, start = Math.max(performance.now(), free), mine = item, time = still.matches ? 0 : TIME;
  const tick = (t: number) => {
    const part = time ? Math.min(1, Math.max(0, (t - start) / time)) : 1;
    shown = from + (goal - from) * (1 - (1 - part) ** 3);
    if (!went(mine!, shown)) return;
    tool.toggleAttribute('data-late', shown > .6);
    if (part < 1) frame = requestAnimationFrame(tick); else end?.();
  };
  tick(start);
}
function back(why: string): void { stopWalk(); rest(); failed(item!, why); go('ready'); way.removeAttribute('data-off'); }
function start(): void {
  if (!item || !facts) return;
  const { file: from } = item, goal = to;
  stopWalk(); shown = 0; free = performance.now() + (still.matches ? 0 : TIME / 2);
  way.removeAttribute('data-is');
  at('making').textContent = `Making ${goal === 'picture' ? 'a PNG' : 'the layers'}. Each picture is opened once, to check it. The PSD stays as it is.`;
  went(item!, 0);
  go('working');
  const was = from.slice(0, from.size, TYPE);
  ask({ do: 'turn', file: was, goal }, answer => {
    if ('step' in answer) return walk(answer.step);
    if ('refused' in answer) return back(`${refusal(answer.refused, answer.says)} The original is not changed.`);
    if ('bad' in answer) return back(`${WHY[answer.bad === 'off' ? 'load' : answer.bad]} The original is not changed.`);
    if (!('done' in answer)) return;
    rest();
    walk(1, () => {
      if (!facts) return;
      const { missed } = answer, lost = [...missed.length ? [`${missed.length === 1 ? 'A layer' : `${missed.length} layers`} that could not be read: ${missed.slice(0, 5).join(', ')}`] : [], ...about(facts, goal).lost];
      const file = new File([answer.done], newName(from.name, goal), { type: answer.done.type });
      // no browser draws a PSD: the flat picture that came out of it stands for the original
      void result.show({ file, was, size: answer.size, lost, seen: goal === 'picture', look: { file: answer.view, was: look } }).then(is => { if (is) { arrived(item!); go('result'); photo.remove(); } });
    });
  });
}

// ---- what one presses
mount(document);
if (ready) main.textContent = `Choose a ${ready.from}`;
tool.addEventListener('partchange', e => {
  const { what, items, value } = (e as CustomEvent).detail;
  if (e.target === become) choose(value);
  else if (what === 'add' && items[0]) queueMicrotask(() => void take(items[0]));
});
tool.addEventListener('click', e => {
  const button = (e.target as Element).closest('button');
  if (!button) return;
  if (button.closest('.formats') || button === more || button.value === 'choose') pick();
  else if (button.value === 'convert') start();
  else if (button.value === 'stop') back('Stopped. The original is not changed.');
});
void toolsOf('../').catch(() => null).then(tools => bar(tools, '../'));
// the licences go out with the engine
for (const href of [licence1, licence2, licence3, licence4]) document.head.append(Object.assign(document.createElement('link'), { rel: 'license', href }));
offline();
// a file that a person chose in a home comes with the page
void passed().then(from => { if (from && !item) { given = from.name; bring(from); } });
