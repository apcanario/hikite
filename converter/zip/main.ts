// The page of the tool: choose files or a folder and pack them into a ZIP or a 7Z; or open a ZIP, see its files and take them out. The work is in work.ts. Names from a ZIP go into the page as text only.
import '../../lib/button.js';
import '../../lib/choice.js';
import '../../lib/progress.js';
import { mount } from '../../lib/core.js';
import { bar, toolsOf } from '../../kit/bar.ts';
import { remember } from '../../kit/last.ts';
import { keep, offline } from '../../kit/offline.ts';
import { pair } from '../../kit/pair.ts';
import { passed } from '../../kit/pass.ts';
import { resultPage, type Result } from '../../kit/result.ts';
import { canFolder, dropped, plain, TooMany, type Come } from './come.ts';
import { namer, parts } from './names.ts';
import { canUnpack, type Entry, type Listing } from './read.ts';
import { count, DOWNLOADS, files as filesOf, MADE, MADE_FILES, madeNotes, notes, notMade, off, problem, refusal, short, size, tooMuch, type Kind } from './words.ts';
import type { Answer, Ask } from './work.ts';

type Now = 'start' | 'reading' | 'dropping' | 'list' | 'make' | 'unread' | 'working' | 'result';
type Picker = (options: { mode: 'readwrite'; id: string }) => Promise<FileSystemDirectoryHandle>;
const at = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const content = at('content'), tool = at('tool'), area = at('area'), have = at('have'), sheets = at('sheets'), what = at('what'), list = at<HTMLUListElement>('list'), rest = at<HTMLButtonElement>('rest'), leaf = at('leaf'), nope = at('nope'), way = at('way'), note = at('note'), more = at<HTMLButtonElement>('more'), stop = at<HTMLButtonElement>('stop'), main = at<HTMLButtonElement>('main'), live = at('live'), picker = at<HTMLInputElement>('pick'), many = at<HTMLInputElement>('files'), whole = at<HTMLInputElement>('folder'), become = at('become'), adds = at<HTMLButtonElement>('adds'), again = at<HTMLButtonElement>('again');
const progress = way.querySelector('progress')!, value = way.querySelector<HTMLElement>('[data-el="value"]')!;
const make = <K extends keyof HTMLElementTagNameMap>(tag: K, words = '', name = '') => Object.assign(document.createElement(tag), { textContent: words, className: name });
const button = (words: string, name = '') => Object.assign(make('button', words, name), { type: 'button' });
const folderPicker = () => (window as unknown as { showDirectoryPicker?: Picker }).showDirectoryPicker;
/** So many rows come at one time: a list of many thousands must not stop the page. */
const ROWS = 300;

let open: { file: File; listing: Listing } | null = null;
let chosen: (Come & { name: string })[] = [];
let kind: Kind = 'ZIP';
/** A folder came by the key: `madeNotes`. */
let byKey = false;
let unsafe = 0, same = 0, shown = 0, given = '';
/** True while a worker writes into a folder: Stop asks it, and does not end it. */
let writing = false;
/** Where Stop, a problem or "Back to the files" leads. */
let home: 'start' | 'list' | 'make' = 'start';

// ---- the screens
const SHOWS: Record<Now, HTMLElement[]> = { start: [note, main], reading: [more, main], dropping: [main], list: [note, more, main], make: [become, note, more, adds, main], unread: [main], working: [way, stop], result: [] };
function go(next: Now): void {
  const blocks = [...new Set(Object.values(SHOWS).flat())], focused = document.activeElement as HTMLElement | null;
  content.dataset.now = next;
  if (next !== 'result') result.hide();
  if (next === 'list' || next === 'make') home = next;
  for (const b of blocks) b.toggleAttribute('data-off', !SHOWS[next].includes(b));
  way.hidden = next !== 'working';
  if (next === 'result') return; // its page lies over all of this
  have.hidden = next !== 'start';
  leaf.hidden = next !== 'unread';
  sheets.hidden = !(next === 'list' || next === 'make' || next === 'working');
  sheets.inert = next === 'working';
  again.hidden = home !== 'make';
  adds.hidden = !canFolder();
  if (focused && focused !== document.body && (!focused.checkVisibility() || focused.closest('[inert]') || (focused as HTMLButtonElement).disabled)) (next === 'working' ? stop : next === 'list' || next === 'make' ? what : next === 'reading' ? more : main).focus({ preventScroll: true });
}
/** What stands under the list, before a person takes or makes. `bad`: what just did not go. */
function tell(words: string[], bad: string[] = []): void {
  note.replaceChildren(...bad.map(w => make('p', w, 'bad')), ...words.map(w => make('p', w, 'lost')));
  note.tabIndex = note.scrollHeight > note.clientHeight ? 0 : -1;
  if (bad.length) live.textContent = bad.join(' ');
}
const result = resultPage(tool, { id: 'zip', another: () => pick(), given: data => void drop(data), back: { words: 'Back to the files', go: () => { if (home === 'make') showMake(); else if (home === 'list') showList(); else begin(); } } });

// ---- the worker
let worker: Worker | null = null;
const end = () => { worker?.terminate(); worker = null; writing = false; };
function ask(question: Ask, heard: (answer: Answer | { wrong: 'gone' }) => void): void {
  end();
  const mine = worker = new Worker(new URL('./work.ts', import.meta.url), { type: 'module' });
  mine.onmessage = ({ data }: MessageEvent<Answer>) => { if (worker === mine) heard(data); };
  mine.onerror = () => { if (worker === mine) heard({ wrong: 'gone' }); };
  try { mine.postMessage(question); } catch { heard({ wrong: 'gone' }); }
}
function write(part: number): void { progress.value = Math.round(part * 100); value.textContent = `${Math.round(part * 100)}%`; tool.toggleAttribute('data-late', part > .6); way.style.setProperty('--at', String(part)); }
function work(words: string): void {
  write(0);
  way.querySelector('[data-el="start"]')!.textContent = words;
  way.dataset.is = 'work';
  go('working');
}
function done(): void { end(); way.dataset.is = ''; }

// ---- the list
function row(e: Entry, n: number): HTMLLIElement {
  const li = document.createElement('li'), why = e.folder ? '' : off(e), can = !e.folder && canUnpack(e);
  const box = can ? button('', 'file') : make('div', '', 'still');
  if (can) { box.dataset.part = 'button'; box.dataset.at = String(n); }
  box.append(make('span', e.folder ? `${e.name}/` : e.name, 'path'), make('span', e.folder ? 'folder' : size(e.size), 'size'));
  if (why) box.append(make('span', why, 'why'));
  li.append(box);
  return li;
}
function chosenRow({ file, name }: Come & { name: string }, n: number): HTMLLIElement {
  const li = document.createElement('li'), box = make('div', '', 'still'), out = button('×', 'out');
  box.append(make('span', file ? name : `${name}/`, 'path'), make('span', file ? size(file.size) : 'folder', 'size'));
  out.ariaLabel = `Take out ${name}`; out.dataset.part = 'button'; out.dataset.out = String(n);
  li.append(box, out);
  return li;
}
function moreRows(): void {
  const entries = open && home !== 'make' ? open.listing.entries : null, total = entries ? entries.length : chosen.length, to = Math.min(total, shown + ROWS), part = document.createDocumentFragment();
  for (let n = shown; n < to; n++) part.append(entries ? row(entries[n]!, n) : chosenRow(chosen[n]!, n));
  list.append(part);
  shown = to;
  rest.hidden = shown >= total;
  rest.textContent = `Show ${count(Math.min(ROWS, total - shown))} more of ${count(total - shown)}`;
}
function blank(): void { list.replaceChildren(); shown = 0; rest.hidden = true; }

function showList(bad: string[] = []): void {
  if (!open) return;
  const { file, listing } = open, all = listing.entries.filter(e => !e.folder), can = all.filter(canUnpack).length;
  home = 'list';
  blank();
  what.textContent = `${short(file.name)} · ${filesOf(all.length)}, ${size(all.reduce((sum, e) => sum + e.size, 0))} unpacked`;
  moreRows();
  more.textContent = 'Another ZIP';
  delete main.dataset.plus;
  const folder = !!folderPicker();
  if (!all.length) { main.textContent = 'Choose another'; main.disabled = false; tell([listing.entries.length ? 'This ZIP holds folders and no file.' : 'This ZIP is empty.'], bad); }
  else {
    const too = !folder && can > DOWNLOADS, much = tooMuch(all.filter(canUnpack).reduce((sum, e) => sum + e.size, 0), folder);
    main.textContent = can === 1 ? 'Take out the file' : `Take out all ${count(can)} files`;
    main.disabled = !can || too || !!much;
    tell([can ? 'Press a file to take out only that one.' : '', ...much ? [much] : [], ...too ? [`This browser cannot save a folder, so hikite takes out more than ${DOWNLOADS} files only one at a time. A computer with Chrome or Edge can take all.`] : [], ...notes(listing, folder)].filter(Boolean), bad);
  }
  go('list');
}
const bytes = () => chosen.reduce((sum, c) => sum + (c.file?.size ?? 0), 0);
function showMake(bad: string[] = []): void {
  home = 'make';
  blank();
  const total = bytes(), full = total > MADE || chosen.length > MADE_FILES;
  what.textContent = `New ${kind} · ${filesOf(chosen.filter(c => c.file).length)}, ${size(total)}`;
  moreRows();
  more.textContent = 'Add files';
  delete main.dataset.plus;
  main.textContent = `Make the ${kind}`;
  main.disabled = !chosen.length || full;
  tell(madeNotes(kind, unsafe, same, byKey), [...bad, ...full ? [`hikite makes a ${kind} of ${size(MADE)} and ${count(MADE_FILES)} files at the most. Take some files out.`] : []]);
  go('make');
}

// ---- files come in
function refuse(is: string, why: string): void {
  nope.textContent = is; nope.hidden = false;
  leaf.replaceChildren(make('p', 'hikite cannot open this file', 'small'), make('p', why, 'why'));
  live.textContent = `hikite cannot open this file. ${why}`;
  main.disabled = false; main.textContent = 'Choose another'; main.dataset.plus = '';
  home = 'start';
  go('unread');
}
function openZip(file: File): void {
  end(); open = null; chosen = []; byKey = false; unsafe = same = 0; nope.hidden = true; blank(); home = 'start';
  main.disabled = true; main.textContent = 'Opening the file'; delete main.dataset.plus; more.textContent = 'Another ZIP';
  live.textContent = 'Opening the file';
  go('reading');
  ask({ do: 'list', file }, answer => {
    end();
    if ('listing' in answer) {
      open = { file, listing: answer.listing };
      if (file.name !== given) remember('zip', file.name);
      showList();
      live.textContent = `${what.textContent}. ${note.textContent}`;
    } else if ('no' in answer) refuse('no' in answer && answer.no === 'no-zip' ? '?' : 'ZIP', refusal(answer.no, file.size, answer.start));
    else refuse('?', 'A part of hikite did not load, or there is not enough room. Open this page again, and give the file again.');
  });
}
/** After a result one begins anew: "Back to the files" is the way to add to the same archive. */
const anew = () => { if (content.dataset.now === 'result') home = 'start'; };
function addFiles(files: Come[], key = false): void {
  if (!files.length) return;
  anew(); end(); open = null;
  if (home !== 'make') { chosen = []; byKey = false; }
  byKey ||= key;
  chosen = chosen.concat(files.map(one => ({ ...one, name: '' })));
  rename();
  nope.hidden = true;
  keep('lzma'); // from the first packing on, a 7Z works with no network too
  showMake();
  live.textContent = `${what.textContent}. ${note.textContent}`;
}
function rename(): void {
  const name = namer();
  unsafe = same = 0;
  for (const c of chosen) {
    c.name = name(c.path, !c.file);
    // first made safe, then made the only one: each has its own reason
    const safe = parts(c.path).join('/') || '_';
    if (safe !== c.path) unsafe++;
    if (c.name !== safe) same++;
  }
  // the same empty folder two times is one
  const seen = new Set<string>();
  chosen = chosen.filter(c => c.file || !seen.has(c.name) && seen.add(c.name));
}
/** A drop, a paste or a home: one ZIP is opened, anything else goes into a new ZIP. While a new ZIP is being filled, all goes into it. */
async function take(files: Come[]): Promise<void> {
  if (!files.length) return;
  anew();
  const one = files[0]!.file;
  if (files.length > 1 || !one || files[0]!.path !== one.name || home === 'make') return addFiles(files);
  const start = new Uint8Array(await one.slice(0, 4).arrayBuffer().catch(() => new ArrayBuffer(0)));
  const zip = start[0] === 0x50 && start[1] === 0x4b && !/\.(docx|xlsx|pptx|odt|ods|odp|epub|jar|apk)$/i.test(one.name) || /\.(zip|rar|7z)$/i.test(one.name);
  if (zip) openZip(one); else addFiles(files);
}
/** What is dropped, also folders with all that is in them. While it is read the page says so and takes no press; a second drop waits for the first. */
let drops: Promise<void> = Promise.resolve();
function drop(data: DataTransfer): Promise<void> {
  // read at once: the browser empties `data` as soon as this ends. The error is told in its turn
  const come = dropped(data, MADE_FILES).then(all => ({ all, many: false }), e => ({ all: null, many: e instanceof TooMany }));
  return drops = drops.then(async () => {
    const before = content.dataset.now as Now, fresh = before === 'result';
    main.disabled = true; main.textContent = 'Reading what you dropped'; delete main.dataset.plus;
    live.textContent = main.textContent;
    go('dropping');
    const { all, many } = await come;
    if (all?.length) { if (fresh) home = 'start'; return take(all); }
    const why = !all ? [many ? `This holds more than ${count(MADE_FILES)} files, so nothing of it is taken. Drop a smaller folder.` : 'The browser could not read that folder, so nothing of it is taken. Try it again.'] : [];
    if (home === 'make') showMake(why); else if (home === 'list') showList(why); else begin(why);
  });
}
/** The first screen, with nothing in it. */
function begin(why: string[] = []): void {
  end(); open = null; chosen = []; byKey = false; home = 'start'; nope.hidden = true; blank(); tell([HELLO], why);
  main.textContent = START; main.dataset.plus = ''; main.disabled = false;
  go('start');
}
const pick = () => (home === 'make' ? many : picker).click();

// ---- take out, and make
/** A download: the browser never writes it over a file that is there. */
function save(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
/** The result that is on its way: Stop takes it back. */
let shows = 0;
const stopped = (...why: string[]) => { shows++; done(); if (home === 'make') showMake(why); else showList(why); };
const show = (made: Result) => { const mine = ++shows; void result.show(made).then(is => { if (is && mine === shows) { done(); go('result'); } }); };
const gone = 'The work did not end well. There may not be enough room in this browser. The original is not changed.';

function one(n: number): void {
  if (!open) return;
  const { file, listing } = open, entry = listing.entries[n]!;
  work(`Taking out ${short(entry.name)}. Its length and its checksum are checked.`);
  ask({ do: 'one', file, entry, end: listing.end }, answer => {
    if ('part' in answer) return write(answer.part);
    if ('bad' in answer) return stopped(problem({ why: answer.bad, file: answer.file }, entry));
    if (!('one' in answer)) return stopped(gone);
    end(); write(1);
    const name = entry.name.split('/').pop()!, out = new File([answer.one], name, { type: answer.one.type });
    show({ file: out, was: file.slice(0, file.size, 'application/zip'), size: '', lost: ['The date and the rights of the file', ...entry.name.includes('/') ? ['Its folders'] : [], ...entry.was === undefined ? [] : ['Its name, which was changed to be safe']], seen: false });
  });
}
async function every(): Promise<void> {
  if (!open) return;
  const { file, listing } = open, entries = listing.entries.filter(e => e.folder || canUnpack(e)), picker = folderPicker();
  let into: FileSystemDirectoryHandle | undefined;
  if (picker) {
    try { into = await picker({ mode: 'readwrite', id: 'hikite-zip' }); }
    catch (e) { if ((e as DOMException).name !== 'AbortError') tell(notes(listing, true), ['The browser did not give hikite that folder. Choose another one.']); return; }
    if (open?.file !== file) return;
  }
  work(into ? 'Taking all files out, into a new folder there. Each length and checksum is checked.' : 'Taking all files out. Your browser can ask if this page may save more than one file.');
  ask({ do: 'all', file, entries, end: listing.end, into, folder: namer()(file.name.replace(/\.zip$/i, ''), true) }, answer => {
    if ('part' in answer) return write(answer.part);
    if ('took' in answer) return save(answer.took, answer.name);
    if ('stopped' in answer) return stopped('Stopped. The files that were ready stay in the new folder. The original is not changed.', ...answer.left ? [`The unfinished file ${short(answer.left)} could not be removed. Delete it.`] : []);
    if (!('end' in answer)) return stopped(into ? 'The browser could not write into that folder. There may not be enough room.' : gone);
    done();
    const out = into ? `${filesOf(answer.end)} ${answer.end === 1 ? 'is' : 'are'} in the new folder "${answer.folder}", in the folder that you chose.` : `${filesOf(answer.end)} saved. Look in your downloads.`;
    const bad = answer.failed.slice(0, 5).map(f => problem(f, { method: f.method } as Entry, !!into));
    if (answer.failed.length > 5) bad.push(`${count(answer.failed.length - 5)} more did not come out.`);
    showList([out, ...bad]);
  });
  writing = !!into;
}
function pack(): void {
  work(`Making the ${kind}. Then it is read back, to check it. Your files stay as they are.`);
  const files = chosen.filter(c => c.file), first = files[0]?.file, before = bytes(), as = kind;
  ask({ do: 'make', kind: as, items: chosen.map(c => ({ name: c.name, data: c.file })) }, answer => {
    if ('part' in answer) return write(answer.part);
    if (!('made' in answer)) return stopped(notMade(as, answer));
    end(); write(1);
    // the name of the one file, or of the one folder that holds all
    const top = new Set(chosen.map(c => c.name.split('/')[0]!)), one = chosen.length === 1 && first && !chosen[0]!.name.includes('/'), base = one ? first.name.replace(/\.[^.]{1,8}$/, '') || 'files' : top.size === 1 && !one ? [...top][0]! : 'files';
    const last = as.toLowerCase(), name = `${namer()(base)}.${last}`;
    show({ file: new File([answer.made], one && name.toLowerCase() === first.name.toLowerCase() ? `${base}-new.${last}` : name, { type: answer.made.type }), was: first ?? new Blob(), size: filesOf(files.length), before, lost: ['The date and the rights of each file'], seen: false });
  });
}

// ---- what one presses
const ready = pair(), HELLO = ready ? 'Open a ZIP to see what is in it. All stays on your device.' : 'Pack files or a folder into a ZIP or a 7Z, or open a ZIP. All stays on your device.', START = ready ? 'Choose a ZIP' : 'Pack files';
if (!ready && !canFolder()) { const key = have.querySelector('[value="folder"]'); (key?.parentElement as HTMLElement).style.setProperty('--forms', '2'); key?.remove(); }
tell([HELLO]);
mount(document);
have.addEventListener('click', e => { const one = (e.target as Element).closest('button'); if (one) (one.value === 'make' ? many : one.value === 'folder' ? whole : picker).click(); });
become.addEventListener('partchange', e => { kind = (e as CustomEvent<{ value: Kind }>).detail.value; showMake(); });
list.addEventListener('click', e => {
  const b = (e.target as Element).closest('button');
  if (b?.dataset.at !== undefined) one(Number(b.dataset.at));
  else if (b?.dataset.out !== undefined) {
    const n = Number(b.dataset.out);
    chosen.splice(n, 1); rename();
    if (!chosen.length) { begin(); main.focus(); return; }
    showMake(); (list.querySelectorAll<HTMLElement>('.out')[Math.min(n, ROWS - 1)] ?? list.querySelector<HTMLElement>('.out'))?.focus();
  }
});
rest.addEventListener('click', () => moreRows());
more.addEventListener('click', pick);
adds.addEventListener('click', () => whole.click());
again.addEventListener('click', () => { begin(); main.focus(); });
stop.addEventListener('click', () => {
  // a folder is being written: the worker ends itself, after it has taken away the unfinished file
  if (writing) worker?.postMessage({ do: 'stop' } satisfies Ask);
  else stopped('Stopped. The original is not changed.');
});
main.addEventListener('click', () => {
  const now = content.dataset.now;
  if (now === 'make') pack();
  else if (now === 'list' && open?.listing.entries.some(e => !e.folder)) { const can = open.listing.entries.filter(canUnpack).filter(e => !e.folder); if (can.length === 1) one(open.listing.entries.indexOf(can[0]!)); else void every(); }
  else if (now === 'start' && !ready) many.click();
  else picker.click();
});
// emptied at once: an input says nothing when the same file is picked twice
picker.addEventListener('change', () => { const [one] = picker.files ?? []; picker.value = ''; if (one) openZip(one); });
many.addEventListener('change', () => { const all = [...many.files ?? []]; many.value = ''; addFiles(plain(all)); });
whole.addEventListener('change', () => { const all = plain(whole.files ?? []); whole.value = ''; if (all.length) addFiles(all, true); else (home === 'make' ? showMake : begin)(['That folder holds no file. Drop it on this page to pack it all the same.']); });
// a file that is dropped anywhere comes in: the browser would open it and leave. The page of the result has its own ear
const carries = (e: DragEvent) => !!e.dataTransfer?.types.includes('Files'), busy = () => content.dataset.now === 'working', reading = () => content.dataset.now === 'dropping';
document.addEventListener('dragover', e => { if (carries(e)) { e.preventDefault(); area.dataset.over = ''; } });
document.addEventListener('dragleave', e => { if (!e.relatedTarget) delete area.dataset.over; });
document.addEventListener('drop', e => { delete area.dataset.over; if (carries(e)) { const had = e.defaultPrevented; e.preventDefault(); if (!had && !busy()) void drop(e.dataTransfer!); } });
document.addEventListener('paste', e => { const all = content.dataset.now === 'result' || busy() || reading() ? [] : [...e.clipboardData?.files ?? []]; if (all.length) { e.preventDefault(); void take(plain(all)); } });
main.textContent = START;
void toolsOf('../').catch(() => null).then(tools => bar(tools, '../'));
offline();
// a file that a person chose in a home comes with the page, and what it is to become: with no word for that a ZIP is opened
const words = new URLSearchParams(location.hash.slice(1)), to = words.get('to')?.toUpperCase();
if (to === '7Z') { kind = to; for (const b of become.querySelectorAll('button')) b.setAttribute('aria-checked', String(b.value === to)); }
void passed().then(from => {
  if (open || chosen.length || content.dataset.now !== 'start') return;
  if (!from) { if (words.has('from')) tell([HELLO], ['The file did not come along. Choose it here.']); return; }
  given = from.name;
  if (to !== 'ZIP' && to !== '7Z') return void take(plain([from]));
  addFiles(plain([from]));
});
