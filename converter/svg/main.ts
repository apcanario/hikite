// The page of the tool: the file, what it can become, the size and what is lost, then the work. The result has its own page, kit/result.ts.
import '../../lib/button.js';
import '../../lib/choice.js';
import '../../lib/field.js';
import '../../lib/progress.js';
import '../../lib/upload.js';
import { mount, sync } from '../../lib/core.js';
import { sizeOf as written } from '../../lib/file-preview.js';
import { remember } from '../../kit/last.ts';
import { bar, toolsOf } from '../../kit/bar.ts';
import { keep, offline } from '../../kit/offline.ts';
import { pair } from '../../kit/pair.ts';
import { passed } from '../../kit/pass.ts';
import { isRight } from '../../kit/pdf-check.ts';
import { dotsOf } from '../../kit/pdf-read.ts';
import { resultPage } from '../../kit/result.ts';
import pdfLibAt from '../../kit/pdf-lib/pdf-lib.esm.min.js?url&no-inline';
import { read, type Drawing } from './clean.ts';
import { drawnIn, lacking, render, sized, svgOf } from './draw.ts';
import { dots, ownWidth, Refused, MOST_FILE, type Size } from './file.ts';
import { about, count, END, GOALS, GROUND, NAME, newName, refusal, type Goal } from './words.ts';
import licence1 from '../../kit/libwebp/LICENSE-jSquash.txt?url&no-inline';
import licence2 from '../../kit/libwebp/LICENSE-libwebp.txt?url&no-inline';
import licence3 from '../../kit/pdf-lib/LICENSE-pdf-lib.js.txt?url&no-inline';
import licence4 from '../../kit/pdf-lib/LICENSE-pako.txt?url&no-inline';
import licence5 from '../../kit/pdf-lib/LICENSE-UPNG.txt?url&no-inline';
import licence6 from '../../kit/pdf-lib/LICENSE-standard-fonts.txt?url&no-inline';
import licence7 from '../../kit/pdf-lib/LICENSE-tslib.txt?url&no-inline';
import licence8 from '../../kit/pdfjs/LICENSE-pdf.js.txt?url&no-inline';
import licence9 from '../../kit/pdfjs/LICENSE-core-js.js.txt?url&no-inline';
import licence10 from '../../kit/pdfjs/LICENSE-qcms.txt?url&no-inline';
import licence11 from '../../kit/pdfjs/LICENSE-Foxit.txt?url&no-inline';
import licence12 from '../../kit/pdfjs/LICENSE-JBIG2.txt?url&no-inline';
import licence13 from '../../kit/pdfjs/LICENSE-OpenJPEG.txt?url&no-inline';
import licence14 from '../../kit/pdfjs/LICENSE-Adobe-cmaps.txt?url&no-inline';

type Now = 'start' | 'reading' | 'ready' | 'unread' | 'working' | 'result';
type Ground = keyof typeof GROUND;
interface Open { drawing: Drawing; size: Size; removed: Drawing['removed']; clear: boolean; fonts: string[]; letters: string[] }
const at = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const content = at('content'), tool = at('tool'), file = at<HTMLInputElement>('file'), picker = at<HTMLInputElement>('pick'), live = at('live'), leaf = at('leaf'), become = at('become'), under = at('ground'), width = at<HTMLInputElement>('width'), main = at<HTMLButtonElement>('main');

/** The picture of the stage: the clean drawing, shown as a picture. It stands in the page only while there is one. */
const photo = Object.assign(new Image(), { id: 'photo', alt: '' });
const ready = pair();
let item: File | null = null, open: Open | null = null, to: Goal = ready?.toType as Goal ?? 'image/png', ground: Ground = 'White', chosen: number | null = null, turn = 0;
let given = ''; // the name of the file that a home gave: the home has written it to the last list

/** What stands under the stage on each screen. */
const SHOWS: Record<Now, string[]> = { start: ['note', 'main'], reading: ['rows', 'more', 'main'], ready: ['become', 'wide', 'ground', 'rows', 'more', 'main'], unread: ['rows', 'main'], working: ['rows', 'main'], result: [] };
function go(next: Now): void {
  content.dataset.now = next;
  if (next !== 'result') result.hide();
  for (const id of new Set(Object.values(SHOWS).flat())) at(id).toggleAttribute('data-off', !SHOWS[next].includes(id) || id === 'ground' && !(open?.clear && to === 'image/jpeg'));
  at('have').hidden = next !== 'start';
  leaf.hidden = next !== 'ready' && next !== 'unread' && next !== 'working';
}
const result = resultPage(tool, { id: 'svg', another: f => f ? bring(f) : picker.click() });
const make = (tag: string, words: string, name = '') => Object.assign(document.createElement(tag), { textContent: words, className: name });

let address = '';
function show(blob: Blob | null): void {
  const last = address;
  address = blob ? URL.createObjectURL(blob) : '';
  if (address) { photo.src = address; if (!photo.isConnected) at('nope').before(photo); } else { photo.remove(); photo.removeAttribute('src'); }
  if (last) URL.revokeObjectURL(last);
}
function refuse(why: string): void {
  open = null;
  show(null);
  at('nope').hidden = false;
  leaf.ariaLabel = 'Why not';
  leaf.replaceChildren(make('p', 'hikite cannot turn this file', 'small'), make('p', why, 'why'));
  live.textContent = `hikite cannot turn this file. ${why}`;
  main.disabled = false; main.value = 'choose'; main.textContent = 'Choose another';
  go('unread');
}

// ---- the file comes in
const MIME = 'image/svg+xml';
const wait = () => new Promise(done => setTimeout(done));
async function take(next: File): Promise<void> {
  const mine = ++turn;
  item = next; open = null; chosen = null;
  at('name').textContent = next.name;
  at('size').textContent = written(at('size'), next.size);
  show(null); at('nope').hidden = true; main.value = ''; main.disabled = true; main.textContent = 'Opening the file'; live.textContent = 'Opening the file'; go('reading');
  await wait();
  try {
    if (next.size > MOST_FILE) throw new Refused('file'); // a large one is not read at all
    const drawing = read(new Uint8Array(await next.arrayBuffer())), size = await sized(drawing);
    // a small look: can one see anything, and is the ground clear
    const [w, h] = dots(size, Math.min(400, ownWidth(size))), seen = drawnIn(await render(drawing.root, w, h, size.box));
    if (mine !== turn) return;
    if (!seen.box) throw new Refused('unseen');
    open = { drawing, size, removed: drawing.removed, clear: seen.clear, ...lacking(drawing.fonts, drawing.letters) };
    at('nope').hidden = true;
    // large, and made smaller by the page: a small icon is seen too
    const [pw, ph] = dots(size, Math.min(2048, 2048 * size.width / size.height));
    show(svgOf(drawing.root, pw, ph, size.box));
    choose(to);
    go('ready');
    if (next.name !== given) remember('svg', next.name);
  } catch (e) {
    if (mine === turn) refuse(e instanceof Refused ? refusal(e.why) : e instanceof RangeError ? 'There is not enough room in this browser for this drawing.' : 'The browser could not read this file. Try it again, or copy it to this device first.');
  }
}
/** A PDF holds a picture that is fine enough to print: four dots for one of the file, as far as that stays small. */
const standard = (size: Size) => to === 'application/pdf' ? Math.max(ownWidth(size), Math.min(size.width * 4, size.width * 4096 / Math.max(size.width, size.height))) : ownWidth(size);
function choose(kind: Goal): void {
  if (!open) return;
  to = kind;
  const [w] = dots(open.size, chosen ?? standard(open.size));
  width.value = String(w);
  for (const b of become.querySelectorAll('button')) b.setAttribute('aria-checked', String(b.value === to));
  sync(become);
  describe();
}
function describe(): void {
  if (!open) return;
  const [w, h] = dots(open.size, chosen ?? standard(open.size)), { good, lost } = about(open, to, w, h, ground), words = make('div', '', 'why');
  words.append(...good.map(g => make('p', g)), make('p', lost.length ? 'Lost' : 'Nothing is lost.', 'small'));
  if (lost.length) { const list = make('ul', ''); list.append(...lost.map(l => make('li', l))); words.append(list); }
  leaf.ariaLabel = 'Can become';
  leaf.replaceChildren(make('p', 'can become', 'small'), make('p', NAME[to], 'to'), words);
  at('height').textContent = `Height: ${count(h)} dots. The shape stays.`;
  photo.style.background = open.clear && to === 'image/jpeg' ? GROUND[ground] : '';
  at('ground').toggleAttribute('data-off', !(open.clear && to === 'image/jpeg'));
  live.textContent = `${NAME[to]}. ${good.join(' ')} ${lost.length ? `Lost: ${lost.join('. ')}.` : 'Nothing is lost.'}`;
  main.value = 'convert'; main.disabled = false; main.textContent = `Convert to ${NAME[to]}`;
}
function bring(one: File): void {
  // the library leaves out a file that it holds already; here it is read again
  if (item && one.name === item.name && one.size === item.size && one.lastModified === item.lastModified) return void take(item);
  const box = new DataTransfer();
  box.items.add(one);
  file.files = box.files;
  file.dispatchEvent(new Event('input', { bubbles: true }));
}
picker.addEventListener('change', () => { const [one] = picker.files ?? []; picker.value = ''; if (one) bring(one); });
// a press on the picture: the input of the library lies there, and takes a drop alone (app.css)
at('area').addEventListener('click', e => { if ((e.target as Element).closest('a')) return; e.preventDefault(); if (!(e.target as Element).closest('.panel') && content.dataset.now !== 'working') picker.click(); });

// ---- the work
class Failed extends Error {}
const there = (where: string) => new URL(where, document.baseURI).href;
/** libwebp in a worker, for a browser that gives a PNG when one asks for WebP. */
function webp(canvas: HTMLCanvasElement): Promise<Blob> {
  const { width, height } = canvas, { data } = canvas.getContext('2d')!.getImageData(0, 0, width, height);
  const worker = new Worker(new URL('./work.ts', import.meta.url), { type: 'module' });
  return new Promise<Blob>((ok, no) => {
    const bad = () => no(new Failed('The part that writes a WebP did not load. Go online one time and try again: then it stays on this device.'));
    worker.onmessage = ({ data }: MessageEvent<Blob | null>) => { if (data) { keep('libwebp'); ok(data); } else bad(); };
    worker.onerror = bad;
    worker.postMessage({ data, width, height, quality: 92 }, [data.buffer]);
  }).finally(() => worker.terminate());
}
const blobOf = (canvas: HTMLCanvasElement, type: string) => new Promise<Blob>((ok, no) => canvas.toBlob(b => b ? ok(b) : no(new RangeError('no memory for the file')), type, .92));
/** One page as large as the drawing, 72 points for 96 dots, with its picture. It is opened again by pdf.js and compared. */
async function pdf(canvas: HTMLCanvasElement, size: Size): Promise<Blob> {
  const { PDFDocument, PDFName } = await import(/* @vite-ignore */ there(pdfLibAt)).catch(() => { throw new Failed('The part that writes a PDF did not load. Go online one time and try again: then it stays on this device.'); }) as typeof import('../../kit/pdf-lib/pdf-lib.esm.min.js');
  // a page of a PDF has at most 14,400 points and at least 3
  const fit = Math.min(.75, 14400 / Math.max(size.width, size.height)), [wide, high] = [Math.max(3, size.width * fit), Math.max(3, size.height * fit)];
  const doc = await PDFDocument.create(), page = doc.addPage([wide, high]), picture = await doc.embedPng(new Uint8Array(await (await blobOf(canvas, 'image/png')).arrayBuffer()));
  page.node.setXObject(PDFName.of('P'), picture.ref);
  page.node.addContentStream(doc.context.register(doc.context.stream(`q ${wide} 0 0 ${high} 0 0 cm /P Do Q`)));
  const made = new Blob([new Uint8Array(await doc.save())], { type: 'application/pdf' });
  keep('pdf-lib');
  const look = async (scale: number) => {
    const c = document.createElement('canvas'), pen = c.getContext('2d')!;
    c.width = dotsOf(wide, scale); c.height = dotsOf(high, scale);
    pen.fillStyle = '#fff'; pen.fillRect(0, 0, c.width, c.height);
    pen.imageSmoothingQuality = 'medium'; pen.drawImage(canvas, 0, 0, c.width, c.height);
    return c;
  };
  if (!await isRight(made, [{ width: wide, height: high, far: 60, look }], new AbortController().signal)) throw new Failed('The new PDF was not right when it was opened again, so it is not kept.');
  keep('pdfjs');
  return made;
}
/** The new picture opens, has its size, and is not empty when the drawing is not. */
async function check(made: Blob, canvas: HTMLCanvasElement): Promise<boolean> {
  const picture = await createImageBitmap(made).catch(() => null);
  if (!picture) return false;
  const tiny = (source: CanvasImageSource) => { const c = document.createElement('canvas'); c.width = c.height = 16; const pen = c.getContext('2d', { willReadFrequently: true })!; pen.fillStyle = '#888'; pen.fillRect(0, 0, 16, 16); pen.drawImage(source, 0, 0, 16, 16); return pen.getImageData(0, 0, 16, 16).data; };
  const [one, two] = [tiny(canvas), tiny(picture)];
  return picture.width === canvas.width && picture.height === canvas.height && one.reduce((sum, v, i) => sum + Math.abs(v - two[i]!), 0) / one.length < 12;
}
async function start(): Promise<void> {
  if (!item || !open) return;
  const mine = ++turn, from = item, { drawing, size } = open, kind = to, [w, h] = dots(size, chosen ?? standard(size)), under = kind === 'image/jpeg' ? GROUND[ground] : '';
  const { lost } = about(open, kind, w, h, ground);
  main.disabled = true; main.textContent = `Making the ${NAME[kind]}`; live.textContent = main.textContent; go('working');
  await wait();
  try {
    const canvas = await render(drawing.root, w, h, size.box, under);
    let made = kind === 'application/pdf' ? await pdf(canvas, size) : await blobOf(canvas, kind);
    if (kind !== 'application/pdf') {
      if (made.type !== kind) made = await webp(canvas);
      if (!await check(made, canvas)) throw new Failed('The new file was not right when it was opened again, so it is not kept.');
    }
    if (mine !== turn) return;
    const look = kind === 'application/pdf' ? await blobOf(canvas, 'image/png') : made;
    const is = await result.show({ file: new File([made], newName(from.name, kind), { type: kind }), was: from.slice(0, from.size, MIME), size: `${count(w)} by ${count(h)}`, lost, seen: true, look: { file: look, was: svgOf(drawing.root, w, h, size.box) } });
    if (is && mine === turn) go('result');
  } catch (e) {
    if (mine !== turn) return;
    go('ready');
    const why = e instanceof Failed ? e.message : e instanceof Refused ? refusal(e.why) : 'There is not enough room in this browser for a picture of this size. Give a smaller width.';
    describe();
    leaf.prepend(make('p', `${why} The original is not changed.`, 'why failed'));
    live.textContent = why;
  }
}

// ---- what one presses
mount(document);
if (ready) main.textContent = `Choose a ${ready.from}`;
become.replaceChildren(...GOALS.map(k => { const b = make('button', NAME[k]) as HTMLButtonElement; b.type = 'button'; b.value = k; b.dataset.el = 'item'; b.title = END[k]; return b; }));
sync(become);
tool.addEventListener('partchange', e => {
  const { what, items, value } = (e as CustomEvent).detail;
  if (e.target === become) { e.preventDefault(); choose(value as Goal); }
  else if (e.target === under) { e.preventDefault(); ground = value as Ground; for (const b of under.querySelectorAll('button')) b.setAttribute('aria-checked', String(b.value === ground)); sync(under); describe(); }
  else if (what === 'add' && items[0]) queueMicrotask(() => void take(items[0].file));
});
width.addEventListener('input', () => { const n = Number(width.value); chosen = n >= 1 ? Math.round(n) : null; describe(); });
width.addEventListener('change', () => choose(to));
tool.addEventListener('click', e => {
  const button = (e.target as Element).closest('button');
  if (!button) return;
  if (button.id === 'more' || button.value === 'choose' || button.closest('.formats')) picker.click();
  else if (button.value === 'convert') void start();
});
void toolsOf('../').catch(() => null).then(tools => bar(tools, '../'));
// the licences go out with the engines
for (const href of [licence1, licence2, licence3, licence4, licence5, licence6, licence7, licence8, licence9, licence10, licence11, licence12, licence13, licence14]) document.head.append(Object.assign(document.createElement('link'), { rel: 'license', href }));
offline();
// a file that a person chose in a home comes with the page
void passed().then(from => { if (from && !item) { given = from.name; bring(from); } });
