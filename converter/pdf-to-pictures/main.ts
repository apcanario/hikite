// The pages of a PDF as pictures. The screens are kit/pages.ts; here is what is said and what is done.
import { Failed, pagesPage, type Job } from '../../kit/pages.ts';
import { keep } from '../../kit/offline.ts';
import { count, newName, numbered } from '../../kit/pages-words.ts';
import { small } from '../../kit/pdf-read.ts';
import { isSame } from '../../kit/pdf-same.ts';
import { readPdf, type PdfSource } from '../../kit/pdf-source.ts';
import { resultPage, type Result } from '../../kit/result.ts';
import { zip } from '../../kit/zip.ts';
import { about, chosen, END, NAME, scaleOf, type Kind } from './words.ts';

const QUALITY = .92;
/** Writes the picture. A browser that cannot write WebP gives a PNG when one asks for it: then libwebp comes, in a worker. */
async function write(canvas: HTMLCanvasElement, kind: Kind, off: AbortSignal): Promise<Blob> {
  const own = await new Promise<Blob | null>(ok => canvas.toBlob(ok, kind, QUALITY));
  if (!own) throw new Failed('There is not enough room in this browser for a picture of this size.');
  if (own.type === kind) return own;
  const { width, height } = canvas, { data } = canvas.getContext('2d')!.getImageData(0, 0, width, height), worker = new Worker(new URL('./work.ts', import.meta.url), { type: 'module' });
  try {
    return await new Promise<Blob>((ok, no) => {
      off.addEventListener('abort', () => no(off.reason), { once: true });
      worker.onmessage = ({ data }: MessageEvent<Blob | null>) => { if (data) { keep('libwebp'); ok(data); } else no(new Failed('There is not enough room in this browser for a picture of this size.')); };
      worker.onerror = () => no(new Failed('This browser cannot write WebP.'));
      worker.postMessage({ data, width, height, quality: QUALITY * 100 }, [data.buffer]);
    });
  } finally { worker.terminate(); }
}
async function make({ goal, leaves, off, step }: Job<PdfSource>): Promise<Result> {
  const kind = goal as Kind, pages = chosen(leaves), { source } = pages[0]!, made: { name: string; data: Blob }[] = [], name = source.file.name;
  let size = '';
  for (const [i, page] of pages.entries()) {
    // the number in the name is that of the page in the strip, as a person sees it there
    const canvas = await source.pdf.draw(page.at, scaleOf(page), page.turned, off).catch(e => { off.throwIfAborted(); throw e instanceof Error && /canvas/i.test(e.message) ? new Failed('There is not enough room in this browser for a picture of this size.') : new Failed(`Page ${leaves.indexOf(page) + 1} cannot be drawn.`); });
    const data = await write(canvas, kind, off);
    off.throwIfAborted();
    // it is opened again: the right type, the right size, the same picture
    const again = await createImageBitmap(data).catch(() => null);
    if (!again || data.type !== kind || again.width !== canvas.width || again.height !== canvas.height || !isSame(small(canvas), small(again))) throw new Failed('A new picture was not right when it was opened again, so nothing is kept.');
    size = `${count(again.width)} by ${count(again.height)}`;
    again.close(); canvas.width = canvas.height = 0;
    made.push({ name: newName(name, leaves.length > 1 ? `-${numbered(leaves.indexOf(page) + 1, leaves.length)}` : '', END[kind]), data });
    step((i + 1) / pages.length);
  }
  // the engine leaves a picture out that it cannot open, and says nothing
  const holes = pages.filter(p => source.pdf.holes.has(p.at)).map(p => leaves.indexOf(p) + 1);
  const lost = [...holes.length ? [`A picture on page ${holes.length > 5 ? `${holes.slice(0, 5).join(', ')} and ${holes.length - 5} more` : holes.join(', ')}: it is broken in the PDF`] : [], ...about(kind, leaves).lost], was = source.file;
  if (made.length === 1) return { file: new File([made[0]!.data], made[0]!.name, { type: kind }), was, size, lost, seen: false };
  return { file: new File([await zip(made)], newName(name, `-${END[kind]}`, 'zip'), { type: 'application/zip' }), was, size: `${count(made.length)} ${NAME[kind]} pictures`, lost, seen: false };
}

pagesPage<PdfSource>({
  id: 'pdf-to-pictures', accept: 'application/pdf,.pdf', many: false, engines: ['pdfjs'], result: resultPage,
  words: { choose: 'Choose a PDF', more: 'Another file', hint: 'Give a PDF from this device. It stays on your device.', working: goal => `Making ${NAME[goal as Kind]}. Each picture is opened once, to check it. The PDF stays as it is.` },
  goals: Object.entries(NAME).map(([value, name]) => ({ value, name })),
  read: (file, off) => readPdf(file, off),
  about: (goal, leaves) => about(goal as Kind, leaves),
  make,
});
