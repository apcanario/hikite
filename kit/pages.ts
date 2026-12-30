// The page of a tool that works on pages: files come in, their pages stand small beside each other, a person orders, turns and deletes them, then the work.
// The strip is the part page-strip of armory, the last screen is result.ts. How a tool uses it: kit/README.md, "Pages".
import './pages.css';
import '../lib/button.js';
import '../lib/choice.js';
import '../lib/page-strip.js';
import '../lib/progress.js';
import { mount, sync } from '../lib/core.js';
import { pagesNow, ticked } from '../lib/page-strip.js';
import { bar as topBar, toolsOf } from './bar.ts';
import { remember } from './last.ts';
import { keep, offline } from './offline.ts';
import { pair } from './pair.ts';
import { count } from './pages-words.ts';
import { passed } from './pass.ts';
import type { Size } from './pdf-read.ts';
import type { resultPage, Result } from './result.ts';

/** A file that is open. `draw` gives page `at`, from 0, so that its longest side has `side` dots. */
export interface Source { file: File; pages: Size[]; draw(at: number, side: number, off?: AbortSignal): Promise<HTMLCanvasElement>; close(): void }
/** A page as it stands in the strip: page `at` of its file, with the turn that a person gave it. */
export interface Leaf<S extends Source = Source> extends Size { source: S; at: number; turned: number; ticked: boolean }
/** What a person reads before the work. `no`: why it cannot begin. */
export interface About { good: string; lost: string[]; main: string; no?: string }
export interface Goal { value: string; name: string }
export interface Job<S extends Source> { goal: string; leaves: Leaf<S>[]; off: AbortSignal; /** How much is done, 0 to 1. */ step(part: number): void }
/** A file is not taken: what it is, or nothing, and why, with a way on. */
export class Refused extends Error { is: string; constructor(is: string, why: string) { super(why); this.is = is; } }
/** The work did not end well, in words for a person. */
export class Failed extends Error {}
export interface Tool<S extends Source> {
  id: string;
  /** What the window for files shows, as image/png or .pdf. */
  accept: string;
  /** More files join those that are there. Without it a new one takes their place. */
  many: boolean;
  words: { choose: string; more: string; hint: string; working(goal: string): string };
  goals: Goal[];
  read(file: File, off: AbortSignal): Promise<S>;
  about(goal: string, leaves: Leaf<S>[]): About;
  make(job: Job<S>): Promise<Result>;
  /** The engines of tool.json that each work uses: they are kept for the next time, also with no network. */
  engines: string[];
  /** The page of the result: a tool takes it itself, so that its look has the parts of it. */
  result: typeof resultPage;
}

/** More pages than this do not come in at one time: each is an element of the page. */
export const MOST = 500;
const TIME = 680, THUMB = 240, SLOW = 300;
type Now = 'start' | 'reading' | 'ready' | 'unread' | 'working' | 'result';
const make = <K extends keyof HTMLElementTagNameMap>(tag: K, words = '', name = '') => Object.assign(document.createElement(tag), { textContent: words, className: name });
/** A long name keeps its start and its end. */
const short = (name: string) => name.length > 32 ? `${name.slice(0, 20)}…${name.slice(-10)}` : name;

const tools = (word: string) => `<div data-el="bar"><p data-el="said" role="status" data-total="{count} pages" data-total-one="{count} page" data-ticked="{count} of {total} ticked" data-moved="{count} pages are at {at} to {end} now" data-moved-one="Page {from} is page {at} now" data-left="{count} pages are turned to the left" data-left-one="Page {at} is turned to the left" data-right="{count} pages are turned to the right" data-right-one="Page {at} is turned to the right" data-deleted="{count} pages are out, {total} are left" data-deleted-one="Page {from} is out, {total} are left" data-undone="The last step is taken back" data-back="Nothing has moved" data-failed="That did not work. All is as before"></p>
<div data-el="tools" role="group" aria-label="For the ticked pages"><button type="button" data-part="button" data-el="earlier" data-sign="earlier" aria-label="Move earlier"></button><button type="button" data-part="button" data-el="later" data-sign="later" aria-label="Move later"></button><button type="button" data-part="button" data-el="left" data-sign="left" aria-label="Turn to the left"></button><button type="button" data-part="button" data-el="right" data-sign="right" aria-label="Turn to the right"></button><button type="button" data-part="button" data-el="delete">${word}</button><button type="button" data-part="button" data-el="undo" aria-disabled="true">Undo</button><button type="button" data-part="button" data-el="every" aria-pressed="false">All</button><div data-el="to"><label>To place <input type="number" data-el="place" form="" min="1" inputmode="numeric" autocomplete="off"></label><button type="button" data-part="button" data-el="go">Move</button></div></div></div>`;
// the drawing of the door over the work is that of the part upload. Its code is not taken: files come in here by the window, a drop or a paste, and there is no row for each
const PAGE = `<div data-part="upload" data-el="upload" id="tool"><div id="stage"><div data-el="area" id="area"><p id="nope" aria-hidden="true" hidden></p>
<section id="sheets" class="panel" aria-label="Pages" hidden><div data-part="page-strip" data-el="page-strip" id="strip" data-name="Page {at}">${tools('Delete')}<ol data-el="list" role="list" aria-label="Pages"></ol><p data-el="none" tabindex="-1" hidden>No page is left. Undo brings them back.</p></div></section>
<section id="leaf" class="panel" aria-label="Why not" hidden></section></div></div>
<div data-part="progress" data-el="progress" id="way" hidden data-off><span data-el="label" class="unseen">The work</span><span data-el="value" aria-hidden="true"></span><progress data-el="bar" max="100" value="0"></progress><p data-el="said" role="status"><span data-el="start" hidden></span><span data-el="done" hidden>Ready</span><span data-el="failed" hidden></span></p></div>
<div data-part="choice" data-el="choice" id="become" aria-label="What it becomes" data-off></div>
<div id="note"></div>
<button type="button" data-part="button" id="more" data-off></button><button type="button" data-part="button" id="stop" data-off>Stop</button>
<button type="button" data-part="button" data-kind="main" data-wide id="main"></button></div>
<input type="file" id="pick" hidden>`;

/** Builds the page in `main#content`, where the tool has written `#have`, its start. */
export function pagesPage<S extends Source>(own: Tool<S>): void {
  const at = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
  const content = at('content'), have = at('have'), live = at('live');
  content.insertAdjacentHTML('beforeend', PAGE);
  // on the page of one pair: its format goes in, and the other one is chosen, when it is a choice of this tool
  const ready = pair(), has = (goal: string) => own.goals.some(g => g.value === goal);
  at('area').append(have);
  const tool = at('tool'), stage = at('stage'), sheets = at('sheets'), strip = at('strip'), list = strip.querySelector<HTMLElement>('[data-el="list"]')!, leaf = at('leaf'), nope = at('nope'), way = at('way'), become = at('become'), note = at('note'), more = at<HTMLButtonElement>('more'), stop = at<HTMLButtonElement>('stop'), main = at<HTMLButtonElement>('main'), picker = at<HTMLInputElement>('pick');
  const said = way.querySelector<HTMLElement>('[data-el="said"]')!, bar = way.querySelector('progress')!, still = matchMedia('(prefers-reduced-motion: reduce)');
  const curve = getComputedStyle(document.documentElement).getPropertyValue('--a-ease').trim() || 'ease';
  more.textContent = own.words.more; picker.multiple = own.many; picker.accept = ready && own.accept.split(',').includes(ready.fromType) ? [ready.fromType, ...own.accept.split(',').filter(a => a.startsWith('.'))].join() : own.accept; picker.ariaLabel = own.words.choose;
  const first = ready && has(ready.toType) ? ready.toType : own.goals[0]!.value;
  become.replaceChildren(...own.goals.map((g, i) => { const b = make('button', g.name); b.type = 'button'; b.value = g.value; b.dataset.el = 'item'; b.setAttribute('aria-checked', String(g.value === first)); return b; }));
  become.style.setProperty('--cols', String(own.goals.length === 3 ? 3 : 2));

  let sources: S[] = [], goal = first, given = '', keys = 0, off = new AbortController(), reading = false, missed = '';
  const places = new Map<string, { source: S; at: number }>();
  const result = own.result(tool, { id: own.id, another: f => f ? void bring([f]) : pick() });
  const now = () => content.dataset.now as Now;

  // ---- the movement: only edges move (DESIGN.md)
  const SHOWS: Record<Now, HTMLElement[]> = { start: [note, main], reading: [more, main], ready: [become, note, more, main], unread: [main], working: [way, stop], result: [] };
  const slides = new Map<HTMLElement, Animation>();
  function slide(el: HTMLElement, from: string, to: string, end?: () => void): void {
    slides.get(el)?.cancel();
    if (still.matches || from === to) { slides.delete(el); end?.(); return; }
    const move = el.animate([{ translate: from }, { translate: to }], { duration: TIME, easing: curve, fill: 'both' });
    slides.set(el, move);
    move.onfinish = () => { slides.delete(el); end?.(); move.cancel(); };
  }
  /** A panel of the stage comes from its side, or goes back to it. `side`: -1 left, 1 right. */
  function panel(el: HTMLElement, on: boolean, side: number): void {
    const was = !el.hidden, x = was ? el.getBoundingClientRect().left - stage.getBoundingClientRect().left - el.offsetLeft : 0;
    if (on === was && !slides.has(el)) return;
    el.hidden = false; el.inert = !on;
    const out = side * (side < 0 ? el.offsetLeft + el.offsetWidth : stage.offsetWidth - el.offsetLeft);
    slide(el, `${was ? x : out}px 0px`, on ? '0px 0px' : `${out}px 0px`, () => { el.hidden = !on; });
  }
  /** The next screen. What was there slides to its new place; what is new comes over the foot of the window. */
  function go(next: Now): void {
    const blocks = [...new Set(Object.values(SHOWS).flat())], old = new Map(blocks.filter(b => b.getClientRects().length).map(b => [b, b.getBoundingClientRect().top])), focused = document.activeElement as HTMLElement | null, high = stage.offsetHeight;
    content.dataset.now = next;
    if (next !== 'result') result.hide();
    for (const b of [...blocks, said]) { slides.get(b)?.cancel(); slides.delete(b); }
    for (const b of blocks) b.toggleAttribute('data-off', !SHOWS[next].includes(b));
    way.hidden = next !== 'working' && way.dataset.is !== 'failed';
    if (next === 'result') return; // its page lies over all of this
    const foot = tool.getBoundingClientRect().bottom;
    for (const b of blocks) if (b.getClientRects().length) slide(b === way ? said : b, `0px ${(old.get(b) ?? foot) - b.getBoundingClientRect().top}px`, '0px 0px');
    if (!matchMedia('(min-width: 900px)').matches && !still.matches && high > stage.offsetHeight) stage.animate([{ height: `${high}px` }, { height: `${high}px` }], { duration: TIME });
    panel(have, next === 'start', -1);
    panel(sheets, sources.length > 0 && next !== 'unread', 1);
    panel(leaf, next === 'unread', 1);
    // while it works nobody changes the pages
    if (next === 'working') sheets.inert = true; else if (next === 'ready') sheets.inert = false;
    // the focus stays with what one can press now
    if (focused && focused !== document.body && (!focused.checkVisibility() || focused.closest('[inert]') || (focused as HTMLButtonElement).disabled)) (next === 'working' ? stop : next === 'reading' ? more : main).focus({ preventScroll: true });
  }

  // ---- the pages
  /** What stands in the strip, in its order. */
  function leaves(): Leaf<S>[] {
    const { order, turned } = pagesNow(strip) as { order: string[]; turned: Record<string, number> }, on = new Set<string>(ticked(strip));
    return order.map(value => {
      const { source, at } = places.get(value)!, { width, height } = source.pages[at]!, turn = turned[value] ?? 0;
      return { source, at, turned: turn, ticked: on.has(value), ...turn % 180 ? { width: height, height: width } : { width, height } };
    });
  }
  /** Small pictures come when their page is near, one after the other. */
  let waits: HTMLElement[] = [], drawing = false;
  const near = new IntersectionObserver(all => {
    for (const { target, isIntersecting } of all) { const page = target as HTMLElement; if (isIntersecting) waits.push(page); else waits = waits.filter(p => p !== page); }
    void draw();
  }, { root: sheets, rootMargin: '300px' });
  async function draw(): Promise<void> {
    if (drawing) return;
    drawing = true;
    for (let page = waits.shift(); page; page = waits.shift()) {
      const place = places.get(page.dataset.value!), canvas = page.querySelector('canvas');
      near.unobserve(page);
      if (!place || !canvas) continue;
      const drawn = await place.source.draw(place.at, THUMB).catch(() => null);
      if (drawn) canvas.getContext('2d')!.drawImage(drawn, 0, 0, canvas.width, canvas.height); else page.dataset.blank = '';
    }
    drawing = false;
  }
  function tile(value: string, { width, height }: Size): HTMLLIElement {
    const li = document.createElement('li'), scale = THUMB / Math.max(width, height);
    li.dataset.el = 'page'; li.dataset.value = value;
    li.innerHTML = '<label data-el="tile"><input type="checkbox" data-el="tick"><span data-el="view"><canvas data-el="picture"></canvas></span><span data-el="foot"><span data-el="number"></span><span data-el="grip" aria-hidden="true"></span></span></label>';
    const canvas = li.querySelector('canvas')!;
    canvas.width = Math.max(1, Math.round(width * scale)); canvas.height = Math.max(1, Math.round(height * scale));
    return li;
  }
  function add(source: S): void {
    const key = keys++;
    sources.push(source);
    const all = source.pages.map((size, n) => { places.set(`${key}.${n}`, { source, at: n }); return tile(`${key}.${n}`, size); });
    list.append(...all);
    for (const page of all) near.observe(page);
  }
  function clear(): void {
    near.disconnect(); waits = [];
    for (const s of sources) s.close();
    sources = []; places.clear(); list.replaceChildren();
    sheets.scrollTop = 0;
  }

  // ---- what one reads before the work
  function tell(aloud = false): void {
    if (now() !== 'ready') return;
    const all = leaves(), is: About = all.length ? own.about(goal, all) : { good: '', lost: [], main: own.goals.find(g => g.value === goal)!.name, no: 'No page is left.' };
    const words = is.no ? '' : is.lost.length ? `Lost: ${is.lost.join('. ')}.` : 'Nothing is lost.';
    const names = [...new Set(all.map(l => l.source.file.name))], name = `${short(names[0] ?? '')}${names.length > 1 ? ` and ${count(names.length - 1)} more` : ''}`;
    note.replaceChildren(...[...names.length ? [make('p', name, 'name')] : [], ...missed ? [make('p', missed, 'bad')] : [], ...is.no || is.good ? [make('p', is.no ?? is.good)] : [], ...words ? [make('p', words, 'lost')] : []]);
    note.tabIndex = note.scrollHeight > note.clientHeight ? 0 : -1;
    main.textContent = is.main; main.disabled = !!is.no;
    strip.classList.toggle('long', all.length > 8);
    if (aloud) live.textContent = [is.no ?? is.good, words].join(' ');
  }

  // ---- files come in
  function refuse(is: string, why: string): void {
    nope.textContent = is || '?'; nope.hidden = false;
    leaf.replaceChildren(make('p', 'hikite cannot open this file', 'small'), make('p', why, 'why'));
    live.textContent = `hikite cannot open this file. ${why}`;
    main.disabled = false; main.textContent = 'Choose another'; main.dataset.plus = '';
    go('unread');
  }
  let line: File[] = [];
  async function bring(files: File[]): Promise<void> {
    if (!files.length) return;
    // files that come while others are read stand in the line behind them
    if (own.many && reading) { line.push(...files); return; }
    line = own.many ? [...files] : files.slice(0, 1);
    off.abort();
    const mine = off = new AbortController(), join = own.many && now() !== 'result' && sources.length > 0, bad: [File, Refused][] = [], after = now() === 'result';
    if (after) clear();
    // the pages that are there go when the new file is open, and not before
    let fresh = !join;
    way.dataset.is = ''; missed = ''; reading = true;
    const wait = () => {
      main.disabled = true; main.textContent = files.length > 1 ? 'Opening the files' : 'Opening the file'; delete main.dataset.plus; nope.hidden = true;
      live.textContent = main.textContent;
      go('reading');
    };
    // most files are read in a moment: only a slow one has a screen for it
    const slow = join || now() === 'working' || now() === 'result' ? (wait(), 0) : setTimeout(wait, SLOW);
    const { order } = pagesNow(strip) as { order: string[] };
    let pages = join ? order.length : 0, first = '';
    for (const file of line) {
      let source: S;
      try {
        if (!file.size) throw new Refused('', 'This file is empty. Copy it again from where it came.');
        source = await own.read(file, mine.signal);
      } catch (e) {
        if (mine !== off) break;
        bad.push([file, e instanceof Refused ? e : new Refused('', 'The browser could not read this file. Try it again, or copy it to this device first.')]);
        continue;
      }
      if (mine !== off) { source.close(); break; }
      const n = source.pages.length;
      if (pages + n > MOST) { bad.push([file, new Refused('', n > MOST ? `This file has ${count(n)} pages, and hikite takes ${count(MOST)} at one time. Save a part of it as a new file in the program that you read it with.` : `hikite takes ${count(MOST)} pages at one time, and with this file they are ${count(pages + n)}. Give it alone.`)]); source.close(); continue; }
      if (fresh) { clear(); fresh = false; }
      pages += n; first ||= file.name;
      add(source);
    }
    clearTimeout(slow);
    if (mine !== off) return;
    reading = false;
    // the reason of the file that was read comes first
    if (!own.many) for (const f of files.slice(1)) bad.push([f, new Refused('', 'This tool takes one PDF at a time.')]);
    if (first && first !== given) remember(own.id, first);
    if (!sources.length) return refuse(bad[0]![1].is, bad[0]![1].message);
    nope.hidden = true; delete main.dataset.plus;
    // what did not come in is said beside what did
    missed = bad.length ? `${own.many ? 'Not in it' : 'Not opened'}: ${bad.slice(0, 3).map(([f, e]) => `${f.name}. ${e.message}`).join(' ')}${bad.length > 3 ? ` And ${bad.length - 3} more.` : ''}` : '';
    sync(strip);
    main.disabled = false;
    go('ready'); tell(true);
    if (missed) live.textContent = missed;
  }
  function pick(): void { picker.click(); }

  // ---- the work
  let frame = 0, shown = 0;
  function write(part: number): void { shown = part; bar.value = Math.round(part * 100); way.querySelector('[data-el="value"]')!.textContent = `${Math.round(part * 100)}%`; tool.toggleAttribute('data-late', part > .6); }
  /** The edge slides to where the work is. */
  function walk(goal: number, end?: () => void): void {
    cancelAnimationFrame(frame);
    const from = shown, start = performance.now(), time = still.matches ? 0 : goal === 1 ? TIME : 300;
    const tick = (t: number) => {
      const part = time ? Math.min(1, Math.max(0, (t - start) / time)) : 1;
      write(from + (goal - from) * (1 - (1 - part) ** 3));
      if (part < 1) frame = requestAnimationFrame(tick); else end?.();
    };
    tick(start);
  }
  function back(why: string): void {
    cancelAnimationFrame(frame);
    way.querySelector('[data-el="failed"]')!.textContent = why; way.dataset.is = 'failed';
    go('ready'); way.removeAttribute('data-off'); tell();
  }
  async function start(): Promise<void> {
    const all = leaves();
    if (reading || !all.length || own.about(goal, all).no) return;
    const mine = off = new AbortController();
    write(0); missed = '';
    way.querySelector('[data-el="start"]')!.textContent = own.words.working(goal);
    way.dataset.is = 'work';
    go('working');
    try {
      const made = await own.make({ goal, leaves: all, off: mine.signal, step: part => { if (mine === off && !mine.signal.aborted) walk(Math.min(.98, part)); } });
      if (mine !== off || mine.signal.aborted) return;
      for (const engine of own.engines) keep(engine);
      walk(1, () => { if (mine === off && !mine.signal.aborted) void result.show(made).then(is => { if (is) { way.dataset.is = ''; go('result'); } }); });
    } catch (e) {
      if (mine !== off || mine.signal.aborted) return;
      mine.abort();
      back(e instanceof Failed ? `${e.message} The original is not changed.` : 'The work did not end well. There may not be enough room in this browser. The original is not changed.');
    }
  }

  // ---- what one presses
  main.textContent = own.words.choose; main.dataset.plus = '';
  note.replaceChildren(make('p', own.words.hint));
  mount(document);
  strip.addEventListener('partchange', () => { way.dataset.is = ''; way.hidden = true; way.toggleAttribute('data-off', true); setTimeout(tell); }); // it comes before the change
  become.addEventListener('partchange', e => { goal = (e as CustomEvent<{ value: string }>).detail.value; tell(true); });
  have.addEventListener('click', e => { if ((e.target as Element).closest('button')) pick(); });
  more.addEventListener('click', pick);
  stop.addEventListener('click', () => { off.abort(); back('Stopped. The original is not changed.'); });
  main.addEventListener('click', () => { if (now() === 'ready') void start(); else pick(); });
  // emptied at once: an input says nothing when the same file is picked twice
  picker.addEventListener('change', () => { const all = [...picker.files ?? []]; picker.value = ''; void bring(all); });
  // a file that is dropped anywhere on the page comes in, also on the bar: the browser would open it and leave. The page of the result has its own ear
  const area = at('area'), files = (e: DragEvent) => !!e.dataTransfer?.types.includes('Files');
  document.addEventListener('dragover', e => { if (files(e)) { e.preventDefault(); area.dataset.over = ''; } });
  document.addEventListener('dragleave', e => { if (!e.relatedTarget) delete area.dataset.over; });
  document.addEventListener('drop', e => { delete area.dataset.over; if (files(e)) { const had = e.defaultPrevented; e.preventDefault(); if (!had) void bring([...e.dataTransfer!.files]); } });
  document.addEventListener('paste', e => { const all = now() === 'result' ? [] : [...e.clipboardData?.files ?? []]; if (all.length) { e.preventDefault(); void bring(all); } });
  addEventListener('resize', () => tell());
  void toolsOf('../').catch(() => null).then(tools => topBar(tools, '../'));
  offline();
  // a file that a person chose in a home comes with the page
  void passed().then(from => { if (from && !sources.length && !reading) { given = from.name; void bring([from]); } });
}
