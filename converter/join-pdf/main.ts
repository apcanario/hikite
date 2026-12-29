// Join, split, order and turn the pages of PDFs. The screens are kit/pages.ts; here is what is said and what is done.
import { Failed, pagesPage, type Job, type Leaf } from '../../kit/pages.ts';
import { count, newName, numbered } from '../../kit/pages-words.ts';
import { isRight, type Must } from '../../kit/pdf-check.ts';
import { readPdf, type PdfSource } from '../../kit/pdf-source.ts';
import { resultPage, type Result } from '../../kit/result.ts';
import { zip } from '../../kit/zip.ts';
import type { Drawn } from './copy.ts';
import type { Answer, Ask } from './work.ts';
import { about, GOALS, outputs, type Goal } from './words.ts';

const usedOf = (leaves: Leaf<PdfSource>[]) => [...new Set(leaves.map(l => l.source))];
const saysOf = (goal: string, leaves: Leaf<PdfSource>[]) => about(goal as Goal, leaves, usedOf(outputs(goal as Goal, leaves).flat()).map(s => s.pdf.has));

async function make({ goal, leaves, off, step }: Job<PdfSource>): Promise<Result> {
  const files = outputs(goal as Goal, leaves), used = usedOf(files.flat()), name = used[0]!.file.name, worker = new Worker(new URL('./work.ts', import.meta.url), { type: 'module' }), made: Blob[] = [];
  let drawn: Drawn[][] = [];
  try {
    await new Promise<void>((ok, no) => {
      off.addEventListener('abort', () => no(off.reason), { once: true });
      worker.onmessage = ({ data }: MessageEvent<Answer>) => { if ('made' in data) { made.push(data.made); step(.1 + .5 * made.length / files.length); } else if ('end' in data) { drawn = data.drawn; ok(); } else no('letters' in data ? new Failed('The form in this PDF is filled in with letters that hikite cannot draw yet, and they would be lost. Print it as a new PDF in the program that you read it with, and give that one.') : new Failed('This PDF is built in a way that hikite cannot write again. Print it as a new PDF in the program that you read it with, and give that one.')); };
      worker.onerror = () => no(new Failed('There is not enough room in this browser for files of this size.'));
      worker.postMessage({ files: used.map(s => s.file), outputs: files.map(pages => pages.map(p => ({ source: used.indexOf(p.source), at: p.at, turned: p.turned }))) } satisfies Ask);
      step(.1);
    });
  } finally { worker.terminate(); }
  const must = (p: Leaf<PdfSource>): Must => ({ width: p.width, height: p.height, boxes: drawn[used.indexOf(p.source)]!.filter(d => d.at === p.at).map(d => d.box), look: (scale, plain) => p.source.pdf.draw(p.at, scale, p.turned, off, plain) });
  for (const [i, file] of made.entries()) {
    if (!await isRight(file, files[i]!.map(must), off, files.length > 1 ? 2 : 12)) throw new Failed('The new file was not right when it was opened again, so it is not kept.');
    step(.6 + .4 * (i + 1) / made.length);
  }
  const { lost } = saysOf(goal, leaves), was = used[0]!.file, many = files.length > 1;
  const file = many ? new File([await zip(made.map((data, i) => ({ name: newName(name, `-${numbered(i + 1, made.length)}`, 'pdf'), data })))], newName(name, '-split', 'zip'), { type: 'application/zip' })
    : new File(made, newName(name, used.length > 1 ? '-joined' : '-new', 'pdf'), { type: 'application/pdf' });
  return { file, was, size: many ? `${count(files.length)} PDFs` : files[0]!.length === 1 ? '1 page' : `${count(files[0]!.length)} pages`, lost, seen: false };
}

pagesPage<PdfSource>({
  id: 'join-pdf', accept: 'application/pdf,.pdf', many: true, engines: ['pdf-lib', 'pdfjs'], result: resultPage,
  words: { choose: 'Choose PDFs', more: 'Add a PDF', hint: 'Give one PDF or more from this device. They stay on your device.', working: () => 'Making the new PDF. Then it is opened once, to check it. The original stays as it is.' },
  goals: GOALS,
  read: (file, off) => readPdf(file, off, true),
  about: saysOf,
  make,
});
