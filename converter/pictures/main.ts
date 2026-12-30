// The page of the tool: the format first, then the file, then what it can become and what is lost, then the work. The result has its own page, kit/result.ts. DESIGN.md has the movement.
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
import { named, type Facts, type Goal, type Kind } from './file.ts';
import { about, count, isRead, isTooLarge, KINDS, NAME, newName, others, refusal, unread } from './words.ts';
import licence1 from './libwebp/LICENSE-jSquash.txt?url&no-inline';
import licence2 from './libwebp/LICENSE-libwebp.txt?url&no-inline';
import licence3 from './libheif/LICENSE-libheif.txt?url&no-inline';
import type { Answer, Ask } from './work.ts';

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
/** On the page of one pair: its format goes in, and the other one is chosen. */
const ready = pair(), IN = ready ? [ready.fromType as Kind] : KINDS;
let item: Item | null = null, facts: Facts | null = null, own = '', clear = false, to: Goal = 'image/jpeg', picked: Goal | null = ready?.toType as Goal ?? null, look: Blob | undefined, turn = 0;
let given = ''; // the name of the file that a home gave: the home has written it to the last list

// ---- the movement: only edges move
// what stands under the stage on each screen. `data-off` is of this page: the library uses `hidden` for the rows and the progress, as a file comes
const SHOWS: Record<Now, HTMLElement[]> = { start: [at('note'), main], reading: [rows, more, main], ready: [become, rows, more, main], unread: [rows, main], working: [way, stop], result: [] };
/** The last screen. What a person drops there comes in here. */
const result = resultPage(tool, { id: 'pictures', another: f => f ? bring(f) : pick(KINDS) });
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
function refuse(is: string, why: string): void {
  own = is; facts = null;
  show(null);
  at('nope').textContent = is || '?';
  at('nope').hidden = false;
  plate(make('p', 'hikite cannot turn this file', 'small'), make('p', why, 'why'));
  leaf.ariaLabel = 'Why not';
  live.textContent = `hikite cannot turn this file. ${why}`;
  main.disabled = false; main.value = 'choose'; main.textContent = 'Choose another';
  main.dataset.plus = '';
  go('unread');
}
async function take(next: Item): Promise<void> {
  const mine = ++turn, working = content.dataset.now === 'working';
  stopWalk(); rest();
  // from here nothing goes with what is known of the file before
  item = next; facts = null; own = '';
  way.toggleAttribute('data-off', true);
  at('name').textContent = next.file.name;
  size.textContent = sizeOf(size, next.file.size);
  const reads = () => { show(null); at('nope').hidden = true; main.value = ''; main.disabled = true; main.textContent = 'Opening the file'; live.textContent = 'Opening the file'; go('reading'); };
  // most files are read in a moment: only a slow one has a screen for it
  const slow = setTimeout(() => { if (mine === turn && !facts) reads(); }, 300);
  const no = (is: string, why: string) => { clearTimeout(slow); refuse(is, why); };
  if (working) reads();
  try {
    // the first bytes say what it is: a film of 4 GB is not read for that
    const is = named(new Uint8Array(await next.file.slice(0, 1024).arrayBuffer()));
    if (mine !== turn) return;
    if (!isRead(is)) return no(is, refusal(is, next.file.size));
    let says: Facts | null = null;
    ask({ do: 'look', file: next.file }, answer => {
      if ('says' in answer) {
        says = answer.says;
        if (says && !says.not && !isTooLarge(says)) return; // it is opened now
        rest();
        return no(is, !says ? refusal(is, next.file.size) : says.not ? unread(says.not) : refusal(is, next.file.size, says));
      }
      rest();
      if (!('clear' in answer)) return no(is, 'bad' in answer && (answer.bad === 'heic' || answer.bad === 'off' || answer.bad === 'unread') ? WHY[answer.bad] : refusal(is, next.file.size, 'bad' in answer && answer.bad === 'large' && says ? says : undefined));
      if (!says) return;
      const good = next.file.slice(0, next.file.size, says.type); // with its true type
      clearTimeout(slow);
      facts = says; clear = answer.clear; own = is; look = answer.view;
      at('nope').hidden = true;
      show(look ?? good);
      to = picked && picked !== says.type ? picked : others(says.type)[0]!;
      become.replaceChildren(...others(says.type).map(k => { const b = make('button', NAME[k]) as HTMLButtonElement; b.type = 'button'; b.value = k; b.dataset.el = 'item'; b.setAttribute('aria-checked', String(k === to)); return b; }));
      sync(become);
      leaf.ariaLabel = 'Can become';
      choose(to);
      go('ready');
      if (next.file.name !== given) remember('pictures', next.file.name);
    });
  } catch { if (mine === turn) no('', WHY.unread); }
}
function choose(kind: Goal): void {
  if (!facts) return;
  to = kind;
  const { good, lost, no } = about(facts, clear, kind), name = make('p', NAME[kind], 'to'), words = make('div', '', 'why');
  words.append(make('p', no || good));
  if (!no) {
    words.append(make('p', lost.length ? 'Lost' : 'Nothing is lost.', 'small'));
    if (lost.length) { const list = make('ul', ''); list.append(...lost.map(l => make('li', l))); words.append(list); }
  }
  plate(make('p', 'can become', 'small'), name, words);
  live.textContent = `${NAME[kind]}. ${no || good}${no ? '' : lost.length ? ` Lost: ${lost.join('. ')}.` : ' Nothing is lost.'}`;
  main.value = 'convert'; main.disabled = !!no; main.textContent = `Convert to ${NAME[kind]}`;
  delete main.dataset.plus;
}
/** Opens the window with the files. A format shows only its own kind there; what comes in is judged by its bytes, never by its name.
    It is a window of its own: the input of the library keeps its file, and an input says nothing when the same file is picked twice. */
function pick(kinds: Kind[]): void { picker.accept = kinds.map(k => ENDS[k] ?? k).join(); picker.click(); }
/** Many devices have no type for these, so the ends of their names stand there too. */
const ENDS: Partial<Record<Kind, string>> = { 'image/heic': 'image/heic,image/heif,.heic,.heif', 'image/tiff': 'image/tiff,.tif,.tiff', 'image/bmp': 'image/bmp,.bmp' };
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
at('area').addEventListener('click', e => { if ((e.target as Element).closest('a')) return; e.preventDefault(); if (!(e.target as Element).closest('.panel') && content.dataset.now !== 'working') pick(KINDS); });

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
const WHY = { unread: 'The browser could not read this file. Try it again, or copy it to this device first.', off: 'A part of hikite did not load. Look at your connection, open this page again, and give the file again.', broken: 'The browser could not open the picture.', large: 'There is not enough room in this browser for a picture of this size.', wrong: 'The new file was not right when it was opened again, so it is not kept.', heic: 'The part that opens a HEIC did not load. Go online one time and try again: then it stays on this device.', webp: 'The part that writes a WebP did not load. Go online one time and try again: then it stays on this device.' };
function back(why: string): void { stopWalk(); rest(); failed(item!, why); go('ready'); way.removeAttribute('data-off'); }
function start(): void {
  if (!item || !facts) return;
  const { file: from } = item, name = NAME[to];
  stopWalk(); shown = 0; free = performance.now() + (still.matches ? 0 : TIME / 2);
  way.removeAttribute('data-is');
  at('making').textContent = `Making ${name}. Then it is opened once, to check it. The ${own} stays as it is.`;
  went(item!, 0);
  go('working');
  ask({ do: 'turn', file: from.slice(0, from.size, facts.type), to, clear, p3: facts.p3 }, answer => {
    if ('step' in answer) return walk(answer.step / 4);
    if ('bad' in answer) return back(`${WHY[answer.bad]} The original is not changed.`);
    if (!('done' in answer)) return;
    rest();
    walk(1, () => {
      if (!facts) return;
      const { lost } = about(facts, clear, to), was = from.slice(0, from.size, facts.type);
      void result.show({ file: new File([answer.done], newName(from.name, to), { type: to }), was, size: `${count(answer.width)} by ${count(answer.height)}`, lost, seen: true, look: { file: answer.view, was: look } }).then(is => { if (is) { arrived(item!); go('result'); photo.remove(); } }); // one picture less in memory: show() brings it back
    });
  });
}

// ---- what one presses
mount(document);
if (ready) main.textContent = `Choose a ${ready.from}`;
tool.addEventListener('partchange', e => {
  const { what, items, value } = (e as CustomEvent).detail;
  if (e.target === become) choose(picked = value);
  else if (what === 'add' && items[0]) queueMicrotask(() => void take(items[0]));
});
tool.addEventListener('click', e => {
  const button = (e.target as Element).closest('button');
  if (!button) return;
  if (KINDS.includes(button.value as Kind) && button.closest('.formats')) pick([button.value as Kind]);
  else if (button === more) pick(KINDS);
  else if (button.value === 'choose') pick(content.dataset.now === 'start' ? IN : KINDS);
  else if (button.value === 'convert') start();
  else if (button.value === 'stop') back('Stopped. The original is not changed.');
});
void toolsOf('../').catch(() => null).then(tools => bar(tools, '../'));
// the licences go out with the engine
for (const href of [licence1, licence2, licence3]) document.head.append(Object.assign(document.createElement('link'), { rel: 'license', href }));
offline();
// a file that a person chose in a home comes with the page
void passed().then(from => { if (from && !item) { given = from.name; bring(from); } });
