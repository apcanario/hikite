// The page of the tool, as that of converter/docx/: the format first, then the file, then what it can become and what is lost, then the work. The result has its own page, kit/result.ts.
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
import { check } from './check.ts';
import type { Facts } from './read.ts';
import { about, base, count, END, FROM, goals, NAME, REFUSED, TYPE, type Goal } from './words.ts';
import type { Answer, Ask } from './work.ts';
import type { Must } from '../../kit/doc-check.ts';

type Now = 'start' | 'reading' | 'ready' | 'unread' | 'working' | 'result';
interface Item extends UploadItem { file: File; row: HTMLElement }
const at = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const content = at('content'), tool = at('tool'), stage = at('stage'), file = at<HTMLInputElement>('file'), picker = at<HTMLInputElement>('pick'), live = at('live'), leaf = at('leaf'), become = at('become'), main = at<HTMLButtonElement>('main'), more = at('more'), stop = at('stop'), way = at('way'), said = way.querySelector<HTMLElement>('[data-el="said"]')!;
const rows = tool.querySelector<HTMLElement>('[data-el="rows"]')!, size = tool.querySelector<HTMLElement>('[data-el="size"]')!;
const still = matchMedia('(prefers-reduced-motion: reduce)'), TIME = 680, PLATE = 520;
/** The curve of the door: front/design/tokens.json, as the look has it. */
const CURVE = getComputedStyle(document.documentElement).getPropertyValue('--a-ease').trim() || 'ease';

/** On the page of one pair the other format is chosen. */
const ready = pair();
/** What a person chose last, and what stands chosen for this file: never the type of the file itself. */
let item: Item | null = null, facts: Facts | null = null, chosen: Goal = ready?.toType as Goal ?? 'application/pdf', to: Goal = chosen, turn = 0;
const ACCEPT = 'text/markdown,text/html,.md,.markdown,.html,.htm,.xhtml';
let given = ''; // the name of the file that a home gave: the home has written it to the last list

// ---- the movement: only edges move
// what stands under the stage on each screen. `data-off` is of this page: the library uses `hidden` for the rows and the progress, as a file comes
const SHOWS: Record<Now, HTMLElement[]> = { start: [at('note'), main], reading: [rows, more, main], ready: [become, rows, more, main], unread: [rows, main], working: [way, stop], result: [] };
/** The last screen. What a person drops there comes in here. */
const result = resultPage(tool, { id: 'markdown', another: f => f ? bring(f) : pick() });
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
    // the edge over the stage hangs on the progress, so only its words slide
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
/** One worker for a file: it keeps the document between the reading and the work. */
let worker: Worker | null = null, off = new AbortController();
const rest = () => { worker?.terminate(); worker = null; off.abort(); };
type Heard = Exclude<Answer, { used: string }>;
let heard: (answer: Heard) => void = () => {};
function ask(question: Ask, hear: typeof heard): void {
  heard = hear;
  if (!worker) {
    const mine = worker = new Worker(new URL('./work.ts', import.meta.url), { type: 'module' });
    let spoke = false; // one that never spoke did not load
    off = new AbortController();
    mine.onmessage = ({ data }: MessageEvent<Answer>) => { spoke = true; if ('used' in data) keep(data.used); else if (worker === mine) heard(data); };
    mine.onerror = () => { if (worker === mine) { rest(); heard({ bad: spoke ? 'large' : 'off' }); } };
  }
  worker.postMessage(question);
}
function refuse(is: string, why: string): void {
  facts = null; rest();
  at('nope').textContent = is;
  plate(make('p', 'hikite cannot turn this file', 'small'), make('p', why, 'why'));
  leaf.ariaLabel = 'Why not';
  live.textContent = `hikite cannot turn this file. ${why}`;
  main.disabled = false; main.value = 'choose'; main.textContent = 'Choose another';
  main.dataset.plus = '';
  go('unread');
}
/** A document that never ends takes no page with it: not while it is read, and not while the new file is made. */
const LONG = 120_000;
async function take(next: Item): Promise<void> {
  const mine = ++turn, working = content.dataset.now === 'working';
  stopWalk(); rest();
  // from here nothing goes with what is known of the file before
  item = next; facts = null;
  way.toggleAttribute('data-off', true);
  at('name').textContent = next.file.name;
  size.textContent = sizeOf(size, next.file.size);
  const reads = () => { at('nope').textContent = ''; main.value = ''; main.disabled = true; main.textContent = 'Opening the file'; live.textContent = 'Opening the file'; go('reading'); };
  // most files are read in a moment: only a slow one has a screen for it
  const slow = setTimeout(() => { if (mine === turn && !facts) reads(); }, 300), long = setTimeout(() => { if (mine === turn && !facts) refuse('?', WHY.slow); }, LONG);
  if (working) reads();
  ask({ do: 'read', file: next.file, name: next.file.name }, answer => {
    clearTimeout(slow); clearTimeout(long);
    if (mine !== turn) return;
    if ('bad' in answer) return refuse('?', answer.bad in WHY ? WHY[answer.bad as keyof typeof WHY] : REFUSED[answer.bad as keyof typeof REFUSED]);
    if (!('facts' in answer)) return;
    facts = answer.facts;
    at('nope').textContent = FROM[facts.from];
    const can = goals(facts.from);
    to = can.includes(chosen) ? chosen : can[0]!;
    become.replaceChildren(...can.map(k => { const b = make('button', NAME[k]) as HTMLButtonElement; b.type = 'button'; b.value = k; b.dataset.el = 'item'; b.setAttribute('aria-checked', String(k === to)); return b; }));
    sync(become);
    leaf.ariaLabel = 'Can become';
    choose(to);
    go('ready');
    if (next.file.name !== given) remember('markdown', next.file.name);
  });
}
function choose(kind: Goal): void {
  if (!facts) return;
  to = kind;
  const { good, lost } = about(facts, kind), name = make('p', NAME[kind], 'to'), words = make('div', '', 'why');
  words.append(make('p', good), make('p', 'Lost', 'small'));
  const list = make('ul', ''); list.append(...lost.map(l => make('li', l))); words.append(list);
  plate(make('p', 'can become', 'small'), name, words);
  live.textContent = `${NAME[kind]}. ${good} Lost: ${lost.join('. ')}.`;
  main.value = 'convert'; main.disabled = false; main.textContent = `Convert to ${NAME[kind]}`;
  delete main.dataset.plus;
}
/** Opens the window with the files. What comes in is judged by its bytes, never by its name.
    It is a window of its own: the input of the library keeps its file, and an input says nothing when the same file is picked twice. */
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
// a press on the stage: the input of the library lies there, and takes a drop alone (app.css)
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
const WHY = {
  unread: 'The browser could not read this file. Try it again, or copy it to this device first.', off: 'A part of hikite did not load. Go online one time and try again: then it stays on this device.',
  slow: 'This file does not open in two minutes, so hikite stopped. Cut it into parts.', large: REFUSED.large,
  heavy: 'This text is too long for a PDF: a phone cannot hold it. Choose another type, or cut the file into parts.',
  late: 'hikite did not finish in two minutes, so it stopped. Choose another type, or cut the file into parts.',
  failed: 'hikite cannot write this file as this type. Choose another one.', wrong: 'The new file was not right when it was opened again: a word or a picture was not there. So it is not kept. Choose another type.',
};
function back(why: string): void { clearTimeout(limit); stopWalk(); off.abort(); off = new AbortController(); failed(item!, why); go('ready'); way.removeAttribute('data-off'); }
/** Stop ends the worker, and with it the document that it keeps: the file is read again, which takes a moment. */
function stopWork(): void { const next = item; if (!next) return; rest(); back('Stopped. The original is not changed.'); again = true; }
let again = false, limit: ReturnType<typeof setTimeout> | undefined;
function start(): void {
  if (!item || !facts) return;
  const { file: from } = item, name = NAME[to], goal = to, mine = turn;
  stopWalk(); shown = 0; free = performance.now() + (still.matches ? 0 : TIME / 2);
  way.removeAttribute('data-is');
  const source = TYPE[facts.from], words = facts.words;
  at('making').textContent = `Making ${name}. Then it is opened once, to check it. The ${FROM[facts.from]} stays as it is.`;
  went(item!, 0);
  go('working');
  const no = (why: string) => { if (mine === turn && content.dataset.now === 'working') back(`${why} The original is not changed.`); };
  clearTimeout(limit);
  limit = setTimeout(() => { if (mine !== turn || content.dataset.now !== 'working') return; rest(); back(`${WHY.late} The original is not changed.`); again = true; }, LONG);
  const work = () => ask({ do: 'make', to: goal, name: base(from.name) }, answer => {
    if ('step' in answer) return walk(answer.step / 4);
    if ('bad' in answer) return no(answer.bad in WHY ? WHY[answer.bad as keyof typeof WHY] : WHY.failed);
    if ('done' in answer) void finish(answer.done, answer.must);
  });
  if (again) { again = false; ask({ do: 'read', file: from, name: from.name }, answer => 'facts' in answer ? work() : no(WHY.failed)); } else work();
  async function finish(made: Blob, must: Must): Promise<void> {
    walk(.75);
    const signal = off.signal, is = await check(made, goal, must, signal).catch(() => null);
    if (signal.aborted || mine !== turn) return;
    if (goal === 'application/pdf' && is) keep('pdfjs');
    if (!is) return no(WHY.wrong);
    clearTimeout(limit);
    walk(1, () => {
      if (!facts) return;
      const type = made.type, end = type === 'application/zip' ? 'zip' : END[goal];
      void result.show({ file: new File([made], `${base(from.name)}.${end}`, { type }), was: new Blob([from], { type: source }), size: is.pages ? `${count(is.pages)} ${is.pages === 1 ? 'page' : 'pages'}` : `${count(words)} ${words === 1 ? 'word' : 'words'}`, lost: about(facts, goal).lost, seen: false }).then(is => { if (is) { arrived(item!); go('result'); } });
    });
  }
}

// ---- what one presses
mount(document);
tool.addEventListener('partchange', e => {
  const { what, items, value } = (e as CustomEvent).detail;
  if (e.target === become) { chosen = value; choose(value); }
  else if (what === 'add' && items[0]) queueMicrotask(() => void take(items[0]));
});
tool.addEventListener('click', e => {
  const button = (e.target as Element).closest('button');
  if (!button) return;
  if (button === more || button.value === 'choose' || button.closest('.formats')) pick();
  else if (button.value === 'convert') start();
  else if (button.value === 'stop') stopWork();
});
void toolsOf('../').catch(() => null).then(tools => bar(tools, '../'));
offline();
// a file that a person chose in a home comes with the page
void passed().then(from => { if (from && !item) { given = from.name; bring(from); } });
