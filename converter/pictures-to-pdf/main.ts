// Pictures as the pages of one PDF. The screens are kit/pages.ts; here is what is said and what is done.
import { Failed, pagesPage, Refused, type Job, type Leaf, type Source } from '../../kit/pages.ts';
import { named, newName, pagesOf } from '../../kit/pages-words.ts';
import { isRight, type Must } from '../../kit/pdf-check.ts';
import { dotsOf } from '../../kit/pdf-read.ts';
import { resultPage, type Result } from '../../kit/result.ts';
import { place, type Paper } from './paper.ts';
import { read } from './picture.ts';
import type { Answer, Ask } from './work.ts';
import { about, PAPERS, refusal, type Seen } from './words.ts';

/** The most dots that a browser draws at one time: 16,384 by 16,384. */
const MOST = 16_384 ** 2, SMALL = 240;
type Picture = Source & Seen;

/** The picture so small that its longest side has `side` dots, upright as the browser shows it. */
async function draw(file: Blob, side: number): Promise<HTMLCanvasElement> {
  const whole = await createImageBitmap(file), scale = Math.min(1, side / Math.max(whole.width, whole.height)), canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(whole.width * scale)); canvas.height = Math.max(1, Math.round(whole.height * scale));
  const pen = canvas.getContext('2d', { willReadFrequently: true })!;
  pen.imageSmoothingQuality = 'medium'; pen.drawImage(whole, 0, 0, canvas.width, canvas.height);
  whole.close();
  return canvas;
}
async function open(file: File): Promise<Picture> {
  const is = named(new Uint8Array(await file.slice(0, 1024).arrayBuffer()));
  if (!['JPEG', 'PNG', 'WebP'].includes(is)) throw new Refused(is, refusal(is));
  const facts = read(new Uint8Array(await file.arrayBuffer()));
  if (!facts) throw new Refused(is, refusal(is));
  if (facts.width * facts.height > MOST || Math.max(facts.width, facts.height) > 65_535) throw new Refused(is, refusal(is, facts));
  const good = new File([file], file.name, { type: facts.type }), first = await draw(good, SMALL).catch(() => { throw new Refused(is, refusal(is)); });
  const { data } = first.getContext('2d')!.getImageData(0, 0, first.width, first.height), stands = first.width > first.height !== facts.width > facts.height && facts.width !== facts.height;
  let clear = false;
  for (let i = 3; i < data.length && !clear; i += 4) clear = data[i]! < 255;
  // a photo that the browser turns by its mark has its sides changed
  return { file: good, facts, clear, pages: [stands ? { width: facts.height, height: facts.width } : { width: facts.width, height: facts.height }], draw: async (_, side) => draw(good, side), close() {} };
}
async function make({ goal, leaves, off, step }: Job<Picture>): Promise<Result> {
  const paper = goal as Paper, worker = new Worker(new URL('./work.ts', import.meta.url), { type: 'module' });
  let made: Blob;
  try {
    made = await new Promise<Blob>((ok, no) => {
      off.addEventListener('abort', () => no(off.reason), { once: true });
      worker.onmessage = ({ data }: MessageEvent<Answer>) => { if ('step' in data) step(data.step * .7); else if ('done' in data) ok(data.done); else no(new Failed(data.bad === 'broken' ? `The browser could not open the picture of page ${data.at + 1}.` : 'There is not enough room in this browser for pictures of this size.')); };
      worker.onerror = () => no(new Failed('There is not enough room in this browser for pictures of this size.'));
      worker.postMessage({ paper, pages: leaves.map(l => ({ file: l.source.file, facts: l.source.facts, turned: l.turned })) } satisfies Ask);
    });
  } finally { worker.terminate(); }
  // the page as it must be: the picture in its place, with its turn, made larger with hard edges as an engine for PDF does it
  const must = (l: Leaf<Picture>): Must => { const p = place(paper, l.width, l.height); return { width: p.width, height: p.height, far: l.source.facts.print ? 60 : undefined, async look(s) {
    const canvas = document.createElement('canvas'), picture = await createImageBitmap(l.source.file), pen = canvas.getContext('2d')!, lies = l.turned % 180 > 0, [w, h] = lies ? [p.h * s, p.w * s] : [p.w * s, p.h * s];
    canvas.width = dotsOf(p.width, s); canvas.height = dotsOf(p.height, s);
    pen.fillStyle = '#fff'; pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.imageSmoothingEnabled = w < picture.width; pen.imageSmoothingQuality = 'medium';
    pen.translate(p.width * s / 2, p.height * s / 2); pen.rotate(l.turned * Math.PI / 180); pen.drawImage(picture, -w / 2, -h / 2, w, h);
    picture.close();
    return canvas;
  } }; };
  if (!await isRight(made, leaves.map(must), off)) throw new Failed('The new PDF was not right when it was opened again, so it is not kept.');
  const { file } = leaves[0]!.source;
  return { file: new File([made], newName(file.name, '', 'pdf'), { type: 'application/pdf' }), was: file, size: pagesOf(leaves.length), lost: about(paper, leaves.map(l => l.source)).lost, seen: false };
}

pagesPage<Picture>({
  id: 'pictures-to-pdf', accept: 'image/jpeg,image/png,image/webp', many: true, engines: ['pdf-lib', 'pdfjs'], result: resultPage,
  words: { choose: 'Choose pictures', more: 'Add pictures', hint: 'Give one picture or more from this list. They stay on your device.', working: () => 'Making the PDF. Then it is opened once, to check it. The pictures stay as they are.' },
  goals: PAPERS,
  read: open,
  about: (goal, leaves) => about(goal as Paper, leaves.map(l => l.source)),
  make,
});
